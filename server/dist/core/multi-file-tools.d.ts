import { McpServer } from "@modelcontextprotocol/server";
import type { FigmaWebSocketServer } from "./websocket-server.js";
/**
 * Register tools that operate across every Figma file connected via the
 * Desktop Bridge plugin at once, rather than only the single active file.
 * Local mode only — cloud/relay mode pairs with exactly one plugin instance.
 */
export declare function registerMultiFileTools(server: McpServer, getWsServer: () => FigmaWebSocketServer | null, getDesktopConnector: () => Promise<any>): void;
//# sourceMappingURL=multi-file-tools.d.ts.map