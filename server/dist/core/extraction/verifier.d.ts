/**
 * Deterministic fidelity evals for an extracted design system. Every check
 * encodes a failure class found during real extraction runs — this is the
 * governance gate that says "this Storybook is an exact, importable mirror
 * of the source app's design decisions", run before handing the package to
 * the client or pushing tokens into Figma.
 */
import type { DsAnalysis, DsStatusManifest } from "./types.js";
export interface VerifyCheck {
    name: string;
    status: "pass" | "fail" | "warn" | "skip";
    details: string[];
}
export interface VerifyReport {
    passed: boolean;
    checks: VerifyCheck[];
    figmaRoundTrip: {
        ready: boolean;
        how: string[];
    };
}
export declare function verifyExtraction(outDir: string, analysis: DsAnalysis | null, status: DsStatusManifest | null): Promise<VerifyReport>;
//# sourceMappingURL=verifier.d.ts.map