/**
 * Orchestrates a full analysis run: walk each target, detect stack, build the
 * component inventory, and persist the manifest under <outDir>/.extraction/.
 */
import type { DsAnalysis, DsStatusManifest } from "./types.js";
import { type WalkOptions } from "./walker.js";
export declare function resolveTargetPath(p: string): string;
export declare function extractionDir(outDir: string): string;
export declare function writeManifest(path: string, data: unknown): void;
export declare function readManifest<T>(path: string): T | null;
export interface AnalyzeOptions extends WalkOptions {
    outDir: string;
}
export declare function analyzeTargets(targetRoots: string[], opts: AnalyzeOptions): DsAnalysis;
export declare function initStatusManifest(analysis: DsAnalysis): DsStatusManifest;
//# sourceMappingURL=analyzer.d.ts.map