/**
 * tokens.config.json schema, loader, and autodiscovery for the figma-console-mcp
 * token sync engine.
 *
 * Both figma_export_tokens and figma_import_tokens read this single config so
 * follow-up calls in a project are zero-arg. Autodiscovery walks up from the
 * current working directory looking for `tokens.config.json` at each level
 * — same convention as `tsconfig.json`, `package.json`, `.eslintrc`, etc.
 */
import { z } from "zod";
import type { ConflictResolution, ExportFormat } from "./types.js";
/**
 * Schema for a single output target in `tokens.config.json`. Each entry
 * produces one or more files when figma_export_tokens runs.
 */
declare const OutputTargetSchema: z.ZodObject<{
    format: z.ZodEnum<{
        "tailwind-v4": "tailwind-v4";
        "tailwind-v3": "tailwind-v3";
        scss: "scss";
        dtcg: "dtcg";
        "tokens-studio": "tokens-studio";
        "css-vars": "css-vars";
        less: "less";
        "ts-module": "ts-module";
        "json-flat": "json-flat";
        "json-nested": "json-nested";
        "style-dictionary-v3": "style-dictionary-v3";
    }>;
    filename: z.ZodOptional<z.ZodString>;
    prefix: z.ZodOptional<z.ZodString>;
    splitByMode: z.ZodOptional<z.ZodBoolean>;
    splitByCollection: z.ZodOptional<z.ZodBoolean>;
    resolveAliases: z.ZodOptional<z.ZodBoolean>;
    dtcgDialect: z.ZodOptional<z.ZodEnum<{
        legacy: "legacy";
        2025: "2025";
    }>>;
    transforms: z.ZodOptional<z.ZodObject<{
        colorFormat: z.ZodOptional<z.ZodEnum<{
            hex: "hex";
            hex8: "hex8";
            rgba: "rgba";
            oklch: "oklch";
            hsl: "hsl";
        }>>;
        sizeUnit: z.ZodOptional<z.ZodEnum<{
            px: "px";
            rem: "rem";
            pt: "pt";
            dp: "dp";
        }>>;
        remBase: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type OutputTarget = z.infer<typeof OutputTargetSchema>;
/**
 * Full schema for `tokens.config.json`. Every field is optional so the
 * minimum-viable config is `{ "figmaFile": "..." }` — the rest gets sensible
 * defaults.
 */
export declare const TokensConfigSchema: z.ZodObject<{
    $schema: z.ZodOptional<z.ZodString>;
    figmaFile: z.ZodOptional<z.ZodString>;
    source: z.ZodDefault<z.ZodObject<{
        dir: z.ZodString;
        pattern: z.ZodOptional<z.ZodString>;
        canonical: z.ZodDefault<z.ZodEnum<{
            dtcg: "dtcg";
            "tokens-studio": "tokens-studio";
        }>>;
    }, z.core.$strip>>;
    generated: z.ZodOptional<z.ZodObject<{
        dir: z.ZodDefault<z.ZodString>;
        formats: z.ZodDefault<z.ZodArray<z.ZodObject<{
            format: z.ZodEnum<{
                "tailwind-v4": "tailwind-v4";
                "tailwind-v3": "tailwind-v3";
                scss: "scss";
                dtcg: "dtcg";
                "tokens-studio": "tokens-studio";
                "css-vars": "css-vars";
                less: "less";
                "ts-module": "ts-module";
                "json-flat": "json-flat";
                "json-nested": "json-nested";
                "style-dictionary-v3": "style-dictionary-v3";
            }>;
            filename: z.ZodOptional<z.ZodString>;
            prefix: z.ZodOptional<z.ZodString>;
            splitByMode: z.ZodOptional<z.ZodBoolean>;
            splitByCollection: z.ZodOptional<z.ZodBoolean>;
            resolveAliases: z.ZodOptional<z.ZodBoolean>;
            dtcgDialect: z.ZodOptional<z.ZodEnum<{
                legacy: "legacy";
                2025: "2025";
            }>>;
            transforms: z.ZodOptional<z.ZodObject<{
                colorFormat: z.ZodOptional<z.ZodEnum<{
                    hex: "hex";
                    hex8: "hex8";
                    rgba: "rgba";
                    oklch: "oklch";
                    hsl: "hsl";
                }>>;
                sizeUnit: z.ZodOptional<z.ZodEnum<{
                    px: "px";
                    rem: "rem";
                    pt: "pt";
                    dp: "dp";
                }>>;
                remBase: z.ZodOptional<z.ZodNumber>;
            }, z.core.$strip>>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
    modes: z.ZodOptional<z.ZodObject<{
        map: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        default: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    conflictResolution: z.ZodDefault<z.ZodEnum<{
        ask: "ask";
        "figma-wins": "figma-wins";
        "code-wins": "code-wins";
        skip: "skip";
    }>>;
    sync: z.ZodOptional<z.ZodObject<{
        onMissingInCode: z.ZodDefault<z.ZodEnum<{
            warn: "warn";
            delete: "delete";
            preserve: "preserve";
        }>>;
        onMissingInFigma: z.ZodDefault<z.ZodEnum<{
            warn: "warn";
            delete: "delete";
            preserve: "preserve";
        }>>;
    }, z.core.$strip>>;
}, z.core.$strict>;
export type TokensConfig = z.infer<typeof TokensConfigSchema>;
/**
 * Result of running `loadTokensConfig`. Includes the resolved config plus
 * provenance info — where the file was found and the absolute project root.
 */
export interface LoadedTokensConfig {
    config: TokensConfig;
    /** Absolute path to the discovered `tokens.config.json`. */
    configPath: string;
    /** Directory containing the config file — used as the project root. */
    projectRoot: string;
}
/**
 * Walk up from `startDir` looking for `tokens.config.json`. Returns the first
 * match, or `null` if none found by the filesystem root.
 */
export declare function findTokensConfig(startDir: string): string | null;
/**
 * Load and validate `tokens.config.json`. If `explicitPath` is provided, uses
 * that; otherwise autodiscovers by walking up from `cwd` (default
 * `process.cwd()`).
 *
 * Returns `null` if no config is found AND no explicit path was given. Throws
 * if an explicit path doesn't exist, or if the discovered file fails schema
 * validation.
 */
export declare function loadTokensConfig(opts?: {
    cwd?: string;
    explicitPath?: string;
}): LoadedTokensConfig | null;
/**
 * Default config used when none is found. Drives the "no-config detected"
 * response shape from figma_export_tokens — the AI uses this to propose a
 * scaffold to the user.
 */
export declare const DEFAULT_TOKENS_CONFIG: TokensConfig;
/**
 * Build a `suggestedScaffold` payload returned when a tool is called and no
 * `tokens.config.json` exists. The AI presents this scaffold to the user,
 * writes the files via its native edit/write tools, then calls the original
 * tool again.
 */
export declare function buildSuggestedScaffold(opts: {
    projectRoot: string;
    detectedFramework?: "tailwind-v4" | "tailwind-v3" | "css" | "scss" | "ts";
}): {
    configContent: string;
    directories: string[];
    stylesheetImport: string;
    nextSteps: string;
};
/**
 * Pick the export formats from a loaded config that map to a given runtime
 * format. Used by figma_export_tokens to decide which generated files to
 * write. Returns the list verbatim if the caller passed an explicit format.
 */
export declare function resolveOutputTargets(config: TokensConfig | null, explicitFormat: ExportFormat | undefined): OutputTarget[];
/**
 * Resolve the conflict-resolution strategy. Per-call argument wins over config
 * default, which wins over the global default ("ask").
 */
export declare function resolveConflictStrategy(config: TokensConfig | null, perCall: ConflictResolution | undefined): ConflictResolution;
export {};
//# sourceMappingURL=config.d.ts.map