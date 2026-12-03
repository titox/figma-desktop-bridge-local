/**
 * Ask the user to confirm a destructive operation via MCP elicitation.
 *
 * Elicitation shows the PERSON a small form (Claude Code renders a dialog;
 * Claude desktop/claude.ai render forms). The agent can't answer it, so it's a
 * real safety gate for operations like "replace" imports that permanently
 * delete variables.
 *
 * Written for the v2 SDK's multi-round-trip model (protocol 2026-07-28): the
 * handler RETURNS an input-required result on its first pass, and the client
 * re-calls the tool with the user's answer in `ctx.mcpReq.inputResponses`.
 * The SDK's legacy shim serves the same code to 2025-era clients by sending a
 * real `elicitation/create` request and re-entering the handler. Handlers
 * re-run from the top on the retry, so everything before the gate must be
 * safe to repeat (reads, diffs) — never put a write before `confirmStep`.
 *
 *   const step = confirmStep(server, ctx, "confirm_delete", { message, fields });
 *   if (step.status === "ask") return step.result;           // first pass
 *   if (step.status === "declined" || step.status === "cancelled")
 *     return notConfirmedResult("the delete", step);         // nothing changed
 *   // "accepted" (use step.content) or "unsupported" (proceed as before)
 *
 * "unsupported" — the client can't show forms, FIGMA_CONSOLE_CONFIRM_DESTRUCTIVE
 * is off, or the tool is running on the v1 SDK (Cloudflare) — means proceed
 * exactly as before; the tool's own guardrails still apply.
 */
import type { McpServer } from "@modelcontextprotocol/server";
interface InputRequiredResult {
    resultType: "input_required";
    inputRequests: Record<string, {
        method: "elicitation/create";
        params: Record<string, unknown>;
    }>;
    [key: string]: unknown;
}
type Primitive = {
    type: "boolean";
    title?: string;
    description?: string;
    default?: boolean;
} | {
    type: "string";
    title?: string;
    description?: string;
    enum?: string[];
    enumNames?: string[];
    default?: string;
};
export interface ConfirmRequest {
    /** Shown to the user. Say what will happen and what can't be undone. */
    message: string;
    /** Flat form fields (primitives only, per the elicitation spec). */
    fields: Record<string, Primitive>;
    required?: string[];
}
export type ConfirmStep = {
    status: "unsupported";
} | {
    status: "ask";
    result: InputRequiredResult;
} | {
    status: "accepted";
    content: Record<string, unknown>;
} | {
    status: "declined" | "cancelled";
};
/** Minimal view of the v2 handler context we read (absent on the v1 SDK). */
type HandlerCtx = {
    mcpReq?: {
        inputResponses?: Record<string, unknown>;
        envelope?: Record<string, unknown>;
    };
} | undefined;
/**
 * Short stable fingerprint of what the user is being asked to approve. Build
 * it into the confirmStep key (e.g. `confirm_delete_${fingerprint(fileKey, ids)}`):
 * the answer arrives on a re-run of the handler, possibly minutes later, and if
 * the target file or the affected items changed in between, the key no longer
 * matches — so the old answer is ignored and the user is asked again about
 * what will actually happen. (FNV-1a; not a security boundary.)
 */
export declare function fingerprint(...parts: Array<string | number | null | undefined>): string;
export declare function confirmationsDisabled(): boolean;
/** `{}` means form-only (pre-mode rule); `{ url: {} }` alone means no forms. */
export declare function supportsForm(caps: unknown): boolean;
/**
 * Client capabilities for THIS request: the request's own `_meta` envelope on
 * 2026-07-28, the initialize-declared ones on a 2025-era connection.
 */
export declare function requestClientCapabilities(server: McpServer | undefined, ctx: HandlerCtx): unknown;
export declare function confirmStep(server: McpServer | undefined, ctx: HandlerCtx, key: string, req: ConfirmRequest): ConfirmStep;
/** Standard tool result when the user didn't confirm. Nothing was changed. */
export declare function notConfirmedResult(operation: string, step: {
    status: "declined" | "cancelled";
}): {
    content: {
        type: "text";
        text: string;
    }[];
};
export {};
//# sourceMappingURL=confirm.d.ts.map