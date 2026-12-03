/**
 * figma_find_usages — impact analysis before changing or retiring a design-system
 * asset: where a style, variable or component is used in the file.
 *
 *   style     → style.getStyleConsumersAsync() (Plugin API)
 *   component → component.getInstancesAsync() (all variants for a set)
 *   variable  → walk loaded pages for boundVariables / paint bindings
 *               (no consumers API exists for variables), capped
 *
 * Returns counts plus a capped sample of nodes (id, name, page, field), so the
 * result stays small on big files.
 */
import type { McpServer } from "@modelcontextprotocol/server";
export declare function buildUsageCode(kind: "style" | "variable" | "component", id: string, sample: number, maxNodes: number, budgetMs?: number): string;
export declare function registerUsageTools(server: McpServer, getDesktopConnector: () => Promise<any>): void;
//# sourceMappingURL=usage-tools.d.ts.map