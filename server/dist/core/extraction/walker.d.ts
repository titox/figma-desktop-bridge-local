/**
 * Bounded filesystem walker for design system extraction.
 *
 * Hand-rolled (no glob dependency) recursive walk with hard bounds so a scan
 * of a large production app can't run away: ignored directory names, max
 * depth, max file count, max file size. Symlinks are never followed.
 */
export interface WalkOptions {
    /** Only include files with these extensions (with dot). Empty = all. */
    extensions?: string[];
    /** Substring filters on the relative path. Any match includes the file. */
    include?: string[];
    /** Substring filters on the relative path. Any match excludes the file. */
    exclude?: string[];
    /** Hard cap on files returned. */
    maxFiles?: number;
    /** Per-file size cap in KB; larger files are skipped (likely generated). */
    maxFileSizeKb?: number;
    maxDepth?: number;
}
export interface WalkedFile {
    /** Absolute path. */
    path: string;
    /** Path relative to the walk root, always "/"-separated. */
    relPath: string;
    ext: string;
    sizeBytes: number;
}
export interface WalkResult {
    files: WalkedFile[];
    skipped: {
        tooLarge: number;
        ignored: number;
        overMaxFiles: boolean;
    };
}
export declare function walkFiles(root: string, opts?: WalkOptions): WalkResult;
/** Read a walked file as UTF-8, returning null on failure (best-effort scan). */
export declare function readTextFile(path: string): string | null;
//# sourceMappingURL=walker.d.ts.map