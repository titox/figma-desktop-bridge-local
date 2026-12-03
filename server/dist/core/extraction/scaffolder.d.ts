/**
 * Scaffolds the design-system/ package: package skeleton, token files (via the
 * shared formatter engine), a token-showcase docs page, and CSF3 story
 * scaffolds. Storybook itself is installed by the agent running
 * `npm create storybook@latest` inside the package — its CLI detects the
 * renderer/builder and always produces current-version config, so we never
 * bake version-pinned Storybook templates that rot.
 */
import type { TokenDocument } from "../tokens/types.js";
import type { OutputTarget } from "../tokens/config.js";
import type { DsAnalysis, DsComponentEntry, DsFramework, DsIconEntry, DsTypographyRule } from "./types.js";
export interface ScaffoldOptions {
    outDir: string;
    packageName: string;
    framework: DsFramework;
    /** Token output formats beyond canonical DTCG. */
    formats: Array<OutputTarget["format"]>;
    dtcgDialect?: "legacy" | "2025";
    /** Overwrite files that already exist (default: false — additive only). */
    force?: boolean;
}
export interface ScaffoldResult {
    filesWritten: string[];
    filesSkipped: string[];
    warnings: string[];
    nextSteps: string[];
}
export declare function scaffoldDesignSystem(analysis: DsAnalysis, document: TokenDocument, opts: ScaffoldOptions): ScaffoldResult;
/**
 * Static MDX docs page: values are baked in (no runtime JSON import to
 * configure) and the file is regenerated whenever tokens are re-extracted.
 * Every token type renders VISUALLY — resolved swatches for colors (aliases
 * follow their chain), proportional bars for dimensions/durations, live
 * radius/shadow tiles, easing curves — never a bare name/value table.
 */
export declare function generateTokenShowcaseMdx(document: TokenDocument): string;
export declare function generateTypographyShowcaseMdx(document: TokenDocument, rules: DsTypographyRule[]): string;
export declare function generateIconShowcaseMdx(entries: Array<{
    icon: DsIconEntry;
    root: string;
}>): string;
/** Best-effort CSF3 story scaffold from an inventory entry. */
export declare function generateStoryScaffold(component: DsComponentEntry): string;
//# sourceMappingURL=scaffolder.d.ts.map