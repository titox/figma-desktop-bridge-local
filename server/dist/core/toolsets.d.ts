export interface Toolset {
    description: string;
    tools: string[];
}
export declare const CORE_TOOLS: string[];
/** Called by MCP Apps UIs (only registered when ENABLE_MCP_APPS=true). */
export declare const APP_TOOLS: string[];
export declare const TOOLSETS: Record<string, Toolset>;
/** Which toolset a tool belongs to ("core" for the always-on set; undefined if unknown). */
export declare function toolsetOf(name: string): string | undefined;
/** Parse FIGMA_TOOLSETS. Returns "all" or the set of enabled toolset names. */
export declare function parseToolsetsEnv(value: string | undefined): "all" | Set<string>;
/** Test hook. */
export declare function resetEnabledToolsets(): void;
/**
 * Apply the selection. Call after every tool is registered and BEFORE connect
 * (no list_changed is sent for the initial state). Unknown tools stay enabled
 * — never hide a tool by accident. Returns what was enabled/disabled.
 */
export declare function applyToolsets(server: object, selection: "all" | Set<string>): {
    enabled: string[];
    disabled: string[];
    unknown: string[];
};
interface ToolsetServer {
    registerTool: (name: string, config: any, handler: (args: any, extra: any) => any) => unknown;
    sendToolListChanged?: () => void | Promise<void>;
}
/** Register figma_enable_toolsets and figma_call (both part of core). */
export declare function registerToolsetTools(server: ToolsetServer): void;
export {};
//# sourceMappingURL=toolsets.d.ts.map