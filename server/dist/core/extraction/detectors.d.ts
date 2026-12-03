/**
 * Framework / styling-method / component-library detection for a target app.
 *
 * Detection is evidence-based: package.json dependencies first (declared
 * intent), then file evidence (what the code actually does). Both are cheap —
 * no AST, no execution of user code.
 */
import type { DsFramework, DsStylingMethod, DsTargetAnalysis } from "./types.js";
import type { WalkedFile } from "./walker.js";
export interface PackageInfo {
    name?: string;
    deps: Record<string, string>;
}
export declare function readPackageInfo(root: string): PackageInfo;
export declare function detectFrameworks(pkg: PackageInfo, files: WalkedFile[]): DsFramework[];
export declare function detectStylingMethods(root: string, pkg: PackageInfo, files: WalkedFile[], readFile: (f: WalkedFile) => string | null): DsStylingMethod[];
export declare function detectComponentLibraries(root: string, pkg: PackageInfo): DsTargetAnalysis["componentLibraries"];
//# sourceMappingURL=detectors.d.ts.map