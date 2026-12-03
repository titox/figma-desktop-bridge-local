/**
 * Design-Code Parity Checker & Documentation Generator
 * MCP tools for comparing Figma design specs with code-side data
 * and generating platform-agnostic component documentation.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import type { FigmaAPI } from "./figma-api.js";
import type { EnrichedComponent } from "./types/enriched.js";
import type { CodeSpec, ParityDiscrepancy, CodeDocInfo, CompanyDocsContentEntry } from "./types/design-code.js";
import { type SourceRevision } from "./history/git-history.js";
export { figmaRGBAToHex, normalizeColor, numericClose, } from "./diff/property-compare.js";
/** Calculate parity score from discrepancy counts */
export declare function calculateParityScore(critical: number, major: number, minor: number, info: number): number;
/** Split markdown by H2 headers for platforms that need chunking */
export declare function chunkMarkdownByHeaders(markdown: string): Array<{
    heading: string;
    content: string;
}>;
/**
 * Clean a raw Figma variant name like "Type=Image, Size=12" into "Image / 12".
 * Extracts just the values from "Key=Value" pairs, joined by " / ".
 */
/**
 * How many levels of a component's tree the doc tool fetches and walks. The REST
 * fetch counts from the requested node, so for a COMPONENT_SET one level is
 * spent on the variants themselves. Anything deeper is cut off by the API — and
 * REST returns a cut-off container as `children: []`, indistinguishable from an
 * empty frame, so the walkers report when they reach this limit.
 */
export declare const DOC_TREE_DEPTH = 8;
export declare function cleanVariantName(rawName: string): string;
/** Structured content extracted from a Figma component description */
interface ParsedDescription {
    /** The main overview/summary text */
    overview: string;
    /** "When to Use" bullet points */
    whenToUse: string[];
    /** "When NOT to Use" bullet points */
    whenNotToUse: string[];
    /** Content guidelines sections (title text, description text, etc.) */
    contentGuidelines: Array<{
        heading: string;
        items: string[];
    }>;
    /** Accessibility notes */
    accessibilityNotes: string[];
    /** Any remaining unclassified content */
    additionalNotes: string[];
}
/**
 * Parse a Figma component description into structured sections.
 * Handles markdown-formatted descriptions with headers, bullet points, etc.
 */
export declare function parseComponentDescription(description: string): ParsedDescription;
/** A single solid color found on a node, with its bound token when there is one */
interface VariantColorEntry {
    hex: string;
    nodeName: string;
    variableId?: string;
    variableName?: string;
    /** For icon artwork: layer name of the icon instance this color belongs to */
    iconLabel?: string;
    /** The layer (or an ancestor) has `visible: false` — real design intent, but not painted */
    hidden?: boolean;
    /** Boolean property that shows the hidden layer (or its hidden ancestor) */
    shownWhen?: string;
    /** Nearest nested instance the layer lives in — tells same-named layers apart */
    owner?: string;
}
/** Color data collected from a specific variant */
interface VariantColorData {
    variantName: string;
    /**
     * BACKGROUND fills only: the variant root's own fills or, when the root is
     * transparent, a full-bleed background layer (see `backgroundLayer`). Never a
     * descendant's color — an empty array means the variant has no background.
     */
    fills: VariantColorEntry[];
    /** Layer name the background came from when it isn't the variant root itself */
    backgroundLayer?: string;
    /** Fills on non-text descendants that are neither the background nor part of an icon */
    descendantFills: VariantColorEntry[];
    /** Fills and strokes found inside a detected icon instance */
    iconColors: VariantColorEntry[];
    strokes: VariantColorEntry[];
    textColors: VariantColorEntry[];
    /** Shadows, blurs and layer opacity — `hex` holds the description */
    effects: VariantColorEntry[];
    icons: Array<{
        /** Main component name when resolvable, else the cleaned layer name */
        name: string;
        type: string;
        layerName?: string;
        /** INSTANCE_SWAP property driving this instance — the icon is a default, not fixed */
        swapProperty?: string;
        /** The icon layer is hidden in this variant (typically toggled by a boolean property) */
        hidden?: boolean;
    }>;
}
/**
 * Component metadata that ships alongside a REST `getNodes` document
 * (`nodes[id].components` / `.componentSets`), keyed by node id. Lets us name
 * the main component behind an INSTANCE without a Plugin API round-trip.
 */
export interface ComponentLookup {
    components?: Record<string, {
        name?: string;
        componentSetId?: string;
    } | undefined>;
    componentSets?: Record<string, {
        name?: string;
    } | undefined>;
}
/** Typography data from a text node */
interface TextStyleData {
    nodeName: string;
    fontFamily: string;
    fontWeight: number;
    fontWeightName: string;
    fontSize: number;
    lineHeight: number;
    letterSpacing: number;
    variableBindings?: Record<string, string>;
    /** The text layer (or an ancestor) is hidden */
    hidden?: boolean;
    /** The layer mixes styles (e.g. a bolded word) — the values shown are its base style only */
    mixed?: boolean;
    /** Nearest nested instance the text lives in */
    owner?: string;
}
/**
 * id → token name. Two collections can each hold a variable with the SAME name
 * ("Primitive/2x" in both Spacing and Radius), which is ambiguous to paste into
 * code — those, and only those, are qualified with their collection. Every other
 * token keeps the plain name people already map to code.
 */
export declare function buildVariableNameMap(variables: any[], collections?: any[]): Map<string, string>;
/**
 * A code path as it may appear in published docs: repo-relative paths as given;
 * absolute local paths made relative to `root` when inside it, else reduced to
 * the file name — never the author's home directory layout.
 */
export declare function displayPath(path: string, root?: string): string;
/** The boolean component property that controls this layer's visibility, if any */
export declare function visibilityProperty(node: any): string | null;
/**
 * How to label a layer's visibility: "(hidden — shown when Is Focused = true)"
 * for a hidden layer a boolean property reveals, "(toggled by Show Icon)" for a
 * visible one it can hide, "(hidden)" otherwise. Empty for ordinary layers.
 */
export declare function visibilityNote(node: any): string;
/** The component an instance is made from — its component SET's name for a variant */
export declare function componentNameOf(instance: any, lookup?: ComponentLookup): string;
/** "Tab Item (Is Selected=True)" — an instance, qualified by its variant */
export declare function describeInstance(node: any): string;
/**
 * Human-readable name of the main component behind an instance/component id.
 * Variants resolve to "Set name (Value / Value)" since a bare "Size=16" is useless.
 */
export declare function resolveMainComponentName(componentId: string | undefined, lookup?: ComponentLookup): string | undefined;
/**
 * Collect color data from all variants in a COMPONENT_SET.
 * For single COMPONENTs, returns data for just that component.
 */
export declare function collectAllVariantData(node: any, varNameMap: Map<string, string>, lookup?: ComponentLookup): VariantColorData[];
/**
 * Collect typography data from all text nodes in a component tree.
 */
export declare function collectTypographyData(node: any, depth?: number, maxDepth?: number, ancestorHidden?: boolean, owner?: string | null): TextStyleData[];
/** One row of the typography table: a text element in one style, and where it applies */
export interface TypographyRow {
    style: TextStyleData;
    /** Empty when every variant uses this style; otherwise which variants do */
    scope: string;
}
/**
 * Typography for EVERY variant of a set. Per text element: one row when all
 * variants agree, otherwise one row per distinct style, scoped by the variant
 * property that drives it ("Is Selected=True") or, failing that, by variant name.
 */
export declare function collectTypographyAcrossVariants(setNode: any): TypographyRow[];
/**
 * Build an anatomy tree representation from a Figma node structure.
 * Returns a formatted string showing the component's nested structure.
 */
export declare function buildAnatomyTree(node: any, depth?: number, maxDepth?: number): string;
/**
 * The variable a spacing-table property is bound to, read from where Figma
 * actually stores the binding. Radius and per-side stroke weights are bound PER
 * CORNER / PER SIDE (`topLeftRadius`, `strokeBottomWeight`, …) — there is never a
 * `cornerRadius` key in `boundVariables`, even when all four corners share one
 * token — so a lookup by the row's own key reported every radius token as
 * hardcoded.
 *
 * `name` is the display text for the Figma Variable column (undefined = unbound);
 * `signature` identifies the binding for cross-variant comparison.
 */
export declare function resolvePropertyBinding(node: any, key: string, varNameMap?: Map<string, string>): {
    name?: string;
    signature: string;
};
/**
 * The border width that actually RENDERS. With per-side weights (underlines,
 * dividers, accent bars) the scalar `strokeWeight` is a leftover from before the
 * override and appears nowhere in the component — `individualStrokeWeights` wins.
 */
export declare function describeStrokeWeight(node: any): number | string;
/** Parse "Size=lg, State=hover" into ordered [property, value] pairs */
export declare function parseVariantProperties(rawName: string): Array<[string, string]>;
/**
 * Find ONE variant property that fully accounts for how a value differs across
 * variants: grouping by that property leaves a single value per group.
 *
 * The explanation must be non-vacuous — with one variant per group any values
 * at all would "fit" (single-property sets), so that doesn't count.
 * Shared by spacing, typography and anatomy so they explain variation alike.
 */
export declare function explainByVariantProperty(samples: Array<{
    props: Array<[string, string]>;
    display: string;
}>): {
    property: string;
    groups: Array<[string, string]>;
} | null;
/** One row of the cross-variant spacing table */
export interface VariantSpacingRow {
    property: string;
    /** True when every variant has the same value AND the same variable binding */
    uniform: boolean;
    /** Markdown for the "Figma Variable" cell */
    variableCell: string;
    /** Markdown for the "Value" cell */
    valueCell: string;
}
export interface VariantSpacingComparison {
    variantCount: number;
    rows: VariantSpacingRow[];
    /** Human-readable findings worth a maintainer's attention (binding asymmetry) */
    inconsistencies: string[];
}
/**
 * Compare spacing across EVERY variant of a COMPONENT_SET instead of reporting
 * the first child as if it spoke for the whole set.
 *
 *   - all variants agree            → one plain row, same as a single component
 *   - they differ along one variant
 *     property (e.g. Size)          → "varies by Size: sm 4px · md 8px"
 *   - they differ with no pattern   → "varies: 0px ×8, 55px (Primary / Default)"
 *
 * Separately flags any property bound to a variable on some variants and left
 * hardcoded on others with NO variant property accounting for the split — a
 * reliable fingerprint of an accidental edit.
 *
 * The REST API omits zero-valued spacing fields, so a property missing on one
 * variant but present on another is compared as 0, not skipped.
 */
export declare function collectSpacingAcrossVariants(setNode: any, varNameMap?: Map<string, string>): VariantSpacingComparison;
/**
 * Resolve the node to use for visual/spacing/typography comparisons.
 * COMPONENT_SET frames have container-level styling (Figma's purple dashed stroke,
 * default cornerRadius: 5, organizational padding) that are NOT actual design specs.
 * The real design properties live on the child COMPONENT variants.
 * Returns the default variant (first child) for COMPONENT_SET, or the node itself otherwise.
 */
export declare function resolveVisualNode(node: any): any;
/** Detect if a node name is a Figma variant pattern like "Variant=Default, State=Hover, Size=lg" */
export declare function isVariantName(name: string): boolean;
/** Sanitize a component name for use as a file path */
export declare function sanitizeComponentName(name: string): string;
export declare function compareSpacing(node: any, codeSpec: CodeSpec, discrepancies: ParityDiscrepancy[]): void;
export declare function generateFrontmatter(componentName: string, description: string, node: any, componentMeta: any, fileUrl: string, codeInfo?: CodeDocInfo, canonicalSource?: "figma" | "code" | "reconciled", level?: string | null, 
/**
 * Newest Figma version that touched this component, when design history was
 * pulled. Emitted as its own `figmaVersion` field rather than folded into
 * `version` — that one is the code-side semver and means something different.
 */
latestDesignVersion?: {
    version_id: string;
    label: string | null;
    created_at: string;
} | null, 
/** The commit the code-side information was read at (local mode, git repos only) */
sourceRevision?: SourceRevision | null, 
/** Directory absolute code paths are shown relative to */
sourceRoot?: string): string;
export declare function generateOverviewSection(componentName: string, description: string, fileUrl: string, parsedDesc: ParsedDescription, codeInfo?: CodeDocInfo, 
/** Stable web URL for a code path (pinned to a commit), when one can be resolved */
sourceUrl?: (path: string) => string | null, 
/** Directory absolute paths are shown relative to */
sourceRoot?: string): string;
export declare function generateStatesAndVariantsSection(node: any, variantData?: VariantColorData[], lookup?: ComponentLookup): string;
export declare function generateVisualSpecsSection(node: any, enrichedData: EnrichedComponent | null, variantData?: VariantColorData[], varNameMap?: Map<string, string>, 
/** The full COMPONENT_SET when `node` is its default variant — enables cross-variant spacing comparison */
setNode?: any): string;
/**
 * Count containers sitting exactly at the fetch-depth limit with no children.
 * REST cuts a tree off by returning `children: []`, which looks identical to an
 * empty frame — so at that level an empty container MAY be hiding real content.
 * `fetchedRoot` is the node the REST call requested (levels count from it).
 */
export declare function countPossiblyTruncated(fetchedRoot: any, fetchDepth?: number): number;
export declare function generateAnatomySection(node: any, fetchDepth?: number): string;
export declare function generateTypographySection(node: any): string;
export declare function generateParitySection(node: any, codeInfo: CodeDocInfo): string;
/** Convert generated markdown into a CompanyDocsMCP-compatible content entry */
export declare function toCompanyDocsEntry(markdown: string, componentName: string, figmaUrl: string, systemName?: string): CompanyDocsContentEntry;
export declare function registerDesignCodeTools(server: McpServer, getFigmaAPI: () => Promise<FigmaAPI>, getCurrentUrl: () => string | null, variablesCache?: Map<string, {
    data: any;
    timestamp: number;
}>, options?: {
    isRemoteMode?: boolean;
}, getDesktopConnector?: () => Promise<any>): void;
//# sourceMappingURL=design-code-tools.d.ts.map