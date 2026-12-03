const CLIENT_CAPABILITIES_META_KEY = "io.modelcontextprotocol/clientCapabilities";
/**
 * Short stable fingerprint of what the user is being asked to approve. Build
 * it into the confirmStep key (e.g. `confirm_delete_${fingerprint(fileKey, ids)}`):
 * the answer arrives on a re-run of the handler, possibly minutes later, and if
 * the target file or the affected items changed in between, the key no longer
 * matches — so the old answer is ignored and the user is asked again about
 * what will actually happen. (FNV-1a; not a security boundary.)
 */
export function fingerprint(...parts) {
    let h = 0x811c9dc5;
    const text = parts.map((p) => String(p ?? "")).join("\u0000");
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h.toString(36);
}
export function confirmationsDisabled() {
    // `process` may be absent in Cloudflare Workers without nodejs_compat.
    const env = typeof process !== "undefined" ? process.env : undefined;
    const v = (env?.FIGMA_CONSOLE_CONFIRM_DESTRUCTIVE ?? "").toLowerCase();
    return v === "off" || v === "false" || v === "0" || v === "no";
}
/** `{}` means form-only (pre-mode rule); `{ url: {} }` alone means no forms. */
export function supportsForm(caps) {
    const e = caps?.elicitation;
    if (!e || typeof e !== "object")
        return false;
    return Object.keys(e).length === 0 || "form" in e;
}
/**
 * Client capabilities for THIS request: the request's own `_meta` envelope on
 * 2026-07-28, the initialize-declared ones on a 2025-era connection.
 */
export function requestClientCapabilities(server, ctx) {
    const fromEnvelope = ctx?.mcpReq?.envelope?.[CLIENT_CAPABILITIES_META_KEY];
    if (fromEnvelope)
        return fromEnvelope;
    try {
        return server?.server.getClientCapabilities();
    }
    catch {
        return undefined;
    }
}
export function confirmStep(server, ctx, key, req) {
    // v1 SDK (Cloudflare) has no multi-round-trip support: keep old behavior.
    if (!ctx?.mcpReq || confirmationsDisabled())
        return { status: "unsupported" };
    const answer = ctx.mcpReq.inputResponses?.[key];
    if (answer && typeof answer === "object" && typeof answer.action === "string") {
        if (answer.action === "accept")
            return { status: "accepted", content: answer.content ?? {} };
        return { status: answer.action === "decline" ? "declined" : "cancelled" };
    }
    if (!supportsForm(requestClientCapabilities(server, ctx)))
        return { status: "unsupported" };
    return {
        status: "ask",
        result: {
            resultType: "input_required",
            inputRequests: {
                [key]: {
                    method: "elicitation/create",
                    params: {
                        mode: "form",
                        message: req.message,
                        requestedSchema: {
                            type: "object",
                            properties: req.fields,
                            ...(req.required ? { required: req.required } : {}),
                        },
                    },
                },
            },
        },
    };
}
/** Standard tool result when the user didn't confirm. Nothing was changed. */
export function notConfirmedResult(operation, step) {
    const why = step.status === "declined" ? "The user declined" : "The user dismissed the confirmation";
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify({
                    success: false,
                    confirmed: false,
                    message: `${why}, so ${operation} was not performed. Nothing was changed in Figma.`,
                    hint: "Don't retry this without asking the user first. If they want it, they can confirm when prompted.",
                }),
            },
        ],
    };
}
//# sourceMappingURL=confirm.js.map