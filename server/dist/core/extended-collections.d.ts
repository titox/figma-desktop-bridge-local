/**
 * Extended variable collections (Figma "collection extensions").
 *
 * An extended collection inherits every variable of its parent, has its OWN mode
 * ids (each pointing back to a `parentModeId`), and stores the values it
 * overrides on ITSELF — `variableOverrides[variableId][extendedModeId]`. The
 * variables keep their parent's id and `variableCollectionId`, and
 * `variable.valuesByMode` only holds the ROOT collection's modes.
 *
 * So anything that reads `variable.valuesByMode` grouped by
 * `variable.variableCollectionId` — i.e. every tool here, before this module —
 * sees an extended collection with no variables and no values, and concludes
 * that no override exists. This module fetches the extension data and resolves
 * the value of every variable in every extended mode (override, or inherited
 * through however many levels of parent).
 *
 * Plugin API reference: `ExtendedVariableCollection` (isExtension,
 * parentVariableCollectionId, rootVariableCollectionId, variableOverrides,
 * modes[].parentModeId).
 */
/**
 * Run through the Desktop Bridge (EXECUTE_CODE). Server-owned, so it works with
 * every installed plugin version — no manifest re-import. Returns [] when the
 * file has no extended collections (or the API predates them).
 */
export declare const EXTENDED_COLLECTIONS_CODE = "\nconst collections = await figma.variables.getLocalVariableCollectionsAsync();\nconst extensions = collections.filter((c) => c.isExtension === true);\nif (extensions.length === 0) return [];\n// An extension of a LIBRARY collection inherits the library's variables, which\n// getLocalVariablesAsync() doesn't return \u2014 send them along so the server can\n// show the extension's values.\n// Fetched in parallel; one that fails is skipped, never the extension itself.\nconst localIds = new Set((await figma.variables.getLocalVariablesAsync()).map((v) => v.id));\nconst serialize = (v) => v && ({ id: v.id, name: v.name, key: v.key, resolvedType: v.resolvedType, valuesByMode: v.valuesByMode, variableCollectionId: v.variableCollectionId, scopes: v.scopes, description: v.description, codeSyntax: v.codeSyntax, remote: true });\nconst out = [];\nfor (const c of extensions) {\n  const ids = c.variableIds.filter((id) => !localIds.has(id));\n  const libraryVariables = (await Promise.all(ids.map((id) => figma.variables.getVariableByIdAsync(id).then(serialize, () => null)))).filter(Boolean);\n  out.push({\n    id: c.id,\n    name: c.name,\n    isExtension: true,\n    parentVariableCollectionId: c.parentVariableCollectionId,\n    rootVariableCollectionId: c.rootVariableCollectionId,\n    defaultModeId: c.defaultModeId,\n    modes: c.modes.map((m) => ({ modeId: m.modeId, name: m.name, parentModeId: m.parentModeId })),\n    variableIds: c.variableIds,\n    variableOverrides: c.variableOverrides || {},\n    ...(libraryVariables.length ? { libraryVariables } : {}),\n  });\n}\nreturn out;\n";
export interface ExtendedCollectionInfo {
    id: string;
    name: string;
    isExtension: true;
    parentVariableCollectionId: string;
    rootVariableCollectionId: string;
    defaultModeId?: string;
    modes: Array<{
        modeId: string;
        name: string;
        parentModeId: string;
    }>;
    variableIds: string[];
    variableOverrides: Record<string, Record<string, unknown>>;
    /** Variables inherited from a library collection (not in the file's own variables) */
    libraryVariables?: any[];
}
/** Unwrap the bridge's EXECUTE_CODE envelope(s) to the array the snippet returned. */
export declare function unwrapExtendedCollectionsResult(raw: any): ExtendedCollectionInfo[] | null;
/**
 * Merge extension metadata onto the collections of a variables payload, in
 * place. Adds the extended collection if the payload didn't list it at all.
 * Returns the number of extended collections merged.
 */
export declare function mergeExtendedCollections(data: any, extensions: ExtendedCollectionInfo[]): number;
export interface ResolvedModeValue {
    value: unknown;
    /** Collection whose override supplied the value; null when it comes from the root variable */
    overriddenIn: string | null;
}
/**
 * The value of `variableId` in `modeId` of `collectionId`, following the
 * extension chain: this collection's override, else the parent's value for the
 * parent mode, down to the root variable's own `valuesByMode`.
 */
export declare function resolveValueInCollection(data: any, collectionId: string, variableId: string, modeId: string): ResolvedModeValue | undefined;
/**
 * The variables of an extended collection AS THEY APPEAR IN IT: the real
 * variable (same id — write tools keep working), with `valuesByMode` keyed by
 * the extended collection's own modes and resolved through the chain.
 * `overriddenModeIds` lists the modes this collection overrides; everything
 * else is inherited. `definedInCollectionId` keeps the variable's home.
 */
export declare function extendedCollectionView(data: any, collection: any): any[];
/** Per-collection override totals, for summaries */
export declare function countOverrides(collection: any): {
    variables: number;
    values: number;
};
/**
 * For each variable, the overrides extended collections place on it —
 * `[{ collectionId, collectionName, valuesByMode: { [extendedModeId]: value }, modeNames }]`.
 * Only variables with at least one override get an entry.
 */
export declare function overridesByVariable(data: any): Map<string, Array<{
    collectionId: string;
    collectionName: string;
    valuesByMode: Record<string, unknown>;
    modeNames: Record<string, string>;
}>>;
/**
 * Add `extendedCollectionOverrides` to every variable an extended collection
 * overrides, in place — so an agent looking at the VARIABLE sees its overrides,
 * with mode names. Purely additive: ids and valuesByMode are untouched, so
 * id-keyed lookups elsewhere are unaffected.
 */
export declare function annotateVariableOverrides(data: any): void;
/**
 * Fetch extension data through the bridge and merge it into `data` in place.
 * Never throws: on failure returns a warning string, so the caller can say the
 * picture may be incomplete instead of silently implying "no extensions".
 */
export declare function augmentWithExtendedCollections(connector: {
    executeCodeViaUI?: (code: string, timeoutMs?: number, fileKey?: string) => Promise<any>;
}, data: any, fileKey?: string): Promise<{
    merged: number;
    warning?: string;
}>;
//# sourceMappingURL=extended-collections.d.ts.map