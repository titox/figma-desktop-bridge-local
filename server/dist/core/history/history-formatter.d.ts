/**
 * Renders component history into the `## History` section of a generated
 * component doc.
 *
 * Three independent sub-sections, each omitted when it has nothing to say:
 *   - Design history  — from Figma version history (buildDesignHistory)
 *   - Code history    — from git log (buildGitHistory)
 *   - Release notes   — caller-supplied codeInfo.changelog entries
 *
 * Pure: no I/O, no side effects. Trivially testable.
 *
 * Note on backward compatibility: when no history is requested, the doc
 * generator keeps emitting its original `## Changelog` section verbatim. This
 * `## History` heading only appears when the caller opts in.
 */
import type { DesignHistoryResult } from "./component-history.js";
import type { GitHistoryResult } from "./git-history.js";
export interface ManualChangelogEntry {
    version: string;
    date: string;
    changes: string;
}
export interface HistorySectionInput {
    componentName: string;
    design?: DesignHistoryResult | null;
    git?: GitHistoryResult | null;
    /** Builds a commit page URL, when the repository's web host is known */
    commitLink?: (sha: string) => string | null;
    /** How to print a code path in published docs (never an absolute local path) */
    showPath?: (path: string) => string;
    manual?: ManualChangelogEntry[] | null;
}
export declare function formatHistorySection(input: HistorySectionInput): string;
//# sourceMappingURL=history-formatter.d.ts.map