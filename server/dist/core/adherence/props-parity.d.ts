/**
 * Property-level parity between a Figma component (variant axes + component
 * properties) and its code counterpart, read from a Custom Elements Manifest
 * (custom-elements.json — Web Components; React wrappers built with
 * @lit/react share the same props).
 *
 * Deterministic and explainable: every mapping says which rule made it, and
 * every difference lists the exact values on each side. It reports; it never
 * decides which side is right.
 */
export interface CodeProp {
    name: string;
    kind: "enum" | "boolean" | "string" | "number" | "other";
    values?: string[];
    typeText: string;
}
export interface CodeComponent {
    tagName?: string;
    className?: string;
    props: CodeProp[];
    slots: string[];
    /** Boolean states the component gets from a native element or primitive it extends (disabled, checked…). */
    inherited?: string[];
}
export interface FigmaComponentShape {
    name: string;
    variantAxes: Array<{
        name: string;
        values: string[];
    }>;
    /** Non-variant component properties (BOOLEAN / TEXT / INSTANCE_SWAP / SLOT). */
    properties?: Array<{
        name: string;
        type: string;
    }>;
}
export interface AxisComparison {
    figmaAxis: string;
    codeProp?: string;
    /** How the axis was mapped: same-name, boolean-flag, state, or none */
    mappedBy: "same-name" | "same-values" | "boolean-flag" | "slot" | "state" | "responsive" | "none";
    figmaOnlyValues: string[];
    codeOnlyValues: string[];
    /** For state axes: each non-interaction state value and the prop it maps to (or null) */
    stateProps?: Record<string, string | null>;
}
/** Decisions already on record for one component (e.g. from design-system contracts). */
export interface ComponentDecisions {
    /** Code props deliberately not expressed in Figma. */
    omit?: string[];
    /** Code prop → the Figma axis/property it is deliberately paired with. */
    pairWith?: Record<string, string>;
    /** The component's public props per its contract; props outside it (runtime state) are ignored. */
    publicProps?: string[];
}
export interface PropsParity {
    component: string;
    codeTag?: string;
    status: "in-sync" | "drift";
    axes: AxisComparison[];
    /** Appearance-affecting code props with no Figma axis or property */
    codeOnlyProps: Array<{
        name: string;
        type: string;
    }>;
    /** Figma content properties (Show X / Slot X / Text) with no code prop or slot — informational, not drift */
    figmaOnlyProperties: string[];
    /** Code props skipped because a recorded decision omits them from Figma. */
    omittedByDecision?: string[];
}
export declare function parseTypeText(typeText: string): Pick<CodeProp, "kind" | "values">;
/** Index a Custom Elements Manifest by normalized component name (tag minus prefix, and class name minus prefix). */
export declare function indexCem(cem: any, prefixes?: string[]): Map<string, CodeComponent>;
export declare function compareComponentProps(figma: FigmaComponentShape, code: CodeComponent, decisions?: ComponentDecisions): PropsParity;
/**
 * Decisions from contract files: `{ name: "x-button", props: [{ name, bindings: { figma: { omit, pairWith } } }] }`
 * (per-component JSON contracts with props[].omit, bindings.figma and pairWith). Keyed like indexCem (normalized tag, with and without prefix).
 */
export declare function decisionsFromContracts(contracts: any[]): Map<string, ComponentDecisions>;
//# sourceMappingURL=props-parity.d.ts.map