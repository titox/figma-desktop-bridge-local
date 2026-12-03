/**
 * Part-level gaps: the system HAS the component, but not a part the request
 * needs (an article-preview card with no image area, a table with no
 * pagination). Checked against what the component actually contains — its
 * properties, variant axes/values, slots, layer names and nested instances —
 * so a missing part is reported instead of being hand-added on top.
 */
import { type CatalogEntry } from "./matching.js";
/** What the plugin reads from a component (all variants, unioned). */
export interface ComponentAnatomy {
    /** Layer names and nested-instance component names, with the variant they occur in. */
    layers: Array<{
        name: string;
        variant?: string;
    }>;
    /** A variant that shows an image fill (or "" for a plain component). */
    imageIn?: string;
    textLayers: number;
}
export interface PartCheck {
    part: string;
    status: "present" | "missing" | "unverified";
    /** Where it was found: a property, variant value, or layer (and variant). */
    foundIn?: string;
}
export declare function checkParts(parts: string[], entry: Pick<CatalogEntry, "properties" | "variantAxes" | "description">, anatomy?: ComponentAnatomy): PartCheck[];
/** Plugin code that reads anatomy for the given component / component-set node ids. */
export declare function anatomyCode(nodeIds: string[]): string;
//# sourceMappingURL=parts.d.ts.map