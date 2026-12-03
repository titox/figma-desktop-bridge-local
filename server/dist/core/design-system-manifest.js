/**
 * Design System Manifest Types
 *
 * A structured representation of a Figma design system that enables
 * high-fidelity AI-assisted design generation.
 */
/**
 * Cache for design system manifests with TTL-based invalidation.
 * Singleton pattern to share cache across tool calls.
 */
export class DesignSystemManifestCache {
    constructor() {
        this.cache = new Map();
        this.TTL_MS = 5 * 60 * 1000; // 5 minutes
    }
    static getInstance() {
        if (!DesignSystemManifestCache.instance) {
            DesignSystemManifestCache.instance = new DesignSystemManifestCache();
        }
        return DesignSystemManifestCache.instance;
    }
    get(fileKey) {
        const entry = this.cache.get(fileKey);
        if (!entry)
            return null;
        if (!this.isValid(entry)) {
            this.cache.delete(fileKey);
            return null;
        }
        return entry;
    }
    set(fileKey, manifest, rawComponents) {
        this.cache.set(fileKey, {
            manifest,
            timestamp: Date.now(),
            fileKey,
            rawComponents,
        });
    }
    invalidate(fileKey) {
        this.cache.delete(fileKey);
    }
    invalidateAll() {
        this.cache.clear();
    }
    isValid(entry) {
        return Date.now() - entry.timestamp < this.TTL_MS;
    }
    getStats() {
        const stats = [];
        for (const [fileKey, entry] of this.cache) {
            stats.push({
                fileKey,
                age: Math.round((Date.now() - entry.timestamp) / 1000),
                componentCount: entry.manifest.summary.totalComponents + entry.manifest.summary.totalComponentSets,
                tokenCount: entry.manifest.summary.totalTokens,
            });
        }
        return stats;
    }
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
export function unwrapBridgeVariables(raw) {
    const data = raw?.result?.variables ? raw.result : raw?.data?.variables ? raw.data : raw;
    if (!data || data.success === false || !Array.isArray(data.variables))
        return null;
    return { variables: data.variables, variableCollections: data.variableCollections || [] };
}
export function componentSearchLoadFailure(manifest, loadWarning) {
    if (!loadWarning)
        return null;
    const loaded = Object.keys(manifest.components).length +
        Object.keys(manifest.componentSets).length;
    if (loaded > 0)
        return null;
    return `Component search could not run: ${loadWarning}`;
}
/**
 * Search components by name, category, or description
 */
export function searchComponents(manifest, query, options) {
    const limit = options?.limit ?? 10;
    const offset = options?.offset ?? 0;
    const queryLower = query.toLowerCase();
    const categoryLower = options?.category?.toLowerCase();
    const allResults = [];
    // Search component sets first (they're typically the main design system components).
    // Manifest maps are keyed by component key — always read names from the entry.
    for (const compSet of Object.values(manifest.componentSets)) {
        const nameLower = compSet.name.toLowerCase();
        const descLower = compSet.description?.toLowerCase() || '';
        const matchesQuery = !query || nameLower.includes(queryLower) || descLower.includes(queryLower);
        const matchesCategory = !categoryLower || inferCategory(compSet.name).toLowerCase().includes(categoryLower);
        if (matchesQuery && matchesCategory) {
            allResults.push({
                name: compSet.name,
                key: compSet.key,
                nodeId: compSet.nodeId,
                type: 'componentSet',
                description: compSet.description,
                category: inferCategory(compSet.name),
                variantCount: compSet.variants?.length || 0,
            });
        }
    }
    // Then search standalone components
    for (const comp of Object.values(manifest.components)) {
        const nameLower = comp.name.toLowerCase();
        const descLower = comp.description?.toLowerCase() || '';
        const matchesQuery = !query || nameLower.includes(queryLower) || descLower.includes(queryLower);
        const matchesCategory = !categoryLower || inferCategory(comp.name).toLowerCase().includes(categoryLower);
        if (matchesQuery && matchesCategory) {
            allResults.push({
                name: comp.name,
                key: comp.key,
                nodeId: comp.nodeId,
                type: 'component',
                description: comp.description,
                category: inferCategory(comp.name),
                defaultSize: comp.defaultSize,
            });
        }
    }
    // Rank by relevance (results used to come back in file order, so a set
    // whose DESCRIPTION mentioned "button" could outrank the Button set).
    // Stable sort: within a tier, sets stay ahead of standalone components.
    if (queryLower) {
        const tier = (r) => {
            const n = r.name.toLowerCase();
            if (n === queryLower)
                return 0;
            if (n.startsWith(queryLower))
                return 1;
            if (n.split(/[\s/_\-=,.]+/).includes(queryLower))
                return 2;
            if (n.includes(queryLower))
                return 3;
            return 4; // description-only match
        };
        allResults.sort((a, b) => tier(a) - tier(b));
    }
    // Private ("."/"_" prefixes) and archived/deprecated components aren't meant
    // for use; leave them out unless asked for.
    const visible = options?.includePrivate ? allResults : allResults.filter((r) => !isPrivateOrRetiredName(r.name));
    const total = visible.length;
    // A one-sentence teaser per hit; full text via figma_get_component_details.
    const paginatedResults = visible.slice(offset, offset + limit).map(compactSearchResult);
    const hasMore = offset + limit < total;
    return { results: paginatedResults, total, hasMore };
}
/** Private ("." / "_" prefixed segment) or archived / deprecated by name. */
export function isPrivateOrRetiredName(name) {
    const segs = name.split("/").map((seg) => seg.trim());
    return (segs.some((seg) => /^[._]/.test(seg)) ||
        // A whole folder or name segment that marks retirement ("Archive/…", "Deprecated Button"),
        // not any name that merely contains the word ("Icons/Archive" is an archive icon).
        segs.slice(0, -1).some((seg) => /^(archived?|deprecated|old|legacy|do not use|don't use)$/i.test(seg)) ||
        /^(deprecated|archived)\b/i.test(segs[segs.length - 1] ?? "") ||
        /[([](deprecated|archived|do not use|don't use)[)\]]/i.test(name));
}
/** First sentence of a description, at most 120 characters. */
export function descriptionTeaser(desc) {
    if (!desc)
        return undefined;
    const first = desc.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s/)[0];
    return first.length > 120 ? `${first.slice(0, 117)}…` : first;
}
/** Search hit without fields the name already says (category) or that are noise. */
export function compactSearchResult(r) {
    const { category: _c, descriptionTruncated: _t, ...rest } = r;
    const d = descriptionTeaser(r.description);
    return { ...rest, ...(d ? { description: d } : { description: undefined }) };
}
/**
 * Infer category from component name (e.g., "Button/Primary" -> "Button")
 */
function inferCategory(name) {
    const parts = name.split('/');
    return parts[0] || 'Uncategorized';
}
/**
 * Get unique categories from manifest
 */
export function getCategories(manifest) {
    const categories = new Map();
    for (const compSet of Object.values(manifest.componentSets)) {
        const cat = inferCategory(compSet.name);
        const existing = categories.get(cat) || { componentCount: 0, componentSetCount: 0 };
        existing.componentSetCount++;
        categories.set(cat, existing);
    }
    for (const comp of Object.values(manifest.components)) {
        const cat = inferCategory(comp.name);
        const existing = categories.get(cat) || { componentCount: 0, componentSetCount: 0 };
        existing.componentCount++;
        categories.set(cat, existing);
    }
    return Array.from(categories.entries())
        .map(([name, counts]) => ({ name, ...counts }))
        .sort((a, b) => (b.componentCount + b.componentSetCount) - (a.componentCount + a.componentSetCount));
}
/**
 * Get token categories and counts for summary
 */
export function getTokenSummary(manifest) {
    // Group colors by prefix (e.g., "primary/500" -> "primary")
    const colorGroups = new Set();
    for (const name of Object.keys(manifest.tokens.colors)) {
        const group = name.split('/')[0];
        colorGroups.add(group);
    }
    // Group typography by prefix
    const typographyGroups = new Set();
    for (const name of Object.keys(manifest.tokens.typography)) {
        const group = name.split('/')[0];
        typographyGroups.add(group);
    }
    // Get spacing scale values
    const spacingValues = Object.values(manifest.tokens.spacing)
        .map(t => t.value)
        .filter((v, i, arr) => arr.indexOf(v) === i)
        .sort((a, b) => a - b);
    return {
        colors: {
            count: Object.keys(manifest.tokens.colors).length,
            groups: Array.from(colorGroups).slice(0, 10),
        },
        spacing: {
            count: Object.keys(manifest.tokens.spacing).length,
            scale: spacingValues.slice(0, 15),
        },
        typography: {
            count: Object.keys(manifest.tokens.typography).length,
            groups: Array.from(typographyGroups).slice(0, 10),
        },
        effects: {
            count: Object.keys(manifest.tokens.effects).length,
        },
        collections: manifest.collections.map(c => c.name),
    };
}
// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
/**
 * Convert RGB color object to hex string
 */
export function rgbToHex(color) {
    const toHex = (n) => Math.round(n * 255).toString(16).padStart(2, '0');
    return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`.toUpperCase();
}
/**
 * Build a resolver from a raw Figma color value to the hex Figma renders in
 * each collection's default mode. Follows aliases and composed colors
 * ({ color, opacity } — opacity a percent, applied only to an opaque color).
 * Plain figmaColorToHex can't follow aliases, so an aliased color came out as
 * #000000.
 */
export function makeFigmaColorResolver(variables, collections) {
    const byId = new Map(variables.map((v) => [v.id, v]));
    const defaultMode = new Map(collections.map((c) => [c.id, c.defaultModeId]));
    const valueOf = (id) => {
        const v = byId.get(id);
        if (!v?.valuesByMode)
            return undefined;
        const mode = (v.variableCollectionId && defaultMode.get(v.variableCollectionId)) || Object.keys(v.valuesByMode)[0];
        return v.valuesByMode[mode];
    };
    const resolve = (value, depth) => {
        if (depth > 20 || value === undefined || value === null)
            return undefined;
        if (typeof value === 'object' && value.type === 'VARIABLE_ALIAS')
            return resolve(valueOf(value.id), depth + 1);
        if (typeof value === 'object' && 'color' in value && 'opacity' in value && !('r' in value)) {
            const color = resolve(value.color, depth + 1);
            const opacity = resolve(value.opacity, depth + 1);
            if (!color || typeof color !== 'object' || !('r' in color) || typeof opacity !== 'number')
                return undefined;
            const a = color.a ?? 1;
            return { ...color, a: a < 1 ? a : Math.max(0, Math.min(1, opacity / 100)) };
        }
        return value;
    };
    return (value) => {
        const resolved = resolve(value, 0);
        if (resolved && typeof resolved === 'object' && 'r' in resolved) {
            const hex = rgbToHex(resolved);
            const a = resolved.a ?? 1;
            return a < 1 ? `${hex}${Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase()}` : hex;
        }
        return figmaColorToHex(resolved);
    };
}
/**
 * Parse a Figma color value to hex
 */
export function figmaColorToHex(value) {
    if (typeof value === 'string')
        return value;
    if (value && typeof value === 'object' && 'r' in value) {
        return rgbToHex(value);
    }
    return '#000000';
}
/**
 * Generate a human-readable summary of the manifest
 */
export function generateManifestSummary(manifest) {
    const lines = [
        `# Design System Manifest`,
        ``,
        `**File:** ${manifest.fileName || manifest.fileKey}`,
        `**Generated:** ${new Date(manifest.generatedAt).toISOString()}`,
        ``,
        `## Summary`,
        `- **${manifest.summary.totalTokens}** design tokens`,
        `- **${manifest.summary.totalComponents}** components`,
        `- **${manifest.summary.totalComponentSets}** component sets`,
        ``,
        `## Color Palette`,
        manifest.summary.colorPalette.slice(0, 10).map(c => `- ${c}`).join('\n'),
        ``,
        `## Spacing Scale`,
        `${manifest.summary.spacingScale.join('px, ')}px`,
        ``,
        `## Typography`,
        manifest.summary.typographyScale.slice(0, 10).map(t => `- ${t}`).join('\n'),
        ``,
        `## Component Categories`,
        manifest.summary.componentCategories.map(c => `- ${c}`).join('\n'),
    ];
    return lines.join('\n');
}
/**
 * Create an empty manifest template
 */
export function createEmptyManifest(fileKey) {
    return {
        version: '1.0.0',
        generatedAt: Date.now(),
        fileKey,
        collections: [],
        tokens: {
            colors: {},
            spacing: {},
            typography: {},
            effects: {},
            other: {},
        },
        components: {},
        componentSets: {},
        patterns: {},
        rules: [],
        summary: {
            totalTokens: 0,
            totalComponents: 0,
            totalComponentSets: 0,
            colorPalette: [],
            spacingScale: [],
            typographyScale: [],
            componentCategories: [],
        },
    };
}
//# sourceMappingURL=design-system-manifest.js.map