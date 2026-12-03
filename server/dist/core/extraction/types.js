/**
 * Types for the Design System Extraction feature (figma_ds_* tools).
 *
 * Extraction turns a "vibe-coded" production app — no design system, but lots
 * of de-facto styling decisions — into (a) a component inventory, (b) a DTCG
 * TokenDocument, and (c) a scaffolded design-system/ package with Storybook.
 *
 * Everything here is Local Mode only: analysis walks the user's filesystem.
 * Manifests are persisted under `<outDir>/.extraction/` because full analyses
 * exceed MCP response budgets — tools return summaries plus manifest paths,
 * and the agent reads slices of the manifest as needed.
 */
/** $extensions key carrying DsTokenProvenance on extracted tokens. */
export const DS_EXTRACTION_EXTENSION_KEY = "figma-console-mcp.extraction";
//# sourceMappingURL=types.js.map