/**
 * Design-system architecture classification: the difference between a UI kit
 * and a design system.
 *
 * A vibe-coded app ships FollowButton, ModerationMenu, NodeCard — components
 * named after USAGE. A general-purpose design system ships Button, Menu,
 * Card — the usage lives in recipes/patterns built on those primitives. This
 * module deterministically classifies each inventoried component:
 *
 *  - level: atom / molecule / organism / template (atomic-design vernacular;
 *    heuristic, reviewed with the user by the skill)
 *  - specializationOf: the canonical generic component a domain-named
 *    component is really an instance of (FollowButton → Button)
 *  - missingPrimitives: canonical components that specializations imply but
 *    that don't exist generically in the codebase — the DS build list
 *
 * The canonical vocabulary follows the shared component taxonomy documented
 * across public design systems (designsystems.surf component index et al.,
 * via the design-systems-assistant knowledge base). The judgment calls —
 * which specializations to collapse, what the org calls each layer — belong
 * to the skill's generalization pass, not this module.
 */
import type { DsComponentEntry } from "./types.js";
export interface DsSpecialization {
    component: string;
    /** Canonical generic the component is really an instance of. */
    genericOf: string;
    /** Why: the domain qualifier(s) that make it product-specific. */
    qualifier: string;
    suggestion: string;
}
export interface DsArchitecture {
    /** component name → atomic-design level (heuristic). */
    levels: Record<string, "atom" | "molecule" | "organism" | "template" | "unclassified">;
    /** Domain-named instances of canonical generics (the UI-kit smell). */
    specializations: DsSpecialization[];
    /**
     * Canonical generics implied by specializations but absent as standalone
     * components — the build list that turns this kit into a system.
     */
    missingPrimitives: string[];
    /** Counts per level for the summary. */
    summary: Record<string, number>;
}
export declare function classifyArchitecture(components: DsComponentEntry[]): DsArchitecture;
//# sourceMappingURL=architecture.d.ts.map