/**
 * Code layer discovery (Figma code layers, open beta Oct 2026).
 *
 * Code layers are React components rendered on the canvas. The Plugin API
 * exposes them as `CODE_INSTANCE` nodes with layout, export, dev resources
 * and related links, but not their source or props, and neither the Plugin
 * API nor REST can create one. Creating and editing code layers goes
 * through Figma (UI, GitHub import, or Figma's own MCP `send_code_to_figma`).
 * This tool finds them so agents can screenshot, position, or document them.
 */
import type { McpServer } from "@modelcontextprotocol/server";
export declare const GET_CODE_LAYERS_SCRIPT: (scope: "page" | "file", limit: number) => string;
export declare function registerCodeLayerTools(server: McpServer, getDesktopConnector: () => Promise<any>): void;
//# sourceMappingURL=code-layer-tools.d.ts.map