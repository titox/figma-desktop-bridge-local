/**
 * Zod schemas for the figma_export_tokens and figma_import_tokens MCP tools.
 *
 * Kept in a dedicated file because they're the AI-facing surface of the token
 * sync engine — the descriptions matter for prompt comprehension, and they
 * need to stay in sync with `src/core/tokens/types.ts` (the internal model).
 */
import { z } from "zod";
/**
 * Output format enum mirrors `ExportFormat` from `./types.ts`. Listed in the
 * same priority order — DTCG and Tokens Studio first as the canonical JSON
 * outputs, then CSS-family formats, then code modules, then back-compat.
 */
export declare const ExportFormatSchema: z.ZodEnum<{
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
export declare const ImportFormatSchema: z.ZodEnum<{
    "tailwind-v4": "tailwind-v4";
    scss: "scss";
    dtcg: "dtcg";
    "tokens-studio": "tokens-studio";
    "css-vars": "css-vars";
    "json-flat": "json-flat";
    "json-nested": "json-nested";
    "style-dictionary-v3": "style-dictionary-v3";
    auto: "auto";
    "tailwind-v3-config": "tailwind-v3-config";
}>;
export declare const SyncStrategySchema: z.ZodEnum<{
    replace: "replace";
    merge: "merge";
    "dry-run": "dry-run";
}>;
export declare const ConflictResolutionSchema: z.ZodEnum<{
    ask: "ask";
    "figma-wins": "figma-wins";
    "code-wins": "code-wins";
    skip: "skip";
}>;
/**
 * Schema for figma_export_tokens. Most fields are optional — the typical call
 * is zero-arg, picking everything up from `tokens.config.json` autodiscovery.
 */
export declare const ExportTokensInputSchema: z.ZodObject<{
    scope: z.ZodOptional<z.ZodEnum<{
        collection: "collection";
        file: "file";
    }>>;
    collectionIds: z.ZodOptional<z.ZodArray<z.ZodString>>;
    modes: z.ZodOptional<z.ZodUnion<readonly [z.ZodArray<z.ZodString>, z.ZodLiteral<"all">]>>;
    format: z.ZodOptional<z.ZodEnum<{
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
    }>>;
    outputPath: z.ZodOptional<z.ZodString>;
    configPath: z.ZodOptional<z.ZodString>;
    strategy: z.ZodOptional<z.ZodEnum<{
        replace: "replace";
        merge: "merge";
        "dry-run": "dry-run";
    }>>;
    prefix: z.ZodOptional<z.ZodString>;
    resolveAliases: z.ZodOptional<z.ZodBoolean>;
    splitByMode: z.ZodOptional<z.ZodBoolean>;
    splitByCollection: z.ZodOptional<z.ZodBoolean>;
    dtcgDialect: z.ZodOptional<z.ZodEnum<{
        legacy: "legacy";
        2025: "2025";
    }>>;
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
}, z.core.$strip>;
export type ExportTokensInput = z.infer<typeof ExportTokensInputSchema>;
/**
 * Schema for figma_import_tokens. Mirrors export's shape on the inverse
 * direction: instead of producing files, this consumes payloads or files and
 * pushes the diff to Figma.
 */
export declare const ImportTokensInputSchema: z.ZodObject<{
    format: z.ZodOptional<z.ZodEnum<{
        "tailwind-v4": "tailwind-v4";
        scss: "scss";
        dtcg: "dtcg";
        "tokens-studio": "tokens-studio";
        "css-vars": "css-vars";
        "json-flat": "json-flat";
        "json-nested": "json-nested";
        "style-dictionary-v3": "style-dictionary-v3";
        auto: "auto";
        "tailwind-v3-config": "tailwind-v3-config";
    }>>;
    payload: z.ZodOptional<z.ZodString>;
    files: z.ZodOptional<z.ZodArray<z.ZodObject<{
        path: z.ZodString;
        content: z.ZodString;
    }, z.core.$strip>>>;
    configPath: z.ZodOptional<z.ZodString>;
    strategy: z.ZodOptional<z.ZodEnum<{
        replace: "replace";
        merge: "merge";
        "dry-run": "dry-run";
    }>>;
    collectionMapping: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    modeMapping: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    prefix: z.ZodOptional<z.ZodString>;
    onConflict: z.ZodOptional<z.ZodEnum<{
        ask: "ask";
        "figma-wins": "figma-wins";
        "code-wins": "code-wins";
        skip: "skip";
    }>>;
    dryRun: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
export type ImportTokensInput = z.infer<typeof ImportTokensInputSchema>;
//# sourceMappingURL=schemas.d.ts.map