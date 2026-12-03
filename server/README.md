# figma-console-mcp (local only)

Local copy of figma-console-mcp 2.1.1 (MIT licence, see LICENSE) with the Southleft references removed.

## What changed from the npm package

- Desktop Bridge plugin: the patched version without Cloud Mode (same files as the repo root).
- `$schema` values in generated token files point to local ids instead of southleft.com.
- Removed the Southleft links from the scaffolder text and from one install hint.
- `package.json`: renamed to `figma-console-mcp-local`, marked private, removed the repository link.
- Removed source maps. The Cloudflare build was never part of the npm package.
- `FIGMA_ALLOW_REST=1` is now required, as well as the token, before the server calls `api.figma.com`. See the root README for what that means for each tool.

## Run

```
npm install --omit=dev
node dist/local.js
```

Print the plugin path with `node dist/local.js --print-path`.
