/**
 * The Desktop Bridge UI's per-method wrappers (figma-desktop-bridge/ui.html)
 * catch a plugin-side rejection and RESOLVE it as `{ success: false, error }`,
 * so the reply reaches the server as a normal result rather than an error.
 * Tools that didn't check `success` then reported success for writes Figma
 * had refused (e.g. figma_update_variable with a mode id Figma rejects).
 *
 * The connectors call this on every reply and reject when it returns a
 * message, so a refused command is always an error, with any plugin version.
 *
 * EXECUTE_CODE is exempt: its `{ success: false, error }` is the outcome of the
 * caller's script, and figma_execute and the tools built on it read that shape
 * themselves.
 */
export declare function bridgeCommandFailure(method: string, result: unknown): string | null;
//# sourceMappingURL=bridge-result.d.ts.map