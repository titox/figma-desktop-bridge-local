/**
 * Token extraction: mine a codebase's de-facto styling decisions into the
 * canonical TokenDocument (src/core/tokens/types.ts), which the existing
 * formatter engine turns into DTCG / CSS vars / Tailwind / SCSS / TS outputs
 * and figma_import_tokens turns into Figma variables.
 *
 * Two confidence tiers:
 *  1. "declared" — explicit styling intent: :root / @theme custom properties,
 *     SCSS variables, tailwind.config theme values, shadcn HSL triples.
 *     These keep their names and always become tokens.
 *  2. "inferred" — raw values (hex colors, px sizes) that recur across the
 *     app. Promoted to tokens only above a frequency threshold; everything
 *     else lands in the report's belowThreshold list for human review.
 *
 * Naming stays structural here (--color-blue-500 → color/blue/500). Semantic
 * naming (color/primary etc.) is the skill's job — a judgment call made with
 * the user, layered on top as aliases.
 */
import type { TokenDocument, TokenType } from "../tokens/types.js";
import { type DsTokenProvenance } from "./types.js";
import type { WalkedFile } from "./walker.js";
export declare function hslToHex(h: number, s: number, l: number): string;
/**
 * Normalize a CSS color literal to canonical lowercase hex. Returns null when
 * the value isn't a recognizable color. oklch()/color() are passed through
 * verbatim (still typed as color) since quantizing them would lose intent.
 */
export declare function normalizeColor(raw: string): string | null;
export declare function isShadcnHslTriple(value: string): boolean;
export declare function inferTokenType(name: string, value: string): {
    type: TokenType;
    literal: string | number;
} | null;
export interface MinedVar {
    /** Custom-property or variable name without leading -- or $. */
    name: string;
    value: string;
    /**
     * Which theme mode the declaration belongs to. "light" is the base mode
     * (:root, @theme, un-themed blocks); any other string is a named mode
     * ("dark", "high-contrast", a brand name, ...) taken from the selector.
     */
    mode: string;
    source: string;
    origin: DsTokenProvenance["note"];
    /** True for de-facto (usage-mined) values — provenance reads "inferred". */
    inferred?: boolean;
    /** Occurrence count for usage-mined values. */
    frequency?: number;
}
/**
 * Map a theme-block selector/header to a mode name. Covers the conventions
 * production apps actually use, across frameworks:
 *   :root, @theme                                → light (base)
 *   [data-theme='X'] / [data-mode='X'] /
 *   [data-color-scheme='X']                      → X   (Astro, next-themes, custom)
 *   .dark, .dark-mode, :root.dark, html.dark     → dark (Tailwind, Nuxt color-mode)
 *   .light, .light-mode                          → light
 *   .theme-X                                     → X
 *   @media (prefers-color-scheme: X)             → X
 */
export declare function classifyThemeHeader(header: string): string;
/**
 * Mine custom properties from CSS/SCSS. Recognizes light blocks (:root,
 * @theme) and dark blocks (.dark, [data-theme="dark"], prefers-color-scheme:
 * dark) so themed values become multi-mode tokens.
 */
export declare function mineCssCustomProps(text: string, relPath: string): MinedVar[];
/** Mine top-level SCSS variables: `$name: value;` (skips maps and mixins). */
export declare function mineScssVars(text: string, relPath: string): MinedVar[];
/**
 * Mine tailwind.config theme values WITHOUT executing user code. The theme
 * (or theme.extend) object literal is sliced out brace-balanced and evaluated
 * only if it is plugin/require/import-free; otherwise we fall back to mining
 * quoted color literals from the slice.
 */
export declare function mineTailwindConfig(text: string, relPath: string): MinedVar[];
/** `<style>` block contents of an .astro / .vue / .svelte single-file component. */
export declare function extractStyleBlocks(text: string): string[];
export interface MinedTypographyRule {
    selector: string;
    properties: Record<string, string>;
    source: string;
}
/**
 * Mine typographic rules (heading hierarchy, display/lead/prose classes) from
 * CSS text. Only rules whose selector reads typographic AND that declare at
 * least one font-related property are kept.
 */
export declare function mineTypographyStyles(text: string, relPath: string): MinedTypographyRule[];
export interface RawFrequencyEntry {
    value: string;
    type: TokenType;
    frequency: number;
    sources: string[];
}
/**
 * Frequency scan for raw values: hex/rgb/hsl colors anywhere, px dimensions
 * in CSS declarations. Near-duplicates cluster via normalizeColor.
 */
export declare function scanRawValues(text: string, relPath: string, isStyleFile: boolean, acc: Map<string, RawFrequencyEntry>): void;
/** Parse a Tailwind v4 theme.css (or any @theme css) into var-name → value. */
export declare function parseTailwindTheme(css: string): Map<string, string>;
/** Tally design-encoding utilities from class/className attributes. */
export declare function scanUtilityClasses(text: string, acc: Map<string, number>): void;
/**
 * Translate one counted utility class into a mined token, valued from the
 * app's OWN tailwind theme (node_modules/tailwindcss/theme.css — version-
 * exact, never a shipped palette). Returns null for non-design utilities.
 */
export declare function utilityToMinedVar(cls: string, count: number, theme: Map<string, string>): Omit<MinedVar, "source"> | null;
/**
 * Split a mined variable name into a token path. Handles the common
 * separators: `color-blue-500`, `colorBlue500` stays whole-word, `spacing.4`.
 */
export declare function nameToPath(name: string): string[];
export interface ExtractTokensOptions {
    /** Raw values must appear at least this often to be promoted. */
    minFrequency?: number;
    /** Cap promoted inferred tokens per type. */
    maxInferredPerType?: number;
    /**
     * App roots — enables Tailwind utility-class frequency mining, valued from
     * each root's own node_modules/tailwindcss/theme.css. Without it, apps
     * styled purely with stock utilities (bg-zinc-900 everywhere, no custom
     * properties) yield almost no tokens.
     */
    targetRoots?: string[];
}
export interface ExtractTokensResult {
    document: TokenDocument;
    warnings: string[];
    belowThreshold: Array<{
        value: string;
        type: string;
        frequency: number;
    }>;
    counts: Record<string, number>;
}
export declare function extractTokens(files: WalkedFile[], opts?: ExtractTokensOptions): ExtractTokensResult;
//# sourceMappingURL=token-extractor.d.ts.map