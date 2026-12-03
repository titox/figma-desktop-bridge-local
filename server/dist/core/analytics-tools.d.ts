/**
 * figma_get_library_analytics — how a published library is actually used:
 * instances/usages per component, style or variable (usages), and weekly
 * insertions and detachments (actions). Enterprise only; the token needs the
 * library_analytics:read scope.
 *
 * Results are summarized (totals + top rows) so a large library doesn't flood
 * the context; pass all: true for every row.
 */
import type { McpServer } from "@modelcontextprotocol/server";
/** Group rows by asset (actions come per week) and rank them. Exported for tests. */
/** A library's published asset: key, name, and its group (component set, or variable collection). */
export interface PublishedAsset {
    key: string;
    name: string;
    setName?: string;
}
/**
 * Group rows by asset (actions come per week) and rank them. Exported for tests.
 *
 * Figma returns usage rows only for assets that are in use, so unused assets
 * can only be found by comparing against what the library publishes: pass
 * `published` for that (and for component set names, which rows lack).
 */
export declare function summarizeAnalytics(asset: string, metric: string, groupBy: string, rows: any[], top: number, published?: PublishedAsset[]): {
    unused?: string[] | undefined;
    unusedCount?: number | undefined;
    published?: number | undefined;
    total: any;
    top: any[];
    rankedBy?: string | undefined;
    rows: number;
} | {
    mostDetached?: {
        detachRate: number | null;
        name: string;
        insertions: number;
        detachments: number;
        weeks: number;
        key: string;
    }[] | undefined;
    rows: number;
    totals: {
        insertions: number;
        detachments: number;
    };
    mostInserted: {
        detachRate: number | null;
        name: string;
        insertions: number;
        detachments: number;
        weeks: number;
        key: string;
    }[];
};
export declare function registerAnalyticsTools(server: McpServer, deps: {
    getFigmaAPI: () => Promise<any>;
    getCurrentUrl: () => string | null;
}): void;
//# sourceMappingURL=analytics-tools.d.ts.map