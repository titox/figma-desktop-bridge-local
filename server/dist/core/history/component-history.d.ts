/**
 * Component design history — "what changed on this component, and when".
 *
 * Walks a Figma file's version history newest-first and diffs each consecutive
 * pair of versions SCOPED to one or more node IDs (typically a COMPONENT_SET).
 * The result is a per-version list of human-readable change bullets suitable
 * for a documentation changelog table.
 *
 * Reuses the existing diff machinery (`diffNode` from diff-engine) rather than
 * reimplementing comparison logic, so coverage matches figma_diff_versions
 * exactly — including its known gaps (see COVERAGE_NOTE below).
 *
 * Cost model: N history rows requires N+1 version snapshots of the scoped node.
 * Snapshots of past versions are immutable, so the module-scoped LRU cache makes
 * consecutive-pair walking cost N+1 node fetches rather than 2N — each snapshot
 * is the "to" side of one pair and the "from" side of the next.
 *
 * Everything here is best-effort: a missing OAuth scope, a pruned version, or a
 * node that didn't exist yet must degrade to a note, never an exception. Doc
 * generation should not fail because history is unavailable.
 */
import type { FigmaAPI } from "../figma-api.js";
import { type DiffMode, type NodeDiff } from "../diff/diff-engine.js";
/** Test-only: clears the module-scoped snapshot cache so unit tests see fresh state. */
export declare function _clearComponentHistoryCacheForTesting(): void;
export declare const DEFAULT_HISTORY_VERSIONS = 5;
export declare const MAX_HISTORY_VERSIONS = 20;
export interface DesignHistoryEntry {
    version_id: string;
    label: string | null;
    created_at: string;
    author: string | null;
    is_labeled: boolean;
    change_count: number;
    /** Human-readable one-line change descriptions. */
    changes: string[];
}
export interface DesignHistoryResult {
    entries: DesignHistoryEntry[];
    notes: string[];
    _meta: {
        node_ids: string[];
        versions_scanned: number;
        pairs_diffed: number;
        api_calls: number;
        cache_hits: number;
        /** True when no labeled versions existed and auto-saves were used instead. */
        used_autosave_fallback?: boolean;
    };
}
export interface DesignHistoryOptions {
    /** Number of history rows to attempt. Each row costs ~1 node fetch. */
    versions?: number;
    /** Include unlabeled auto-saves. Default false — autosaves are very noisy. */
    includeAutosaves?: boolean;
    /** Diff verbosity. "detailed" names individual properties/bindings. */
    mode?: DiffMode;
}
/**
 * Build a per-version change history for the given node IDs.
 *
 * Never throws — all failures land in `notes` with an empty/partial entry list.
 */
export declare function buildDesignHistory(api: FigmaAPI, fileKey: string, nodeIds: string[], options?: DesignHistoryOptions): Promise<DesignHistoryResult>;
/**
 * Flatten a NodeDiff into one-line change descriptions for a changelog row.
 *
 * Deliberately flat (no sub-headings) — these land in a markdown table cell,
 * unlike changelog-formatter's block layout which targets a full release-notes
 * document.
 */
export declare function summarizeNodeDiff(n: NodeDiff, mode?: DiffMode): string[];
//# sourceMappingURL=component-history.d.ts.map