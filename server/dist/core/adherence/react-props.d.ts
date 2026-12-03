/**
 * Static prop extraction for React component libraries, so property-level
 * parity works without a Custom Elements Manifest. Two common patterns:
 *
 *  - class-variance-authority (`cva`) variant maps, a common library-agnostic pattern:
 *      cva("…", { variants: { variant: { default: "…", outline: "…" }, size: { sm: "…" } } })
 *  - TypeScript props with literal unions and booleans:
 *      type Variant = 'primary' | 'secondary';
 *      type ButtonProps = { variant?: Variant; isLoading?: boolean; … }
 *
 * Deliberately line-free and forgiving: it reads what it can recognise and
 * returns nothing for what it can't, rather than guessing. Output matches the
 * CodeComponent shape used by props-parity.ts.
 */
import type { CodeComponent, CodeProp } from "./props-parity.js";
/** cva(...) variant groups → enum props. */
export declare function cvaProps(src: string, skip?: (index: number) => boolean): CodeProp[];
/** TypeScript props: literal-union and boolean members of *Props types/interfaces. */
export declare function tsProps(src: string, skip?: (index: number, typeName?: string) => boolean): CodeProp[];
/** All props a React component source declares (cva variants + typed props), de-duplicated. */
/**
 * Many libraries keep a component's parts in one file (Menu, MenuItem,
 * MenuSeparator…). With `componentName`, props that belong to a different
 * component declared in the same file are left out: its *Props type, the
 * inline type in its parameter list, and a cva map named after it.
 */
export declare function reactComponentFromSource(src: string, componentName?: string): CodeComponent;
//# sourceMappingURL=react-props.d.ts.map