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
import { type IncomingMessage } from "node:http";
import type { McpServer } from "@modelcontextprotocol/server";
export declare const MCP_HTTP_PATH = "/mcp";
/** A session with no requests for this long is closed. Clients re-initialize on the 404. */
export declare const SESSION_IDLE_MS: number;
/** Past this many open sessions, the least recently used one is closed. */
export declare const MAX_SESSIONS = 32;
export interface LocalHttpOptions {
    port: number;
    /** Interface to bind. Default 127.0.0.1. */
    host?: string;
    /** When set, every request must send `Authorization: Bearer <token>`. */
    token?: string;
    /**
     * Builds a fresh McpServer with every tool registered. Called once per
     * 2025-era session and once per 2026-07-28 request.
     */
    createServer: () => McpServer;
}
export interface LocalHttpHandle {
    url: string;
    port: number;
    /** Open 2025-era sessions (2026-07-28 traffic is sessionless). */
    sessionCount(): number;
    close(): Promise<void>;
}
/** Parse FIGMA_MCP_HTTP_PORT. Returns null when unset; throws on a bad value. */
export declare function parseHttpPort(raw: string | undefined): number | null;
/** Why a request is refused before it reaches MCP, or null to let it through. */
export declare function rejectReason(headers: IncomingMessage["headers"], port: number, token: string | undefined): {
    status: number;
    message: string;
} | null;
export declare function startLocalHttpTransport(options: LocalHttpOptions): Promise<LocalHttpHandle>;
//# sourceMappingURL=http-transport.d.ts.map