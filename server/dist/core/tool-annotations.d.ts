/**
 * MCP tool annotations (behavior hints) for every tool the server registers.
 *
 * Hosts use these to decide how to treat a call:
 *  - readOnlyHint   — safe to auto-approve, and Claude Code retries it after a
 *                     dropped connection.
 *  - idempotentHint — calling twice with the same args has no extra effect, so
 *                     a retry is safe (Claude Code honors this too).
 *  - destructiveHint — may delete or overwrite user data; hosts may prompt.
 *
 * One table, applied after registration (`applyToolAnnotations`), so tool files
 * don't each carry their own hints and a new tool can't ship unclassified —
 * `tests/tool-annotations.test.ts` fails when a registered tool is missing here.
 *
 * Convention (the spec's destructiveHint technically covers any overwrite, but
 * hosts treat it as "dangerous"): deletes, replaces, resets and arbitrary code
 * are destructive; "set X to Y" updates are idempotent, non-destructive writes;
 * creates are non-idempotent, non-destructive writes.
 */
export type ToolKind = 
/** Reads only — no change to Figma, the filesystem or server state. */
"read"
/** Changes session/UI state only (navigation, focus, reconnect). */
 | "session"
/** Additive write; calling twice creates two things. */
 | "create"
/** Sets something to a given value; repeating is a no-op. */
 | "update"
/** Writes local files (may replace an existing file). */
 | "file"
/** Deletes, replaces, resets, or runs arbitrary code. */
 | "destructive";
export interface ToolHints {
    readOnlyHint: boolean;
    destructiveHint: boolean;
    idempotentHint: boolean;
    openWorldHint: boolean;
}
/**
 * Every registered tool, by kind. Grouped by surface for review; order inside
 * a group doesn't matter.
 */
export declare const TOOL_KINDS: Record<string, ToolKind>;
export declare function hintsFor(name: string): ToolHints | undefined;
/**
 * Apply hints to every registered tool. Existing per-tool annotations win
 * (a tool file can still override). Call after all registration and before
 * connect, so no list_changed notification fires.
 *
 * Returns the names of registered tools with no entry in TOOL_KINDS.
 */
export declare function applyToolAnnotations(server: object): string[];
//# sourceMappingURL=tool-annotations.d.ts.map