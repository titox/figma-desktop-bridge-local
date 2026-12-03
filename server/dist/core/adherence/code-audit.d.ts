export interface CodeSource {
    path: string;
    content: string;
}
export interface CodeDesignSystem {
    /** Import sources that ARE the design system, e.g. "@acme/ui", "@/components/ui". */
    packages?: string[];
    /** Component names the system provides (if packages can't be inspected). */
    components?: string[];
    /** Token names the system defines (CSS custom properties without "--", or dotted/dashed paths). */
    tokens?: string[];
}
export interface CodeFinding {
    file: string;
    line: number;
    rule: string;
    severity: "error" | "warning" | "info";
    message: string;
    snippet: string;
}
export interface CodeAuditResult {
    files: number;
    stats: {
        dsComponentUses: number;
        rawElements: number;
        reimplementations: number;
        tokenRefs: number;
        literals: number;
        unknownTokens: number;
        inlineStyles: number;
    };
    componentsUsed: Record<string, number>;
    findings: CodeFinding[];
}
export declare function auditCode(sources: CodeSource[], ds: CodeDesignSystem): CodeAuditResult;
export declare function scoreCodeAudit(r: CodeAuditResult, minScore?: number): {
    score: number;
    pass: boolean;
    componentCoverage: number | null;
    tokenCoverage: number | null;
    errors: number;
    warnings: number;
};
/** Token names from a CSS file (custom properties) or a DTCG / nested JSON token file. */
/**
 * Component names from a component folder's entries: files ("dropdown-menu.tsx"
 * → "DropdownMenu") or one folder per component ("date-picker/" → "DatePicker").
 */
export declare function componentNamesFromFiles(fileNames: string[]): string[];
export declare function tokenNamesFrom(path: string, content: string): string[];
//# sourceMappingURL=code-audit.d.ts.map