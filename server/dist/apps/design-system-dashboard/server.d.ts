/**
 * Design System Dashboard MCP App - Server Registration
 *
 * Registers tools and resource for the Design System Dashboard MCP App.
 * Uses the official @modelcontextprotocol/ext-apps helpers for proper
 * MCP Apps protocol compatibility with Claude Desktop.
 *
 * Data flow:
 *   1. LLM calls figma_audit_design_system → server fetches + scores data,
 *      returns SHORT summary to LLM (avoids context exhaustion)
 *   2. UI opens, connects, calls ds_dashboard_refresh (app-only visibility)
 *   3. ds_dashboard_refresh returns full JSON → UI renders
 */
import type { McpServer } from "@modelcontextprotocol/server";
import type { DesignSystemRawData } from "./scoring/types.js";
/**
 * Register the Design System Dashboard MCP App with the server.
 *
 * @param server - The MCP server instance
 * @param getDesignSystemData - Function to fetch raw design system data from Figma
 * @param getCurrentUrl - Optional function to get the current browser URL (for lastFileUrl tracking)
 */
export declare function registerDesignSystemDashboardApp(server: McpServer, getDesignSystemData: (fileUrl?: string, forceRefresh?: boolean) => Promise<DesignSystemRawData>, getCurrentUrl?: () => string | null): void;
/**
 * Register the plain design-system audit tool.
 *
 * This is deliberately a SEPARATE registration from the dashboard app: the
 * app tools above are only visible to MCP-Apps-capable hosts (e.g. Claude
 * Desktop) and may be gated behind ENABLE_MCP_APPS, while this standard tool
 * must be available to EVERY MCP client (Claude Code, headless agents, CI) —
 * it runs the same fetch + scoring engine and returns the report as data.
 *
 * Token-safety design: the default 'summary' output is bounded regardless
 * of file size (scores + non-pass findings with ≤3 examples each). Full
 * detail is consumed in CHUNKS via the `category` parameter (one category
 * per call) rather than one giant payload; `format: "full"` exists for
 * programmatic consumers and clamps per-finding examples/locations.
 * Compute-safety: the underlying fetch is chunked at the source (the bridge
 * crawls pages in batches of 3 with event-loop yields) and cached for 5
 * minutes, so summary + drill-down calls share one crawl. Use forceRefresh
 * only after editing the file.
 */
export declare function registerDesignSystemAuditTool(server: McpServer, getDesignSystemData: (fileUrl?: string, forceRefresh?: boolean) => Promise<DesignSystemRawData>, getCurrentUrl?: () => string | null): void;
//# sourceMappingURL=server.d.ts.map