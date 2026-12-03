import type { McpServer } from "@modelcontextprotocol/server";
import { type CatalogEntry } from "./adherence/matching.js";
export interface AdherenceToolDeps {
    /** Local mode: read files from disk (absent in Cloud Mode — pass `sources`). */
    readFile?: (path: string) => Promise<string>;
    /** Local mode: list a directory's file names. */
    listDir?: (path: string) => Promise<string[]>;
    getDesktopConnector: () => Promise<any>;
    /** Components defined in the active file (local design system), if any. */
    getLocalCatalog?: () => Promise<CatalogEntry[]>;
    /** REST access for published libraries (needs a token). */
    getFigmaAPI?: () => Promise<any>;
}
/** Components + component sets of a published library, as catalog entries. */
export declare function loadLibraryCatalog(api: any, fileKey: string): Promise<{
    entries: CatalogEntry[];
    variantKeys: Set<string>;
}>;
/**
 * Components defined in the connected file, read through the plugin. Used when
 * no cached design-system manifest is available (Cloud Mode).
 */
export declare function pluginCatalog(connector: any, fileKey?: string): Promise<CatalogEntry[]>;
/** Keys of icon-like components (small, square, vector-only) in a file. Best-effort. */
export declare function iconLikeKeys(connector: any, fileKey?: string): Promise<Set<string>>;
export declare function registerAdherenceTools(server: McpServer, deps: AdherenceToolDeps): void;
//# sourceMappingURL=adherence-tools.d.ts.map