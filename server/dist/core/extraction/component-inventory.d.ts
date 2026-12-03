/**
 * Component inventory: find the components a production app actually uses,
 * classify how they relate to vendor code, extract prop contracts, and count
 * real usage so porting can be ranked by what matters.
 *
 * Analysis is regex-based on purpose — it must survive whatever a vibe-coded
 * app throws at it (broken types, mixed idioms, generated files) where a
 * strict AST parse would bail. Accuracy is "inventory-grade": the agent doing
 * the porting reads the real source; this module just has to find it.
 *
 * Memory discipline: each file is read once. We keep only small per-file
 * indexes (tag counts, imports, attribute strings), never the file text.
 */
import type { DsComponentEntry } from "./types.js";
import type { WalkedFile } from "./walker.js";
export interface InventoryResult {
    components: DsComponentEntry[];
    duplicateGroups: Array<{
        name: string;
        files: string[];
    }>;
}
export declare function buildComponentInventory(files: WalkedFile[], targetIndex: number): InventoryResult;
//# sourceMappingURL=component-inventory.d.ts.map