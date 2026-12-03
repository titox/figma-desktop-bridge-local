/**
 * Optional Streamable HTTP endpoint for Local Mode (#48).
 *
 * stdio only serves the process that spawned the server. With
 * FIGMA_MCP_HTTP_PORT set, the same process also serves MCP at
 * http://127.0.0.1:<port>/mcp, so other local clients can share its
 * Desktop Bridge connection instead of each starting their own server.
 *
 * Both protocol eras are served at the one URL, as stdio serves both:
 *  - 2026-07-28 requests (per-request `_meta` envelope, no sessions) go to the
 *    SDK's `createMcpHandler` entry, which builds a fresh McpServer from
 *    `createServer` for every request.
 *  - 2025-era traffic (`initialize` handshake, `mcp-session-id`, GET/DELETE)
 *    keeps its own sessionful Streamable HTTP wiring: one McpServer per
 *    session, a session cap and an idle timeout. Sessions (rather than the
 *    SDK's stateless fallback) keep server-to-client requests such as
 *    elicitation confirmations and standalone SSE streams working.
 * `isLegacyRequest` (the SDK's own routing predicate) picks the leg. All
 * servers share the one WebSocket bridge and its caches.
 *
 * Only loopback is served. Requests must name a loopback Host (blocks DNS
 * rebinding) and may not come from a non-loopback browser Origin (blocks web
 * pages). FIGMA_MCP_HTTP_TOKEN additionally requires a bearer token.
 */
import { createServer, } from "node:http";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { NodeStreamableHTTPServerTransport, toNodeHandler, toWebRequest, } from "@modelcontextprotocol/node";
import { createMcpHandler, isInitializeRequest, isLegacyRequest, } from "@modelcontextprotocol/server";
import { createChildLogger } from "./logger.js";
const logger = createChildLogger({ component: "http-transport" });
export const MCP_HTTP_PATH = "/mcp";
/** A session with no requests for this long is closed. Clients re-initialize on the 404. */
export const SESSION_IDLE_MS = 30 * 60 * 1000;
/** Past this many open sessions, the least recently used one is closed. */
export const MAX_SESSIONS = 32;
const MAX_BODY_BYTES = 4 * 1024 * 1024;
const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);
/** Parse FIGMA_MCP_HTTP_PORT. Returns null when unset; throws on a bad value. */
export function parseHttpPort(raw) {
    if (raw === undefined || raw.trim() === "")
        return null;
    const port = Number(raw);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error(`FIGMA_MCP_HTTP_PORT must be a port number (1-65535), got "${raw}"`);
    }
    return port;
}
/** Hostname of a Host header or Origin, lowercased, IPv6 kept in brackets. */
function hostnameOf(hostPort) {
    const h = hostPort.trim().toLowerCase();
    if (h.startsWith("["))
        return h.slice(0, h.indexOf("]") + 1);
    return h.split(":")[0];
}
/** Why a request is refused before it reaches MCP, or null to let it through. */
export function rejectReason(headers, port, token) {
    const host = headers.host;
    if (!host ||
        !LOOPBACK_HOSTNAMES.has(hostnameOf(host)) ||
        !host.endsWith(`:${port}`)) {
        return {
            status: 403,
            message: `Host "${host ?? ""}" is not allowed; connect to http://127.0.0.1:${port}${MCP_HTTP_PATH}`,
        };
    }
    // Non-browser clients send no Origin. Browsers always do on these requests;
    // allow loopback pages (e.g. MCP Inspector) and refuse everything else,
    // including "null" (sandboxed iframes, file: pages), which won't parse.
    const origin = headers.origin;
    if (origin !== undefined) {
        let originHost = "";
        try {
            originHost = hostnameOf(new URL(origin).host);
        }
        catch {
            // Unparseable: refused below.
        }
        if (!LOOPBACK_HOSTNAMES.has(originHost)) {
            return { status: 403, message: `Origin "${origin}" is not allowed` };
        }
    }
    if (token) {
        const auth = headers.authorization ?? "";
        const given = Buffer.from(auth.startsWith("Bearer ") ? auth.slice(7) : "");
        const expected = Buffer.from(token);
        if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
            return {
                status: 401,
                message: "Missing or wrong bearer token (FIGMA_MCP_HTTP_TOKEN)",
            };
        }
    }
    return null;
}
function sendError(res, status, message, code = -32000) {
    if (res.headersSent)
        return;
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ jsonrpc: "2.0", error: { code, message }, id: null }));
}
function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        const chunks = [];
        let size = 0;
        req.on("data", (chunk) => {
            size += chunk.length;
            if (size > MAX_BODY_BYTES) {
                reject(Object.assign(new Error("Request body too large"), { status: 413 }));
                req.destroy();
                return;
            }
            chunks.push(chunk);
        });
        req.on("end", () => {
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString("utf-8")));
            }
            catch {
                reject(Object.assign(new Error("Request body is not valid JSON"), {
                    status: 400,
                    code: -32700,
                }));
            }
        });
        req.on("error", reject);
    });
}
export async function startLocalHttpTransport(options) {
    const host = options.host ?? "127.0.0.1";
    const sessions = new Map();
    const reportError = (error) => logger.warn({ err: error.message }, "HTTP MCP (2026-07-28) request error");
    // Modern leg only: legacy traffic never reaches it (routed below), and
    // 'reject' guarantees the SDK's stateless fallback can't shadow our sessions.
    const modern = createMcpHandler(() => options.createServer(), {
        legacy: "reject",
        onerror: reportError,
        maxRequestBodySize: MAX_BODY_BYTES,
    });
    const serveModern = toNodeHandler(modern, {
        onerror: reportError,
        maxRequestBodySize: MAX_BODY_BYTES,
    });
    const closeSession = async (id, reason) => {
        const session = sessions.get(id);
        if (!session)
            return;
        sessions.delete(id);
        logger.info({ sessionId: id, reason, open: sessions.size }, "HTTP MCP session closed");
        try {
            await session.server.close();
        }
        catch {
            // Already closed.
        }
    };
    const handle = async (req, res) => {
        const path = (req.url ?? "").split("?")[0];
        if (path !== MCP_HTTP_PATH) {
            sendError(res, 404, `Not found; the MCP endpoint is ${MCP_HTTP_PATH}`);
            return;
        }
        const rejected = rejectReason(req.headers, actualPort, options.token);
        if (rejected) {
            logger.warn({
                status: rejected.status,
                host: req.headers.host,
                origin: req.headers.origin,
            }, "HTTP MCP request refused");
            sendError(res, rejected.status, rejected.message);
            return;
        }
        const sessionId = req.headers["mcp-session-id"];
        if (typeof sessionId === "string") {
            const session = sessions.get(sessionId);
            if (!session) {
                sendError(res, 404, "Session not found; re-initialize", -32001);
                return;
            }
            session.lastUsed = Date.now();
            await session.transport.handleRequest(req, res);
            return;
        }
        if (req.method !== "POST") {
            sendError(res, 400, "Missing mcp-session-id header");
            return;
        }
        let body;
        try {
            body = await readJsonBody(req);
        }
        catch (err) {
            const e = err;
            sendError(res, e.status ?? 400, e.message, e.code ?? -32000);
            return;
        }
        // The SDK's own era predicate, so routing can't disagree with createMcpHandler.
        if (!(await isLegacyRequest(await toWebRequest(req, body), body))) {
            await serveModern(req, res, body);
            return;
        }
        const messages = Array.isArray(body) ? body : [body];
        if (!messages.some((m) => isInitializeRequest(m))) {
            sendError(res, 400, "Missing mcp-session-id header; send initialize first");
            return;
        }
        if (sessions.size >= MAX_SESSIONS) {
            const oldest = [...sessions.entries()].sort((a, b) => a[1].lastUsed - b[1].lastUsed)[0];
            if (oldest)
                await closeSession(oldest[0], "session limit");
        }
        const server = options.createServer();
        const transport = new NodeStreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            onsessioninitialized: (id) => {
                sessions.set(id, { transport, server, lastUsed: Date.now() });
                logger.info({ sessionId: id, open: sessions.size }, "HTTP MCP session opened");
            },
        });
        transport.onclose = () => {
            if (transport.sessionId)
                void closeSession(transport.sessionId, "closed by client");
        };
        await server.connect(transport);
        await transport.handleRequest(req, res, body);
    };
    const httpServer = createServer((req, res) => {
        handle(req, res).catch((err) => {
            logger.error({ err }, "HTTP MCP request failed");
            sendError(res, 500, "Internal error");
        });
    });
    let actualPort = options.port;
    await new Promise((resolve, reject) => {
        const onError = (err) => {
            httpServer.off("listening", onListening);
            reject(err);
        };
        const onListening = () => {
            httpServer.off("error", onError);
            const addr = httpServer.address();
            if (addr && typeof addr === "object")
                actualPort = addr.port;
            resolve();
        };
        httpServer.once("error", onError);
        httpServer.once("listening", onListening);
        httpServer.listen(options.port, host);
    });
    const sweep = setInterval(() => {
        const cutoff = Date.now() - SESSION_IDLE_MS;
        for (const [id, s] of sessions)
            if (s.lastUsed < cutoff)
                void closeSession(id, "idle");
    }, 60_000);
    sweep.unref();
    const urlHost = host.includes(":") ? `[${host}]` : host;
    const url = `http://${urlHost}:${actualPort}${MCP_HTTP_PATH}`;
    logger.info({ url, auth: options.token ? "bearer" : "none" }, "HTTP MCP endpoint listening");
    return {
        url,
        port: actualPort,
        sessionCount: () => sessions.size,
        close: async () => {
            clearInterval(sweep);
            await modern.close();
            await Promise.all([...sessions.keys()].map((id) => closeSession(id, "shutdown")));
            await new Promise((resolve) => {
                httpServer.close(() => resolve());
                httpServer.closeAllConnections?.();
            });
        },
    };
}
//# sourceMappingURL=http-transport.js.map