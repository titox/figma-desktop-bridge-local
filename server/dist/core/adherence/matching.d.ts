/**
 * Deterministic need → component matching for design-system adherence.
 *
 * Given a plain-language list of the UI a request needs ("primary button",
 * "date picker", "user avatar") and the design system's component catalog,
 * classify each need as:
 *   matched  — a component clearly covers it; build with that component
 *   possible — something might cover it; a PERSON decides (no agent guessing)
 *   gap      — nothing in the system covers it; report it, don't invent it
 *
 * No model judgment is involved: matching is token overlap over component
 * names, descriptions and variant values, with a small UI synonym table. The
 * thresholds are conservative on purpose — a false "gap" costs a question,
 * a false "matched" lets an agent improvise with the wrong component.
 */
export interface CatalogEntry {
    name: string;
    key: string;
    nodeId?: string;
    type: "COMPONENT" | "COMPONENT_SET";
    description?: string;
    /** Variant axes, e.g. [{ name: "Size", values: ["sm","md"] }] */
    variantAxes?: Array<{
        name: string;
        values: string[];
    }>;
    /** For component sets: the variant to instantiate by default (instantiate variant keys, not set keys). */
    defaultVariant?: {
        name: string;
        key: string;
        nodeId?: string;
    };
    /** Non-variant component properties (BOOLEAN / TEXT / INSTANCE_SWAP / SLOT), when known. */
    properties?: Array<{
        name: string;
        type: string;
    }>;
    /** "local" (this file) or the library file key it came from */
    source: string;
    /** Small, square and vector-only: an icon, wherever it lives in the file. */
    iconLike?: boolean;
}
export type NeedStatus = "matched" | "possible" | "gap";
/**
 * The variant a person would reach for first: the one whose values say
 * "Default" most often (State=Default, Shape=Default …); ties keep source order.
 */
export declare function pickDefaultVariant<T extends {
    name: string;
}>(variants: T[]): T | undefined;
export interface Candidate {
    name: string;
    key: string;
    nodeId?: string;
    type: CatalogEntry["type"];
    source: string;
    score: number;
    /** Why it matched: the need words found in the component */
    matchedOn: string[];
    variantAxes?: CatalogEntry["variantAxes"];
    defaultVariant?: CatalogEntry["defaultVariant"];
}
export interface NeedResolution {
    need: string;
    status: NeedStatus;
    component?: Candidate;
    candidates: Candidate[];
}
export declare const MATCH_THRESHOLD = 0.75;
export declare const POSSIBLE_THRESHOLD = 0.34;
/** Lowercase, join known compounds, split camelCase / separators, canonicalize. */
export declare function tokenize(text: string): string[];
/** Tokens with both their literal (singularised) form and their synonym-group canon. */
export declare function tokenizeDetailed(text: string): Array<{
    raw: string;
    canon: string;
}>;
/**
 * Score in [0, 1]. Dominated by the need's words appearing in the component's
 * own name; folder path, variant values and description add supporting weight.
 */
export declare function scoreMatch(needTokens: string[] | string, entry: CatalogEntry): {
    score: number;
    matchedOn: string[];
    depth: number;
};
/**
 * Components a team has retired or hidden: an "archive"/"deprecated" folder or
 * name, or Figma's private-component prefixes ("_" / "."). Never offered.
 */
export declare function isRetired(entry: CatalogEntry): boolean;
export declare function resolveNeeds(needs: string[], catalog: CatalogEntry[], opts?: {
    maxCandidates?: number;
}): NeedResolution[];
export interface LibraryPair {
    figma: {
        name: string;
        key: string;
        nodeId?: string;
        source: string;
    };
    code: string;
    /** exact = same name; normalized = same words; concept = same UI concept via synonyms */
    matchedBy: "exact" | "normalized" | "concept";
}
/**
 * Pair a Figma library's components with a code library's components by name.
 * Exact name first, then the same words ignoring case/punctuation/path, then
 * the same UI concept (synonym table) — and only when that concept maps to
 * exactly one component on each side, so nothing gets force-paired.
 */
export declare function pairLibraries(figma: CatalogEntry[], code: string[]): {
    pairs: LibraryPair[];
    figmaOnly: {
        name: string;
        key: string;
        nodeId: string | undefined;
        source: string;
    }[];
    codeOnly: string[];
    retiredInFigma: string[];
};
//# sourceMappingURL=matching.d.ts.map