/**
 * Alias reference resolution and validation.
 *
 * DTCG alias references look like `{color.primary}` or `{tier-1.color.blue.500}`.
 * They can chain (an alias can reference another alias), but cycles are an
 * error.
 *
 * This module:
 *   - Resolves an alias to its eventual literal value (for formatters that
 *     can't natively express references — CSS, SCSS, Tailwind).
 *   - Validates that every alias points to an existing token.
 *   - Detects cycles.
 */
import type { Token, TokenDocument, TokenValue } from "./types.js";
/**
 * Slugify a set/collection name into the key used for the top-level set
 * group in DTCG output AND the set-qualifier prefix in alias references
 * (`{<set-slug>.<path.to.token>}`). Must stay in sync with the DTCG
 * formatter's group keys so emitted references resolve inside the file.
 */
export declare function slugifySetName(name: string): string;
/**
 * Build a lookup map for alias resolution. Every token is indexed under its
 * set-qualified key (`<set-slug>.<dot.path>` — the same shape the converter
 * emits in references), and additionally under its bare dot-path
 * (`color.primary`) when that bare path is unambiguous across sets.
 *
 * When two collections both contain the same bare path (e.g. two collections
 * each defining `color/primary`), the bare key is NOT indexed — resolving a
 * bare reference to "whichever set was indexed last" is exactly the
 * cross-collection misresolution bug this guards against. Callers that pass
 * a `warnings` array get one warning per ambiguous bare path.
 */
export declare function buildTokenIndex(doc: TokenDocument, warnings?: string[]): Map<string, Token>;
/**
 * A token plus its owning set. The set name is what the import apply phase
 * needs to build `<set-name>::<dot.path>` diff keys from a resolved alias
 * target (variable creation and alias-target updates).
 */
export interface TokenLookupEntry {
    setName: string;
    token: Token;
}
/**
 * Set-aware variant of buildTokenIndex — identical key scheme and ambiguity
 * rules (set-qualified keys always; bare-path fallback only when unambiguous
 * across sets), but each entry carries the owning set's name alongside the
 * token. buildTokenIndex delegates to this so the two can never drift.
 */
export declare function buildTokenLookup(doc: TokenDocument, warnings?: string[]): Map<string, TokenLookupEntry>;
/**
 * Resolve a reference to the path segments of its TARGET token — for
 * formatters that name-ify aliases (CSS `var(--...)`, SCSS `$...`,
 * Tokens Studio / SD v3 `{...}` refs). Set-qualified references
 * (`{set-slug.path.to.token}`) resolve to the target token's own path
 * (WITHOUT the set qualifier), matching how those formatters name the
 * target's declaration. Falls back to the raw reference path when the
 * target isn't in the index (e.g. hand-written bare refs to tokens that
 * weren't exported).
 */
export declare function referenceTargetPath(reference: string, index: Map<string, Token>): string[];
/**
 * Resolve a single alias reference. Returns the eventual literal value, or
 * throws if the reference is unresolvable or cyclic.
 */
export declare function resolveReference(reference: string, mode: string, index: Map<string, Token>, seen?: Set<string>): TokenValue;
/**
 * Resolve an alias chain to its final literal value, walking through
 * intermediate alias hops. Returns the final TokenValue (with `literal` set
 * if resolution succeeded) or `null` if the chain ends at a cross-library
 * reference / unresolvable target / cycle.
 *
 * Used by formatters that can't natively express alias references in their
 * output (Tailwind v3, TypeScript modules, plain JSON) — those need literal
 * values at export time.
 *
 * Safer counterpart of `resolveReference` because it swallows errors
 * (unresolvable / cycle) into `null` rather than throwing; formatters can
 * then emit a comment or skip the token instead of failing the whole export.
 */
export declare function resolveAliasChain(value: TokenValue, mode: string, index: Map<string, Token>): TokenValue | null;
/**
 * Validate every alias in the document. Returns a list of error messages —
 * empty array means all aliases resolve cleanly.
 */
export declare function validateAliases(doc: TokenDocument): string[];
/**
 * Format an alias reference for DTCG output. DTCG uses `{path.to.token}`
 * syntax with curly braces.
 */
export declare function formatDtcgReference(referencePath: string[]): string;
/**
 * Parse a DTCG alias string back into a path array. Returns null if the
 * string isn't an alias reference.
 */
export declare function parseDtcgReference(s: string): string[] | null;
//# sourceMappingURL=alias-resolver.d.ts.map