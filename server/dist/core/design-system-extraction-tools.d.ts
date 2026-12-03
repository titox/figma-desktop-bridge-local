/**
 * Design System Extraction tools (figma_ds_*).
 *
 * Local mode only — these tools read and write the local filesystem (scan a
 * production app, generate a design-system/ package), which Cloudflare
 * Workers cannot do. The module is registered ONLY in src/local.ts (the
 * registerMultiFileTools precedent): the tools never appear in Cloud Mode's
 * tool list, so no silent no-op is possible.
 *
 * Workflow (orchestrated by the design-system-extraction skill):
 *   figma_ds_analyze → figma_ds_extract_tokens → figma_ds_scaffold →
 *   per-component: figma_ds_extract_component + agent ports it →
 *   figma_ds_status records progress. Design-led orgs then run
 *   figma_import_tokens on the extracted tokens/tokens.json.
 */
import { McpServer } from "@modelcontextprotocol/server";
export declare function registerDesignSystemExtractionTools(server: McpServer): void;
//# sourceMappingURL=design-system-extraction-tools.d.ts.map