/**
 * Storybook workshop preset for extracted design systems.
 *
 * `npm create storybook@latest` produces a stock react-vite workshop that
 * knows nothing about the source app. This module generates the glue that
 * makes ported components render faithfully — every piece below was a real
 * failure found during live extraction runs:
 *
 *  - preview.css: Tailwind entry importing the extracted tokens, the SOURCE
 *    app's @theme mapping (so production utility names resolve), its custom
 *    @utility definitions, its @layer base, and its @font-face rules. A dark
 *    @custom-variant covers BOTH `.dark` (generated tokens.css) and
 *    `[data-theme]` (rules ported verbatim from the app).
 *  - main.js patch: tailwindcss() vite plugin, `esbuild.jsx = "automatic"`
 *    (react-vite injects no React plugin into a package without a vite
 *    config — classic-runtime JSX dies with "React is not defined"), and
 *    staticDirs for self-hosted font files.
 *  - preview.jsx patch: a theme toolbar + decorator that sets BOTH the
 *    `.dark`-style class and `data-theme`, so either mode convention
 *    resolves; extracted mode names come from the analysis.
 */
import type { DsAnalysis } from "./types.js";
export interface StorybookPresetResult {
    filesWritten: string[];
    patched: string[];
    manualSteps: string[];
    warnings: string[];
}
/**
 * Generate/patch the workshop glue inside `<outDir>/.storybook`. Safe to
 * re-run. Source-app CSS is mined from the analysis's styleSources.
 */
export declare function setupStorybookPreset(analysis: DsAnalysis, outDir: string): StorybookPresetResult;
//# sourceMappingURL=storybook-preset.d.ts.map