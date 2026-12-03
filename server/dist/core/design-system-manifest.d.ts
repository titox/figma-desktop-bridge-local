/**
 * Design System Manifest Types
 *
 * A structured representation of a Figma design system that enables
 * high-fidelity AI-assisted design generation.
 */
export interface ColorToken {
    name: string;
    value: string;
    variableId?: string;
    description?: string;
    scopes?: string[];
}
export interface SpacingToken {
    name: string;
    value: number;
    variableId?: string;
    description?: string;
}
export interface TypographyToken {
    name: string;
    fontFamily: string;
    fontSize: number;
    fontWeight: number;
    lineHeight: number | {
        value: number;
        unit: 'PIXELS' | 'PERCENT' | 'AUTO';
    };
    letterSpacing?: number;
    textCase?: 'ORIGINAL' | 'UPPER' | 'LOWER' | 'TITLE';
    textDecoration?: 'NONE' | 'UNDERLINE' | 'STRIKETHROUGH';
    styleId?: string;
    description?: string;
}
export interface EffectToken {
    name: string;
    type: 'DROP_SHADOW' | 'INNER_SHADOW' | 'LAYER_BLUR' | 'BACKGROUND_BLUR';
    effects: Array<{
        type: string;
        color?: {
            r: number;
            g: number;
            b: number;
            a: number;
        };
        offset?: {
            x: number;
            y: number;
        };
        radius?: number;
        spread?: number;
        visible?: boolean;
    }>;
    styleId?: string;
    description?: string;
}
export interface TokenCollection {
    id: string;
    name: string;
    modes: Array<{
        modeId: string;
        name: string;
    }>;
    defaultModeId: string;
}
export interface ComponentVariant {
    name: string;
    values: string[];
    defaultValue?: string;
}
export interface ComponentProperty {
    name: string;
    type: 'TEXT' | 'BOOLEAN' | 'INSTANCE_SWAP' | 'VARIANT' | 'SLOT';
    defaultValue?: string | boolean;
    options?: string[];
}
export interface ComponentSpec {
    key: string;
    nodeId: string;
    name: string;
    description?: string;
    variants?: ComponentVariant[];
    properties?: ComponentProperty[];
    defaultSize?: {
        width: number;
        height: number;
    };
    boundVariables?: Record<string, string>;
    usage?: string;
    category?: string;
}
export interface ComponentSet {
    key: string;
    nodeId: string;
    name: string;
    description?: string;
    variants: ComponentSpec[];
    variantAxes: ComponentVariant[];
}
export interface LayoutPattern {
    name: string;
    description: string;
    properties: {
        padding?: string | number;
        gap?: string | number;
        borderRadius?: number;
        background?: string;
        shadow?: string;
        layoutMode?: 'HORIZONTAL' | 'VERTICAL' | 'NONE';
        primaryAxisAlign?: 'MIN' | 'CENTER' | 'MAX' | 'SPACE_BETWEEN';
        counterAxisAlign?: 'MIN' | 'CENTER' | 'MAX' | 'BASELINE';
    };
    usage?: string;
}
export interface DesignRule {
    category: 'spacing' | 'color' | 'typography' | 'component' | 'layout';
    rule: string;
    priority: 'required' | 'recommended' | 'optional';
    examples?: string[];
}
export interface DesignSystemManifest {
    version: string;
    generatedAt: number;
    fileKey: string;
    fileName?: string;
    fileUrl?: string;
    collections: TokenCollection[];
    tokens: {
        colors: Record<string, ColorToken>;
        spacing: Record<string, SpacingToken>;
        typography: Record<string, TypographyToken>;
        effects: Record<string, EffectToken>;
        other: Record<string, {
            name: string;
            type: string;
            value: any;
            variableId?: string;
        }>;
    };
    components: Record<string, ComponentSpec>;
    componentSets: Record<string, ComponentSet>;
    patterns: Record<string, LayoutPattern>;
    rules: DesignRule[];
    summary: {
        totalTokens: number;
        totalComponents: number;
        totalComponentSets: number;
        colorPalette: string[];
        spacingScale: number[];
        typographyScale: string[];
        componentCategories: string[];
    };
}
export interface ManifestGenerationOptions {
    includeTokens?: boolean;
    includeComponents?: boolean;
    includeStyles?: boolean;
    includePatterns?: boolean;
    componentCategories?: string[];
    tokenCollections?: string[];
    inferPatterns?: boolean;
    verbose?: boolean;
}
export interface ManifestCacheEntry {
    manifest: DesignSystemManifest;
    timestamp: number;
    fileKey: string;
    rawComponents?: {
        components: any[];
        componentSets: any[];
    };
}
/**
 * Cache for design system manifests with TTL-based invalidation.
 * Singleton pattern to share cache across tool calls.
 */
export declare class DesignSystemManifestCache {
    private static instance;
    private cache;
    private readonly TTL_MS;
    private constructor();
    static getInstance(): DesignSystemManifestCache;
    get(fileKey: string): ManifestCacheEntry | null;
    set(fileKey: string, manifest: DesignSystemManifest, rawComponents?: {
        components: any[];
        componentSets: any[];
    }): void;
    invalidate(fileKey: string): void;
    invalidateAll(): void;
    isValid(entry: ManifestCacheEntry): boolean;
    getStats(): {
        fileKey: string;
        age: number;
        componentCount: number;
        tokenCount: number;
    }[];
}
export interface ComponentSearchResult {
    name: string;
    key: string;
    nodeId: string;
    type: 'component' | 'componentSet';
    description?: string;
    descriptionTruncated?: boolean;
    category?: string;
    variantCount?: number;
    defaultSize?: {
        width: number;
        height: number;
    };
}
/**
 * Decide whether a component search can be answered from this manifest.
 *
 * When the components fetch failed (`loadWarning` set) and the manifest holds
 * no components at all, there is nothing to search — and an empty result list
 * would read as "no such component exists". Returns the error message to
 * surface in that case, or null when the search can proceed (including a
 * genuinely empty file, which loads WITHOUT a warning).
 */
/**
 * Unwrap a connector.getVariables() response. That call runs through
 * EXECUTE_CODE, whose reply nests the script's return value under `result`
 * ({ success, result: { variables, variableCollections } }). Reading `.data`
 * instead (as the design-system cache did) silently yields zero tokens.
 */
export declare function unwrapBridgeVariables(raw: any): {
    variables: any[];
    variableCollections: any[];
} | null;
export declare function componentSearchLoadFailure(manifest: DesignSystemManifest, loadWarning: string | undefined): string | null;
/**
 * Search components by name, category, or description
 */
export declare function searchComponents(manifest: DesignSystemManifest, query: string, options?: {
    category?: string;
    limit?: number;
    offset?: number;
    includePrivate?: boolean;
}): {
    results: ComponentSearchResult[];
    total: number;
    hasMore: boolean;
};
/** Private ("." / "_" prefixed segment) or archived / deprecated by name. */
export declare function isPrivateOrRetiredName(name: string): boolean;
/** First sentence of a description, at most 120 characters. */
export declare function descriptionTeaser(desc: string | undefined): string | undefined;
/** Search hit without fields the name already says (category) or that are noise. */
export declare function compactSearchResult<T extends {
    description?: string;
    category?: string;
    descriptionTruncated?: boolean;
}>(r: T): T;
/**
 * Get unique categories from manifest
 */
export declare function getCategories(manifest: DesignSystemManifest): {
    name: string;
    componentCount: number;
    componentSetCount: number;
}[];
/**
 * Get token categories and counts for summary
 */
export declare function getTokenSummary(manifest: DesignSystemManifest): {
    colors: {
        count: number;
        groups: string[];
    };
    spacing: {
        count: number;
        scale: number[];
    };
    typography: {
        count: number;
        groups: string[];
    };
    effects: {
        count: number;
    };
    collections: string[];
};
/**
 * Convert RGB color object to hex string
 */
export declare function rgbToHex(color: {
    r: number;
    g: number;
    b: number;
}): string;
/**
 * Build a resolver from a raw Figma color value to the hex Figma renders in
 * each collection's default mode. Follows aliases and composed colors
 * ({ color, opacity } — opacity a percent, applied only to an opaque color).
 * Plain figmaColorToHex can't follow aliases, so an aliased color came out as
 * #000000.
 */
export declare function makeFigmaColorResolver(variables: Array<{
    id: string;
    variableCollectionId?: string;
    valuesByMode?: Record<string, any>;
}>, collections: Array<{
    id: string;
    defaultModeId?: string;
}>): (value: any) => string;
/**
 * Parse a Figma color value to hex
 */
export declare function figmaColorToHex(value: any): string;
/**
 * Generate a human-readable summary of the manifest
 */
export declare function generateManifestSummary(manifest: DesignSystemManifest): string;
/**
 * Create an empty manifest template
 */
export declare function createEmptyManifest(fileKey: string): DesignSystemManifest;
//# sourceMappingURL=design-system-manifest.d.ts.map