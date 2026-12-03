/**
 * Code-side component history via `git log`.
 *
 * Answers "which commits touched this component's source files" so generated
 * documentation can pair the Figma design history with the code history that
 * followed (or preceded) it.
 *
 * Local mode only. `child_process` is imported DYNAMICALLY so this module stays
 * safe to include in the Cloudflare Workers bundle — a static import would fail
 * at bundle/startup time in a Workers runtime, where the caller instead reports
 * an unavailability note.
 *
 * Command safety: every git invocation uses execFile with an argv ARRAY (never
 * a shell string), so caller-supplied paths cannot inject commands. Paths are
 * additionally passed after a `--` separator so git treats them strictly as
 * pathspecs rather than options.
 *
 * Like design history, this never throws — failures degrade to notes.
 */
export declare const DEFAULT_GIT_LIMIT = 10;
export declare const MAX_GIT_LIMIT = 50;
export interface GitCommitEntry {
    hash: string;
    short_hash: string;
    author: string;
    /** ISO 8601 author date. */
    date: string;
    subject: string;
}
export interface GitHistoryResult {
    entries: GitCommitEntry[];
    notes: string[];
    _meta: {
        repo_root: string | null;
        paths: string[];
        followed_renames: boolean;
    };
}
export interface GitHistoryOptions {
    /** File paths (relative to repoPath, or absolute) to log commits for. */
    paths: string[];
    /** Max commits to return. */
    limit?: number;
    /** Working directory to resolve the repo from. Defaults to process.cwd(). */
    repoPath?: string;
}
/**
 * Fetch recent commits touching the given paths.
 *
 * Never throws — a missing git binary, a non-repo directory, or untracked paths
 * all produce an empty entry list plus an explanatory note.
 */
export declare function buildGitHistory(options: GitHistoryOptions): Promise<GitHistoryResult>;
/** Where the documented code came from, so a generated page can be pinned to it */
export interface SourceRevision {
    /** Web URL of the repository (credentials stripped), or null for unknown hosts */
    webBase: string | null;
    host: "github" | "gitlab" | "bitbucket" | null;
    /** Full SHA of HEAD */
    commit: string;
    /** True when any of the documented files differ from HEAD */
    dirty: boolean;
    /** Input path → path relative to the repo root, for files git tracks */
    tracked: Map<string, string>;
}
/**
 * Turn a git remote into a browsable web URL. Credentials are always dropped —
 * `https://user:token@host/…` must never end up in published documentation.
 * Exported for unit testing.
 */
export declare function remoteToWebBase(remote: string): {
    webBase: string;
    host: SourceRevision["host"];
} | null;
/** Browsable URL for a file at a commit, per host */
export declare function blobUrl(rev: Pick<SourceRevision, "webBase" | "host" | "commit">, repoRelativePath: string): string | null;
/** Browsable URL for a commit, per host */
export declare function commitUrl(rev: Pick<SourceRevision, "webBase" | "host">, sha: string): string | null;
/**
 * Resolve the commit the documented files are read at, and which of them git
 * tracks. Never throws; returns null outside a git repo. Files git does not
 * track (e.g. a design system installed under node_modules) are simply absent
 * from `tracked`, so no link is invented for them.
 */
export declare function resolveSourceRevision(options: {
    paths: string[];
    repoPath?: string;
}): Promise<SourceRevision | null>;
/** Exported for unit testing — parses the record-separated `git log` output. */
export declare function parseGitLog(stdout: string): GitCommitEntry[];
//# sourceMappingURL=git-history.d.ts.map