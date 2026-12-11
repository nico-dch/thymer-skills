---
name: thymer-plugin-dev
description: Build, test, bundle, and publish Thymer plugins (AppPlugin, CollectionPlugin, DynCollectionPlugin) and themes/vibes. Use when writing plugin JavaScript/CSS, editing thymer-plugin.json or plugin.json manifests, registering custom views, commands, status-bar/sidebar widgets, or running the Thymer Plugin SDK hot-reload and esbuild workflow. Do not use for standalone queries, standalone Formula properties (use thymer-queries-collections), or local Markdown Mirror edits.
---

# Thymer Plugin Development

Author, test, bundle, and publish Thymer plugins and themes/vibes with full lifecycle safety and exact SDK API compliance.

> **Status note:** Thymer and the Plugin SDK (`github.com/thymerapp/thymer-plugin-sdk`) are in **Beta**. Check `types.d.ts` matching your app version. `record.getAsMarkdown({ experimental: true })` is **experimental**; `this.window` (`DesktopWindowAPI`) is **Desktop App only**.

## 1. Choose the Base Class

Define a class named `Plugin` extending one of three global base classes:

| Base Class | Manifest `type` | Use When | Exclusive APIs |
|---|---|---|---|
| **`AppPlugin`** | `"global"` | Workspace-wide commands, status bar items, sidebar items/widgets, custom panels, themes/vibes, global event listeners | `getGuid()`, `getWorkspaceGuid()` |
| **`CollectionPlugin`** | `"collection"` | Single collection: formulas, custom property renderers/sorts/choices, custom views, board/table/gallery/calendar hooks, collection sidebar widget/nav buttons | `this.collection` (`PluginCollectionAPI`), `this.properties`, `this.views`, `customizeRecordTitle`, `customizeSidebarItems`, `setSidebarWidget`, `addCollectionNavigationButton` |
| **`DynCollectionPlugin`** | *(dynamic collection)* | Cross-collection Dynamic Collection: formulas, custom views, and render hooks over multiple source collections | `this.collection` (`PluginDynamicCollectionAPI` — `getAllRecords(viewNameOrGuid)`), `this.properties`, `this.views` |

Shared across all three: `this.ui`, `this.data`, `this.events`, `this.ws`, `this.window` (desktop-only), `getConfiguration()`, `onLoad()`, `onUnload()`, `onProtocolAction(action)`.

## 2. Lifecycle & Cleanup Contract

1. **NEVER override `constructor`.** Put all initialization inside `onLoad()`.
2. **Clean up everything in `onUnload()`.** Hot reload calls `onUnload()` → `onLoad()` repeatedly; leaked timers, DOM listeners, or UI handles degrade Thymer:
   - Clear `setInterval` / `setTimeout` and DOM listeners.
   - Unsubscribe event handlers via `this.events.off(handlerId)`.
   - Call `.remove()` on handles returned by `addCommandPaletteCommand`, `addStatusBarItem`, `addSidebarItem`, `addSidebarWidget`, `setSidebarWidget`; call the unregister function returned by `registerVibe` (auto-cleaned on destroy, explicit cleanup preferred).
3. **Custom views (`this.views.register`):** Clean up caches/DOM in `onDestroy()`, and guard async callbacks with `if (viewContext.isDestroyed()) return;`.
4. **Syncer reloads:** Recompute derived state in both `onLoad()` and `this.events.on("reload", () => ...)`.

## 3. Two Manifests: `thymer-plugin.json` vs. `plugin.json`

- **`thymer-plugin.json`** (Package manifest for `Install from URL` & `Check for updates`):
  - Required: `id` (stable, starts with author name, `[a-z0-9._-]`), `name`, `author`, `version` (strict 3-part `X.Y.Z`, **no** prerelease/build suffix; bump on every release), `type` (`"global"` | `"collection"`), `files` (`config` required; `js` & `css` optional — point `files.js` to `"dist/plugin.js"` when publishing an SDK-bundled plugin).
  - Optional: `description`, `homepage`, `screenshot`.
  - **Hard size limits:** Manifest `256 KiB`; combined `js` + `css` + `config` `5 MiB`; `css` `1 MiB`; `config` `1 MiB`.
- **`plugin.json`** (Runtime `PluginConfiguration`): `ver`, `name`, `icon`, `description`, `fields`, `views`, `managed`, `custom` (defaults only — no secrets), etc.

## 4. SDK Workflow vs. Manual Paste-in vs. CLI

| Mode | When to Use | Key Rules |
|---|---|---|
| **SDK (`thymer-plugin-sdk`)** | Multi-file JS, npm packages, CSS/image imports, TypeScript checking (`jsconfig.json` `checkJs: true`), live hot reload | `npm run dev` bundles via `esbuild` (`format: 'iife'`, `globalName: 'plugins'`, `keepNames: true`) and pushes via Chrome CDP (`--remote-debugging-port=9222`) when **Enable Plugin Hot Reload** is on. `npm run build` outputs `dist/plugin.js` (no sourcemaps). |
| **Manual Paste-in** | Small self-contained plugin pasted into **Custom Code** (**Settings → Plugins** or **Collection Settings… → Edit Code**) | **No `import` statements allowed.** Write plain `class Plugin extends ...` (note: self-contained `export class Plugin` is also accepted by Thymer's loader, but plain `class Plugin` is safest for paste-in). Preview → Save. |
| **CLI Deploy (`thymercli`)** | Scripted/agent updates to an existing plugin | `thymercli plugin update code <name> --file dist/plugin.js` (also `config` and `css`). |

## 5. Safe UI / DOM Rules & Platform Guards

- **Prevent XSS:** Use text-safe APIs (`label`, `message`, `textContent`, `this.ui.createButton`, `this.ui.createIcon`, `this.ui.createDropdown`) for any user-entered text. Only pass HTML you construct yourself to `this.ui.$html()`, `htmlLabel`, `messageHTML`, or `record.createArtifact()`, escaping all dynamic strings with `this.ui.htmlEscape(str)`.
- **Scoped CSS:** Inject styles with `this.ui.injectCSS(...)` (or `files.css`). Scope collection CSS with `[data-plugin="CollectionName"]`.
- **Desktop guard:** Check `if (this.window)` before calling `DesktopWindowAPI` methods (`focus`, `maximize`, etc.) — `this.window` exists only in the Desktop App.

## 6. Starter Templates & Deep References

Copy and adapt a working, schema-valid scaffold before writing from scratch:
- Global plugin: [templates/app-plugin/plugin.js](templates/app-plugin/plugin.js), [plugin.json](templates/app-plugin/plugin.json), [thymer-plugin.json](templates/app-plugin/thymer-plugin.json)
- Collection plugin (formula + custom view): [templates/collection-plugin/plugin.js](templates/collection-plugin/plugin.js), [plugin.json](templates/collection-plugin/plugin.json), [thymer-plugin.json](templates/collection-plugin/thymer-plugin.json)
- Dynamic Collection plugin: [templates/dyn-collection-plugin/plugin.js](templates/dyn-collection-plugin/plugin.js), [plugin.json](templates/dyn-collection-plugin/plugin.json)

Read exact schemas and verified `types.d.ts` signatures in:
- [references/manifests-and-config.md](references/manifests-and-config.md)
- [references/api-data-and-events.md](references/api-data-and-events.md)
- [references/api-ui-views-and-window.md](references/api-ui-views-and-window.md)
- [references/sdk-workflow-and-publishing.md](references/sdk-workflow-and-publishing.md)

## Gotchas / Never Do This

- **Never override `constructor()`** on `Plugin` — always initialize in `onLoad()`.
- **Never embed API keys or secrets** in plugin code or `plugin.json`: plugins are **not sandboxed**, run with full user permissions, and their code/config is readable by every workspace member.
- **Never use `import` in direct paste-in code** — bundle to `dist/plugin.js` with `esbuild` (`keepNames: true` so class name `"Plugin"` survives minification).
- **Never use prerelease suffixes in `thymer-plugin.json` `version`** (e.g. `1.0.0-beta.1` is invalid; use `1.0.0`).
- **Never forget `onUnload()` / `onDestroy()` cleanup** or `viewContext.isDestroyed()` checks around async work.
- **Never call `this.data.createNewRecord()` from an `AppPlugin` or `DynCollectionPlugin`** (returns `null` — use `targetCollection.createRecord(title)` instead).
- **Never call `lineItem.delete()` on a line item that still has children** (returns `false` — delete or move children first).
- **Recovery:** If a broken plugin prevents loading, open Thymer in **Safe Mode** (`?safe_mode=yes`, plugin error notice link, or `your-account.thymer.com/diag.html`).

## Verification

Before delivering any plugin, verify:
1. **Class & lifecycle:** Class is named `Plugin`, extends the right base class, has no `constructor`, and releases every timer/listener/UI handle in `onUnload()` (plus `onDestroy()` for custom views).
2. **Manifest validity:** `thymer-plugin.json` has all required keys, 3-part `version`, valid `type`, `files.config`, and respects size limits (`256 KiB` / `5 MiB` / `1 MiB`); `plugin.json` has unique field/view IDs and `custom: {}` with no secrets.
3. **API grounding:** Every `this.*`, `record.*`, `prop.*`, and `lineItem.*` call matches `references/api-*.md`; `this.window` calls are guarded; user text is escaped or passed to text APIs.
4. **Build/paste readiness:** Direct paste-in code has zero `import` statements; SDK plugins build cleanly via `npm run build` (`dist/plugin.js`).
