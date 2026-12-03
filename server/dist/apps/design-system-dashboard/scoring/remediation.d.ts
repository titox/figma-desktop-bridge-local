/**
 * Design System Audit — Remediation Capability Map
 *
 * For every audit finding, declares whether the Figma Console MCP can fix it,
 * on which side (design file vs. code), which tools do the work, and how.
 * Consumed by both the dashboard app and the plain report tool so audits
 * always end with an actionable "here is how this gets fixed" section.
 */
/** How fixable a finding is by this MCP. */
export type Fixability = "design" | "design-assisted" | "code" | "manual";
export interface Remediation {
    fixability: Fixability;
    /** MCP tools that perform the fix. */
    tools: string[];
    /** One-line description of the fix approach. */
    how: string;
}
/** Look up remediation info for a finding id. */
export declare function getRemediation(findingId: string): Remediation | undefined;
/** Human-readable one-liner for a finding's fixability. */
export declare function describeFixability(f: Fixability): string;
//# sourceMappingURL=remediation.d.ts.map