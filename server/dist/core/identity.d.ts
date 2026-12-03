/**
 * Server identity helpers.
 *
 * When a user has multiple Figma-related MCP servers configured at once
 * (e.g. figma-console-mcp alongside Figma's native codegen MCP), an LLM can
 * conflate errors from one server with the troubleshooting copy of another —
 * producing remediation advice that points at the wrong tool. Tagging our
 * responses with an explicit `[figma-console-mcp]` prefix and an `_mcp`
 * field makes attribution unambiguous.
 */
export declare const MCP_NAME = "figma-console-mcp";
export declare const ERROR_PREFIX = "[figma-console-mcp]";
/**
 * Prefix a thrown-error message with our MCP identity so cross-tool errors
 * can't be mistakenly attributed to this server.
 */
export declare function identifiedError(message: string): Error;
/**
 * Tag a response payload with our MCP identity at the top level.
 * The `_mcp` field is read by LLMs alongside the rest of the response and
 * gives them a reliable signal for "which server produced this output".
 */
export declare function withIdentity<T extends Record<string, unknown>>(data: T): T & {
    _mcp: string;
};
/**
 * Largest tool result this server will hand to the client, in bytes of content.
 *
 * MCP clients read one JSON-RPC message at a time and defend themselves against
 * runaway output: Claude Code disconnects the server outright once a single
 * message passes 16 MB ("wrote >16MB to stdout without a JSON-RPC message
 * boundary … Disconnecting"). The user sees only "Connection closed" and loses
 * every tool for the rest of the session. 8 MB leaves room for JSON-RPC string
 * escaping, which inflates nested JSON noticeably.
 */
export declare const MAX_TOOL_RESPONSE_BYTES: number;
/**
 * Replace an oversized tool result with an actionable error. Returning it would
 * not deliver the data anyway — it would kill the connection.
 */
export declare function capToolResponse(result: unknown, maxBytes?: number): unknown;
/**
 * Apply what identifyToolHandler applies to a result (`_mcp` tag + size cap)
 * outside a handler — e.g. a task's final result delivered by tasks/get.
 * Idempotent; results without a content array (a task handle, an
 * input-required round) pass through unchanged.
 */
export declare function stampToolResult(result: unknown): unknown;
export interface ToolIdentityOptions {
    /** Runs at the start of every tool call (local mode uses it for activity tracking). */
    onToolCall?: () => void;
}
type ToolHandler = (...args: unknown[]) => unknown;
/**
 * Wrap one tool callback so its result is tagged with `_mcp`, capped at
 * MAX_TOOL_RESPONSE_BYTES, and any Error it throws carries the
 * `[figma-console-mcp]` prefix. The SDK turns a thrown error into an
 * `isError` result whose text is the message, so the prefix reaches the
 * client on both SDK versions. Idempotent: wrapping twice is a no-op.
 */
export declare function identifyToolHandler<F extends ToolHandler>(handler: F, options?: ToolIdentityOptions): F;
/**
 * Subclass an McpServer class so every tool registered on it goes through
 * identifyToolHandler, and its schemas drop `propertyNames: {type:"string"}`
 * (see quietStringRecordKeys) — without modifying the ~100 tool handlers.
 *
 * Works on both SDKs because it relies only on their public registration
 * methods: the callback is always the last argument. v2 McpServer has only
 * `registerTool`; v1 (Cloudflare, agents' McpAgent) also has `tool`, which
 * does NOT route through `registerTool`, so both are overridden when present.
 * Nothing else on the server is touched: the low-level request handlers, the
 * skills extension, resources and ext-apps registration all see a stock
 * McpServer.
 *
 *   const IdentifiedMcpServer = withToolIdentity(McpServer);
 *   const server = new IdentifiedMcpServer({ name, version });
 *
 * Adds attribution coverage to every response path uniformly — see
 * project_lauren_cross_mcp_confusion for why this matters.
 */
export declare function withToolIdentity<T extends abstract new (...args: any[]) => object>(Base: T, options?: ToolIdentityOptions): T;
/**
 * zod 4 converts every z.record(z.string(), …) to JSON Schema with
 * `propertyNames: {type:"string"}`. It says nothing (JSON object keys are
 * always strings), and Gemini rejects the keyword with a 400, so tools/list
 * must not carry it.
 *
 * Both SDKs build tools/list JSON Schema with zod's own converter, and zod
 * merges registry metadata into each schema's output — so registering
 * `propertyNames: undefined` for a string-keyed record drops the keyword on
 * v1 (z.toJSONSchema) and v2 (`~standard.jsonSchema`) alike. Records whose
 * keys actually constrain (patterns, enums, formats) keep their propertyNames.
 *
 * Walks zod schemas and plain objects (raw shapes, registration configs);
 * anything else is ignored.
 */
export declare function quietStringRecordKeys(value: unknown, seen?: WeakSet<object>): void;
export {};
//# sourceMappingURL=identity.d.ts.map