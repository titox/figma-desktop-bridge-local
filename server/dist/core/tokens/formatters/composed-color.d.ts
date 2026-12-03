/**
 * Rendering helpers for Figma composed colors (a color + an opacity percent,
 * at least one of them an alias — see ComposedColor in ../types.ts).
 *
 * Formats with a native way to express "this color at N%" keep the link to
 * the primitive. They fall back to the resolved literal when the expression
 * would not match what Figma renders:
 *   - the color part is semi-transparent (Figma then ignores the opacity),
 *   - a part points outside the file (library variable),
 *   - a reference can't be named in the output.
 */
import type { ComposedColor, Token, TokenValue } from "../types.js";
export type ComposedOpacity = {
    percent: number;
} | {
    ref: string;
};
export interface ComposedRenderer {
    /** Output name for a reference to another token, or null if unnameable. */
    ref: (reference: string) => string | null;
    /** How a hex color literal is written in this format. */
    colorLiteral: (hex: string) => string;
    /** Build the expression from a rendered color and opacity. */
    build: (color: string, opacity: ComposedOpacity) => string;
}
export type ComposedResult = {
    kind: "expression";
    text: string;
} | {
    kind: "fallback";
    reason: string;
};
export declare function renderComposed(composed: ComposedColor, r: ComposedRenderer): ComposedResult;
/** Trim float noise: 50 → "50", 33.33333 → "33.333". */
export declare function num(n: number): string;
/** The literal to emit when a composed color falls back (resolved color). */
export declare function composedFallbackNote(path: string[], formatName: string, reason: string, value: TokenValue): string;
/**
 * True when a reference points at a token in THIS export. A composed color
 * whose primitive isn't exported (e.g. collectionIds scoped to the semantic
 * set) must fall back to its resolved color, not reference a variable that
 * is never declared.
 */
export declare function referenceInExport(reference: string, tokenIndex: Map<string, Token>): boolean;
//# sourceMappingURL=composed-color.d.ts.map