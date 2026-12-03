/**
 * Plugin-side walker for figma_audit_adherence, run through the Desktop
 * Bridge's code execution (no plugin update needed).
 *
 * It inventories a composition (a frame/section the agent generated) and
 * reports, per node, whether it's built from the design system:
 *   - instances of components (local or library) — counted, not descended into
 *     (their internals belong to the system), but styling overrides are noted
 *   - styling on everything else: fills/strokes/effects/radius/spacing/text,
 *     each either bound (variable or style) or hardcoded
 *   - likely inventions: hand-built frames named like a component, new
 *     components created inside the composition, hand-drawn vectors
 *   - declared gaps: nodes named "GAP: …" — in-place notes for what the system lacks.
 *     Each must explain itself, and must not stand in for a component the system has.
 *
 * Output is raw facts + per-node findings; scoring happens server-side.
 */
export interface AuditCodeOptions {
    nodeId?: string;
    maxNodes: number;
    /** Lowercased base names of the system's components (for imitation checks). */
    componentNames: string[];
}
/** Common UI words — a hand-built frame named like this is probably an imitation. */
export declare const UI_VOCABULARY: string[];
export declare const GAP_PREFIX = "GAP:";
export declare function buildAuditCode(opts: AuditCodeOptions): string;
//# sourceMappingURL=audit-code.d.ts.map