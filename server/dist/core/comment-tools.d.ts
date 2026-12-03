/**
 * Figma Comments MCP Tools
 * Tools for getting, posting, and deleting comments on Figma files via REST API.
 * Works in both local and Cloudflare Workers modes — no Plugin API dependency.
 */
import type { McpServer } from "@modelcontextprotocol/server";
import type { FigmaAPI } from "./figma-api.js";
interface CommentThread {
    root: any;
    replies: any[];
    lastActivity: number;
}
/** Groups the flat REST list into threads, newest activity first. */
export declare function buildThreads(comments: any[]): CommentThread[];
export declare function registerCommentTools(server: McpServer, getFigmaAPI: () => Promise<FigmaAPI>, getCurrentUrl: () => string | null, options?: {
    isRemoteMode?: boolean;
}): void;
export {};
//# sourceMappingURL=comment-tools.d.ts.map