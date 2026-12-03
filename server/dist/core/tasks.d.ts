/**
 * MCP Tasks (`io.modelcontextprotocol/tasks`, protocol revision 2026-07-28).
 *
 * A slow tool call can answer with a task handle instead of blocking: the
 * client gets `{ resultType: "task", taskId, status, ... }` at once and polls
 * `tasks/get` until the task is terminal, so long runs don't hit client or
 * transport timeouts. Claude Code only calls `tasks/get` (and `tasks/cancel`
 * when the person stops a task), so the outcome always rides on `tasks/get`.
 *
 * Gating is per REQUEST, as the spec requires: a task is returned only when
 * the current request's `_meta["io.modelcontextprotocol/clientCapabilities"]`
 * lists the extension AND this process has installed the task methods on the
 * server (installTasks). Everything else — 2025-era clients, 2026 clients
 * without the extension, the Cloudflare (v1 SDK) build — gets the ordinary
 * synchronous result.
 *
 * The store is in memory and process-wide: the optional local HTTP endpoint
 * builds one McpServer per session, and a resumed client may ask about a task
 * on a new connection, so the store must outlive any single server instance.
 * Tasks do NOT survive a server restart (stdio servers end with the client
 * anyway).
 *
 * Opting a tool in is one call after registration:
 *
 *   enableTasksForTools(server, ["figma_get_design_system_kit"]);
 *
 * or, inside a handler, `return runAsTaskIfSupported(ctx, (signal) => work())`.
 *
 * Type-only SDK import: nothing here pulls v2 runtime code, so shared modules
 * may import runAsTaskIfSupported without breaking the Worker bundle.
 */
import type { McpServer } from "@modelcontextprotocol/server";
export declare const TASKS_EXTENSION_ID = "io.modelcontextprotocol/tasks";
/**
 * Local-mode tools that answer as tasks when the client supports it: both
 * crawl the whole file through the bridge and can run for minutes on large
 * libraries. Add a name here to opt another tool in.
 */
export declare const LOCAL_TASK_TOOLS: readonly string[];
/** JSON-RPC codes the tasks spec names. */
export declare const INVALID_PARAMS = -32602;
export declare const INTERNAL_ERROR = -32603;
export declare const MISSING_REQUIRED_CLIENT_CAPABILITY = -32021;
export type TaskStatus = "working" | "input_required" | "completed" | "failed" | "cancelled";
export interface JsonRpcErrorObject {
    code: number;
    message: string;
    data?: unknown;
}
type InputRequests = Record<string, {
    method: string;
    params?: unknown;
}>;
/** The wire Task (DetailedTask) without `resultType`, which each method adds. */
export interface TaskView {
    taskId: string;
    status: TaskStatus;
    statusMessage?: string;
    createdAt: string;
    lastUpdatedAt: string;
    ttlMs: number | null;
    pollIntervalMs?: number;
    result?: Record<string, unknown>;
    error?: JsonRpcErrorObject;
    inputRequests?: InputRequests;
}
/**
 * The task's work. `signal` aborts on tasks/cancel or when the run exceeds
 * maxRunMs — cancellation is cooperative, so work that can't stop simply has
 * its eventual result discarded. `inputResponses` is set when the work is
 * re-run after the client answered an input_required round (all answers so
 * far, keyed as the work asked).
 */
export type TaskWork = (signal: AbortSignal, inputResponses?: Record<string, unknown>) => Promise<unknown>;
export interface TaskStoreOptions {
    /** Keep a finished task (and its result) this long after it finishes. Default 1 hour; floor 1 hour. */
    retentionMs?: number;
    /** Abort and fail a run that takes longer than this. Default 30 minutes. */
    maxRunMs?: number;
    /** Runs in flight at once; past this, callers fall back to synchronous. Default 4. */
    maxConcurrent?: number;
    /** Tasks remembered at once (oldest finished ones are evicted first). Default 200. */
    maxRetained?: number;
    /** Suggested tasks/get interval. Default 2000 (Claude Code's own default; it clamps to 250..30000). */
    pollIntervalMs?: number;
    /** Clock, for tests. */
    now?: () => number;
}
export declare class TaskStore {
    readonly retentionMs: number;
    readonly maxRunMs: number;
    readonly maxConcurrent: number;
    readonly maxRetained: number;
    readonly pollIntervalMs: number;
    private readonly now;
    private readonly tasks;
    constructor(options?: TaskStoreOptions);
    /** Runs in flight right now (a cancelled run still counts until its work settles). */
    get runningCount(): number;
    get size(): number;
    /** True when a new task could start now. */
    hasCapacity(): boolean;
    /**
     * Create a task and start its work. The record is in the store before this
     * returns, so a tasks/get for the id resolves immediately (the spec's
     * "durably created before responding"). Returns undefined when at the
     * concurrency cap — the caller should run the work synchronously instead.
     */
    create(work: TaskWork, options?: {
        statusMessage?: string;
    }): TaskView | undefined;
    get(taskId: string): TaskView | undefined;
    /**
     * Cancel a task. A non-terminal task becomes `cancelled` at once and its
     * signal aborts; a result that arrives later is discarded. Returns false for
     * an unknown id; cancelling a terminal task is an acknowledged no-op.
     */
    cancel(taskId: string): boolean;
    /**
     * tasks/update: record answers for outstanding inputRequests. Unknown or
     * already-answered keys are ignored (spec). Once every outstanding key is
     * answered the task returns to `working` and the work re-runs with all
     * answers. Returns false for an unknown id.
     */
    update(taskId: string, inputResponses: Record<string, unknown>): boolean;
    /** Drop finished tasks past retention, and fail runs past maxRunMs. */
    sweep(): void;
    /** Abort every live run (server shutdown). */
    abortAll(): void;
    private timeOut;
    private run;
    private settle;
    private settleError;
    private finish;
    private evictOverflow;
    private view;
}
/** Process-wide store shared by every McpServer this process builds. */
export declare const defaultTaskStore: TaskStore;
/** True when THIS request's client capabilities declare the tasks extension. */
export declare function requestSupportsTasks(ctx: unknown): boolean;
/**
 * Declare the extension and serve tasks/get, tasks/update and tasks/cancel on
 * one server, backed by `store`. Call before connecting. Idempotent per server.
 */
export declare function installTasks(mcp: McpServer, store?: TaskStore): void;
/**
 * Run tool work as a task when this request allows it, else synchronously.
 *
 * Returns either a CreateTaskResult (the client will poll tasks/get) or the
 * work's own result, exactly as a non-task call would. The task's final
 * result is stamped like any tool result (`_mcp`, size cap). A plain Error
 * thrown by the work becomes an `isError` tool result — what the SDK does for
 * a synchronous call — while an error carrying a JSON-RPC `code` fails the
 * task (spec: `failed` is for protocol errors only).
 */
export declare function runAsTaskIfSupported(ctx: unknown, work: (signal: AbortSignal, ctx: unknown) => Promise<unknown>, options?: {
    store?: TaskStore;
    statusMessage?: string;
}): Promise<unknown>;
/**
 * Opt registered tools into tasks: each named tool's callback is wrapped with
 * runAsTaskIfSupported, and the tasks methods are installed on the server.
 * Tools with an outputSchema are skipped (the SDK would reject a task handle
 * that has no structuredContent). Returns the names actually enabled.
 */
export declare function enableTasksForTools(mcp: McpServer, toolNames: readonly string[], options?: {
    store?: TaskStore;
}): string[];
export {};
//# sourceMappingURL=tasks.d.ts.map