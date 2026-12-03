/**
 * Figma API MCP Tools
 * MCP tool definitions for Figma REST API data extraction
 */
import type { McpServer } from "@modelcontextprotocol/server";
import type { FigmaAPI } from "./figma-api.js";
/**
 * Apply pagination to variables
 */
/**
 * The collections to return with a page of filtered variables: those the page's
 * variables belong to. One exception: a collection filter that matched only
 * empty collections (no variables at all, on any page) keeps them, so an empty
 * collection reads as empty rather than missing. An out-of-range page, or a
 * name pattern without a collection filter, still returns none.
 */
export declare function collectionsForPage(collections: any[], variables: any[], opts?: {
    collectionFilter?: string;
    totalVariables?: number;
}): any[];
/**
 * Resolve variable aliases to their final values for all modes
 * @param variables Array of variables to resolve
 * @param allVariablesMap Map of all variables by ID for lookup
 * @param collectionsMap Map of collections by ID for mode info
 * @returns Variables with added resolvedValuesByMode field
 */
export declare function resolveVariableAliases(variables: any[], allVariablesMap: Map<string, any>, collectionsMap: Map<string, any>): any[];
/**
 * Options for registering Figma API tools
 */
interface FigmaAPIToolsOptions {
    /** When true, suppresses Desktop Bridge mentions in tool descriptions (for remote/cloud mode) */
    isRemoteMode?: boolean;
}
/**
 * Register Figma API tools with the MCP server
 */
export declare function registerFigmaAPITools(server: McpServer, getFigmaAPI: () => Promise<FigmaAPI>, getCurrentUrl: () => string | null, variablesCache?: Map<string, {
    data: any;
    timestamp: number;
}>, options?: FigmaAPIToolsOptions, getDesktopConnector?: () => Promise<any>): void;
export {};
//# sourceMappingURL=figma-tools.d.ts.map