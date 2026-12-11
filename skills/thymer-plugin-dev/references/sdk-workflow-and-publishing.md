# Thymer Plugin SDK Workflow, Bundling, Publishing & Safe Mode

Primary sources: `https://thymer.com/docs/plugins/developing-with-the-sdk`, `https://thymer.com/plugins`, `https://thymer.com/docs/help/troubleshooting`, `github.com/thymerapp/thymer-plugin-sdk` (`README.md`, `package.json`, `dev.js`, `jsconfig.json`).

## 1. Local SDK Setup & Hot Reload

```bash
git clone https://github.com/thymerapp/thymer-plugin-sdk.git
cd thymer-plugin-sdk
npm install
```

### Scripts (`package.json`)
- `npm run dev` (`node dev.js`): Bundles `plugin.js` → `dist/plugin.js` with inline sourcemaps, watches `dist/plugin.js` and `plugin.json` via `chokidar`, and hot-reloads over Chrome DevTools Protocol (CDP).
- `npm run dev:verbose` (`node dev.js --print-code`): Same as `dev`, printing bundled JS and JSON config.
- `npm run build` (`node dev.js --once`): One-shot production bundle to `dist/plugin.js` without sourcemaps.

### `esbuild` Settings (`dev.js`)
- `bundle: true`, `format: 'iife'`, `globalName: 'plugins'`, `keepNames: true` (**critical** — preserves class name `"Plugin"`), `sourcemap: once ? false : 'inline'`, `outfile: 'dist/plugin.js'`.
- Asset loaders: `.css` → `'text'`; `.png`, `.avif`, `.svg`, `.jpg`, `.jpeg`, `.gif` → `'dataurl'` (typed via `asset-types.d.ts`).
- Editor type checking (`jsconfig.json`): `"checkJs": true`, `"allowJs": true`, `"strict": true`, `"target": "ES2022"`, `"module": "Node16"`.

### Enabling Chrome CDP Hot Reload
1. Launch Chrome/Edge with remote debugging:
   ```bash
   chrome --remote-debugging-port=9222 --user-data-dir=/tmp/thymer-dev --no-first-run https://myaccount.thymer.com
   ```
2. In Thymer: `Cmd/Ctrl+P` → **Plugins** → open plugin's **Edit Code** → **Developer Tools** tab → **Enable Plugin Hot Reload**.
3. Run `npm run dev`. `dev.js` pings `window.debugPing()` (`{ answer: "pong", hotReloadEnabled: true }`) and pushes updates via `window.refreshPlugin(codeWithSourceURL, jsonConfStr)`.
4. **Gotchas:**
   - Close Chrome DevTools inside the debug window if CDP fails to connect.
   - Hot reload is a **temporary preview** stored in `localStorage` (subject to a few-MB browser quota) — save in Thymer's source editor to persist to the workspace.

## 2. Manual Paste-in vs. Bundled vs. CLI

- **Direct Paste-in:** Paste self-contained JS (no `import` statements) into **Custom Code** and `plugin.json` into **Configuration**, then click **Preview → Save**.
  - Global plugins: **Settings → Plugins → Manage Plugins → Global Plugins → Add plugin → Create a plugin**.
  - Collection plugins: **Collection Settings… → Edit Code**.
- **SDK Production Paste-in:** Run `npm run build`, then paste `dist/plugin.js` + `plugin.json` into Custom Code / Configuration (or reference `"js": "dist/plugin.js"` in `thymer-plugin.json`).
- **CLI Deploy:**
  ```bash
  thymercli plugin update code "My Plugin" --file dist/plugin.js
  thymercli plugin update config "My Plugin" --file plugin.json
  thymercli plugin update css "My Plugin" --file plugin.css
  ```

## 3. Publishing, Install URLs & Update Semantics

### Supported `Install from URL` Targets
1. Public GitHub repo root URL (`https://github.com/author/plugin`) — looks for `thymer-plugin.json` on default branch (falls back to `plugin.json` + `plugin.js` + optional `plugin.css`, without update checks until `thymer-plugin.json` is added).
2. GitHub folder URL containing `thymer-plugin.json` (`https://github.com/author/plugins/tree/main/my-plugin`).
3. Direct GitHub file URL to `thymer-plugin.json`.
4. Any direct HTTPS URL to the manifest on a host allowing CORS.

### Install & Update Rules
- **Workspace admins only.** Installing always creates a **new** global plugin or collection; it never modifies an existing collection.
- **Check for updates** works only for plugins installed from a URL/manifest (not manually pasted plugins). Never auto-installs: shows review UI, merges config preserving local overrides on conflict, warns before overwriting locally edited JS/CSS, and preserves existing collection records.
- Pinning an install URL to a commit SHA or tag keeps that install pinned to that release.
- Directory submission: email the `thymer-plugin.json` link to `team@thymer.com`.

## 4. Security & Safe Mode Recovery

- **Unsandboxed execution:** Plugins run in the signed-in app with the user's full workspace access, and their code + configuration live in the workspace readable by all workspace members. Never store API keys or secrets in code or published `plugin.json`.
- **Execution timing:** `Load Plugin` only reads the manifest; confirming **Install** / **Update** or clicking **Preview** runs code. **Discard** reverts code/config, but data mutations already executed persist.
- **Safe Mode:** Disables all plugins, custom keyboard shortcuts, and themes, and pauses Markdown Mirror. Trigger via:
  1. Appending `?safe_mode=yes` to the browser URL.
  2. Clicking **Safe Mode** on a plugin load-failure notice.
  3. Clicking **Reload Thymer in Safe Mode** at `your-account.thymer.com/diag.html` (or desktop account menu → **Troubleshoot…**).
  - While in Safe Mode, saving a single plugin in its code editor runs **only that plugin** for isolated debugging.
