/**
 * DTCG dialect helpers — legacy vs 2025.10 value encodings.
 *
 * The token pipeline historically speaks the "legacy" DTCG dialect: colors
 * as hex strings ("#4085F2"), FLOAT dimensions as bare numbers. The DTCG
 * 2025.10 spec (https://tr.designtokens.org/format/) switched to object
 * forms:
 *
 *   color     = { colorSpace: "srgb", components: [r, g, b], alpha?, hex? }
 *   dimension = { value: number, unit: "px" | "rem" }
 *   duration  = { value: number, unit: "ms" | "s" }   (we already emit this)
 *
 * Export stays legacy by default (downstream consumers depend on it) and
 * opts into 2025 via the `dtcgDialect` option. Import accepts BOTH dialects
 * unconditionally. This module centralizes:
 *
 *   - 2025 encoding helpers used by the dtcg/json formatters at render time
 *   - dialect-agnostic canonicalization used by the import diff so a 2025
 *     color object compares equal to the same color's legacy hex string
 *     (both are quantized to 1/255 per channel, tolerating the 8-bit
 *     precision loss inherent to hex)
 *   - stripping of the transient `rawColor` field the converter carries on
 *     COLOR TokenValues (full-precision floats for 2025 components) so it
 *     never leaks into serialized output
 */
/** Export dialect selector. `legacy` is the default everywhere. */
export type DtcgDialect = "legacy" | "2025";
/** Raw Figma color floats, 0–1 range. */
export interface RawRgba {
    r: number;
    g: number;
    b: number;
    a: number;
}
export declare function clamp01(n: number): number;
/**
 * Canonicalize any color-like literal to a lowercase 8-digit hex string
 * (`#rrggbbaa`), or return null when the literal isn't recognizably a color.
 *
 * Accepts:
 *   - hex strings: #rgb, #rrggbb, #rrggbbaa
 *   - 2025.10 color objects with srgb (or unspecified) colorSpace +
 *     3 numeric components (+ optional alpha)
 *   - color objects with a hex fallback field (any colorSpace) + optional alpha
 *
 * Both the components form and the hex form quantize to 1 / 255 per channel,
 * so a full-precision components array compares equal to the hex string the
 * legacy pipeline derived from the same Figma floats.
 */
export declare function colorLiteralToCanonicalHex(literal: unknown): string | null;
/**
 * Parse a hex color string to raw rgba floats (0–1). Returns null on
 * anything that isn't a valid 3/6/8-digit hex string.
 */
export declare function hexToRawRgba(hex: string): RawRgba | null;
/**
 * Encode a color TokenValue in the DTCG 2025.10 object form.
 *
 * Prefers the converter's transient `rawColor` floats (full precision — NOT
 * round-tripped through 8-bit hex); falls back to parsing a hex-string
 * literal. Literals already in object form pass through verbatim. Returns
 * null when the value can't be encoded (caller keeps the legacy rendering).
 *
 * `alpha` is emitted only when < 1; `hex` is always included as the interop
 * courtesy field (#RRGGBB, alpha carried separately).
 */
export declare function colorValueTo2025(value: {
    literal?: unknown;
    rawColor?: RawRgba;
}): Record<string, unknown> | null;
/**
 * Encode a dimension literal in the DTCG 2025.10 object form. The converter
 * emits Figma FLOAT dimensions as bare unitless numbers conventionally
 * interpreted as px (the same convention the css/json formatters use), so
 * only bare finite numbers are converted; everything else (unit strings,
 * pre-encoded objects) keeps its current rendering.
 */
export declare function dimensionLiteralTo2025(literal: unknown): {
    value: number;
    unit: "px";
} | null;
/**
 * Normalize a TokenValue to a dialect-agnostic comparable form for diffing:
 *
 *   - the transient `rawColor` field is dropped (Figma-side values carry it;
 *     parsed code-side values never do)
 *   - color-like literals (hex strings OR 2025 color objects) normalize to a
 *     lowercase 8-digit hex string, quantized to 1/255 per channel
 *   - `{ value, unit }` objects with px/ms normalize to the bare number
 *     ("s" converts to ms first), so `{value: 16, unit: "px"}` equals 16 and
 *     `{value: 0.3, unit: "s"}` equals `{value: 300, unit: "ms"}`
 *   - "16px"-style strings normalize to the bare number
 *
 * Conservative by design: anything not confidently recognized is returned
 * unchanged (minus rawColor), falling back to the existing deep comparison.
 */
export declare function canonicalizeTokenValueForComparison(v: unknown): unknown;
/**
 * Return a copy of a mode-keyed TokenValue map with the transient `rawColor`
 * field removed from every entry. Used wherever values get serialized
 * (lastSyncedValue snapshots, diff-plan samples) so the transient field never
 * appears in output — keeping legacy output byte-identical.
 */
export declare function stripRawColorFromValues<V extends {
    rawColor?: unknown;
}>(values: Record<string, V>): Record<string, Omit<V, "rawColor">>;
//# sourceMappingURL=dialect.d.ts.map