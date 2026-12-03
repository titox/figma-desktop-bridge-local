/**
 * Extended collections (Enterprise): a collection that inherits every variable
 * of another collection (a brand or product theme) and overrides values per mode.
 *
 * - figma_extend_library_collection: create one from a library collection
 *   (figma.variables.extendLibraryCollectionByKeyAsync) or from one of the
 *   file's own collections (VariableCollection.extend). Without a target it
 *   lists both kinds.
 * - figma_reset_variable_override: put a variable in an extension back to the
 *   inherited value (ExtendedVariableCollection.removeOverridesForVariable).
 */
import type { McpServer } from "@modelcontextprotocol/server";
export declare function buildExtendCode(collectionKey: string | undefined, name: string | undefined, collectionId?: string): string;
/**
 * Figma's API clears a variable's overrides in ALL of the extension's modes at
 * once, so resetting one mode clears them all and puts the others back.
 */
export declare function buildResetOverrideCode(collectionId: string, variableId: string, modeId: string | undefined): string;
export declare function registerExtendedCollectionTools(server: McpServer, getDesktopConnector: () => Promise<any>): void;
//# sourceMappingURL=extended-collection-tools.d.ts.map