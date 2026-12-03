/**
 * figma_manage_dev_resources: the links on a component that point at its code,
 * Storybook page or docs (shown in Dev Mode). List, add, edit and delete them in
 * bulk — e.g. after figma_check_library_parity pairs Figma components with code.
 *
 * Plugin API: node.getDevResourcesAsync / addDevResourceAsync /
 * editDevResourceAsync / deleteDevResourceAsync. These can hang while the
 * file's window isn't focused, so every call has a time budget and the run
 * reports what timed out instead of blocking.
 */
import type { McpServer } from "@modelcontextprotocol/server";
export interface DevResourceItem {
    nodeId: string;
    url: string;
    name?: string;
    newUrl?: string;
}
/** Plugin-side script. Exported for tests. */
export declare function buildDevResourceCode(action: "list" | "add" | "edit" | "delete", args: {
    nodeIds?: string[];
    items?: DevResourceItem[];
}, budgetMs?: number): string;
export declare function registerDevResourceTools(server: McpServer, getDesktopConnector: () => Promise<any>): void;
//# sourceMappingURL=dev-resource-tools.d.ts.map