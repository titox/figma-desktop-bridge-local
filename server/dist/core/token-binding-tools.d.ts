import type { McpServer } from "@modelcontextprotocol/server";
/** Node fields Figma lets you bind to FLOAT variables (setBoundVariable). */
export declare const BINDABLE_FIELDS: readonly ["paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "itemSpacing", "counterAxisSpacing", "topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius", "strokeWeight", "strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight", "width", "height", "minWidth", "maxWidth", "minHeight", "maxHeight", "opacity", "fontSize", "fontFamily", "fontStyle", "fontWeight", "lineHeight", "letterSpacing", "paragraphSpacing", "paragraphIndent"];
/** Shorthands that expand to several fields. */
export declare const SHORTHANDS: Record<string, string[]>;
export declare function expandBindings(bindings: Record<string, string>): {
    fields: Record<string, string>;
    unknown: string[];
};
export declare function buildCode(args: {
    nodeId: string;
    fields: Record<string, string>;
    textStyle?: string;
    effectStyle?: string;
}): string;
export declare function registerTokenBindingTools(server: McpServer, getDesktopConnector: () => Promise<any>): void;
//# sourceMappingURL=token-binding-tools.d.ts.map