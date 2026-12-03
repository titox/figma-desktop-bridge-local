# Figma Desktop Bridge (local only)

Copy of the Figma Desktop Bridge plugin from [southleft/figma-console-mcp](https://github.com/southleft/figma-console-mcp) (v2.1.1, MIT licence) with all Cloud Mode code removed.

## What changed

- `manifest.json`: removed `figma-console-mcp.southleft.com` (HTTPS and WSS) from `allowedDomains` and `devAllowedDomains`. The plugin can only reach `localhost`.
- `ui.html`: removed the cloud pairing panel, its styles, the relay WebSocket, the retry logic and the hooks into the connection pool.
- `code.js`: removed the saved pairing code (`clientStorage`) and the message that restored it.

The diffs are in `patches/`.

## Use

In Figma desktop: Plugins, Development, Import plugin from manifest, and pick `manifest.json` from this folder. Run the MCP server locally (`npx figma-console-mcp`).

If you use the official npm server instead of `server/`, import from here, not from `~/.figma-console-mcp/plugin/`. The official server rewrites that folder with the official plugin (cloud included) each time it starts.

## Notes

- This copy does not get upstream updates. Compare with upstream when you update the MCP server.
- The plugin keeps the same id as the official one. If you paired Cloud Mode before, the old code may still sit in Figma's storage for that id, but this version never reads it.
- The MCP server itself was not modified.

## Server

`server/` holds the MCP server (figma-console-mcp 2.1.1 from npm) with the Southleft references removed. See `server/README.md`. Its bundled plugin is the same patched plugin as this folder, so the server copies the patched version to `~/.figma-console-mcp/plugin/` on start.

## Figma token (optional)

You do not need a Figma token. Without one the server only talks to `localhost` and never contacts `api.figma.com`.

In this build a token on its own does nothing. The Figma REST API is used only when you set both variables:

```
FIGMA_ACCESS_TOKEN=figd_...
FIGMA_ALLOW_REST=1
```

If the token is set but `FIGMA_ALLOW_REST=1` is not, tools that need the REST API return an error and no request leaves your machine. Tested with a stubbed `fetch`: no token gives 0 requests, token only gives 0 requests, token plus switch gives 1.

### What works without a token

Everything that goes through the plugin, with the plugin open in Figma:

- "Create a button with auto layout and bind the colour variables."
- "Change the corner radius of every button in this frame to 8."
- "Take a screenshot of the selected frame."
- "Run the accessibility lint on this screen."
- "List the variables in the Colors collection and their modes."
- "Build a FigJam board with this flow."

### What needs the token

- Comments: read, post and delete.
- Version history: list versions, compare, changelog, blame, open an old version.
- Library analytics (also needs an Enterprise plan).
- Library tools: components and variables by key, importing variables from another library.
- `figma_get_file_data` and `figma_get_component_image`.

Examples:

- "List the unresolved comments in this file."
- "What changed since Monday's version?"
- "Import the variables from the team library into this file."
- "Give me the rendered image of this component."

Some tools are in between, for example `figma_get_styles`, the design system kit and the adherence audits. They use the REST API for part of their work. Try them without a token first. When one needs it, the error says so.

### Toolsets

By default the server exposes only the core tools. Comments and version history sit in the `docs` toolset and library analytics in `parity`. To enable them set `FIGMA_TOOLSETS`, for example `FIGMA_TOOLSETS=docs,parity`, or `all` for everything. They still need the token and the switch above.

