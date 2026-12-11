---
name: thymer-markdown-mirror
description: Work with local Markdown files synced by Thymer's Markdown Mirror, including YAML frontmatter, ::: blocks, task status markers, inline calculations, project-folder symlinks, and sync conflicts. Use when reading, editing, creating, reorganizing, or troubleshooting local .md files inside a Thymer Markdown Mirror directory. Do not use for generic non-Thymer Markdown files or live MCP/CLI workspace operations.
---

# Thymer Markdown Mirror

Work accurately with Thymer workspaces mirrored to local disk. Assume standard Markdown and Git conventions; this skill covers only Thymer-specific mirror behavior, frontmatter, dialect syntax, and sync constraints.

> **Status note:** Thymer and its docs are in **Beta**. Placing a Markdown Mirror output directory inside cloud-synced folders (Dropbox, iCloud, etc.) is explicitly marked **experimental**.

## Decision Matrix: Markdown Mirror vs. MCP / `thymercli`

Choose the right surface before editing:

| Task | Use Desktop Two-Way Mirror | Use `thymer-mcp-cli` |
|---|---|---|
| Bulk-edit prose, headings, or notes across many pages | **Yes** (fast local file/grep/refactor) | Only if Desktop Mirror is off or browser-only |
| Create/rename/move pages or collections as files | **Yes** (keep `guid:` when moving) | Yes (`page create/move`, `collection create`) |
| Link a Thymer collection into a code repo (symlink/junction) | **Yes** (`ln -s` / `mklink /J` *into* mirror) | No (Script Mode VFS is virtual, not real disk) |
| Run Thymer Query Language filters across collections | No (local grep cannot evaluate Thymer queries) | **Yes** (`search` / `query_records`) |
| Mutate structured properties, schemas, views, or task flags safely | Limited (frontmatter only; easy to misformat) | **Yes** (`property set`, `task flag`, MCP tools) |
| Update plugin JS/CSS/config, themes, or navigate panels | No | **Yes** (`plugin update`, `theme set`, MCP tools) |
| Browser-only user (no Desktop App running) | **No** (`thymercli mdmirror` is one-way only) | **Yes** |

## Two Distinct Mirror Modes (Verify Before Editing)

1. **Desktop App Built-in Markdown Mirror (Two-way capable)**
   - **Where:** Thymer Desktop App only (macOS, Windows, Linux). Runs while the desktop app is open with that workspace selected.
   - **Enable:** **Settings → Markdown Mirror** (or `Cmd/Ctrl+P` → `Markdown Mirror`) → choose an empty **Output Directory** → toggle **`Enable Markdown Mirror`** and **`Enable two-way sync`**.
   - **Without `Enable two-way sync`:** Disk folder is a read-only export; edits do **not** flow back.
   - **Layout:** Clean names without GUID suffixes (`Projects/Launch plan.md`, `Journal/2026-10-10.md`, `_plugin.json`, `files/`, `trashed/`, `.thymer/`).
2. **`thymercli` Local Markdown Export (Strictly One-Way: `Thymer → disk`)**
   - **Where:** `thymercli mdmirror <path>` (one-shot) or `thymercli --markdown-mirror <path>` (periodic, default `30s`).
   - **Layout:** GUID-suffixed names (`My_Workspace-W1a2B3c4/Projects-P5e6F7g8/Launch_plan-R9h0I1j2.md`, `_meta.json`, `plugin.js`, `plugin.json`) with `{#id type=...}` inline annotations.
   - **Hard rule:** Disk edits in a `thymercli` mirror **never sync back** to Thymer. Switch to `thymer-mcp-cli` to write back.

Quick check: if collection/page filenames end in `-<GUID>` and there is no `.thymer/` directory, you are looking at a **one-way `thymercli` export**, not a Desktop two-way mirror.

## Desktop Mirror Filesystem Mapping

```text
My workspace/
  Projects/
    Launch plan.md        # One .md file directly per page (flat, even for sub-pages)
    _plugin.json          # Collection properties & configuration
  Journal/
    2026-10-10.md         # Daily journal notes (YYYY-MM-DD.md)
  files/                  # Uploaded images & attachments
  trashed/                # Pages moved to Trash in Thymer
  .thymer/                # Sync state, logs, conflicts.json — DO NOT TOUCH
```

| Disk Action (Two-Way Enabled) | Effect in Thymer (usually within seconds) |
|---|---|
| Create `<Collection>/New Page.md` (no `guid` needed) | Creates new page; Thymer assigns `guid` on import |
| Edit `.md` body or known frontmatter properties | Syncs as real-time multiplayer ops under your user |
| Rename `Launch plan.md` → `Q4 plan.md` | Renames the page |
| Move `.md` to another collection folder (keep `guid:`) | Moves page; unmatched props become carried-over props |
| Create new top-level folder (not starting with `_` or `.`) | Creates a new collection |
| Rename collection folder | Renames the collection |
| Delete `.md` file | Moves page to Trash (except `Journal/` — auto-restored) |

**Ignored by the mirror:** `.md` files in the mirror root, `.md` files in nested subfolders inside a collection, dotfiles/dotfolders, new folders starting with `_`, unreferenced files sitting in folders, and symlinks placed *inside* the mirror directory.

## Core Frontmatter & Thymer Markdown Conventions

- **Frontmatter (`---`):** Keep `guid:` untouched on existing pages; omit it on brand-new files. Sub-pages are flat files with `Sub-page of: "[Parent](Parent.md)"`.
- **Property serialization:** Define properties and Choice options in Thymer first. Exact disk formatting for every property type is not exhaustively documented — **inspect an existing exported page in that collection** to match exact User, Date & Time, Page Link, or multi-value syntax. Unmatched keys are preserved as *carried-over properties* (not collection columns).
- **Blocks / Callouts:** Fence with `:::` using style `note`, `warning`, `quote`, or `row` (columns; holds plain blocks). Nestable.
- **Task status markers** (start of line, followed by space): `[ ]` open, `[>]` in progress, `[|]` blocked, `[$]` billing/money, `[!]` important, `[?]` discuss, `[^]` alert, `[*]` starred, `[x]` done, `[c]` canceled.
- **Inline calculations:** Backtick code ending with `=` evaluates arithmetic across the page (e.g. `` `hours = 6` ``, `` `total * 1.21 =` ``).

For complete syntax examples, attachment import rules, conflict resolution, and symlink commands, read:
- [references/dialect-and-frontmatter.md](references/dialect-and-frontmatter.md)
- [references/sync-conflicts-and-symlinks.md](references/sync-conflicts-and-symlinks.md)

## Gotchas / Never Do This

- **Never edit, delete, or copy `.thymer/`** across machines. Each computer must run its own desktop mirror.
- **Never copy an existing page's `guid:` into a new file.** Leave `guid` out so Thymer generates a fresh one.
- **Never edit a `thymercli` one-way mirror expecting changes to sync back.** Verify `.thymer/` + Desktop two-way sync first.
- **Never run opinionated Markdown auto-formatters** (Prettier/linters that reflow whitespace or strip unknown text) across mirrored files — they can strip Thymer's round-trip line identities and task states.
- **Never try to restore a deleted page by re-creating its `.md` file** on disk — restore from Trash inside Thymer instead.
- **Never edit Formula property values in frontmatter** — formulas are computed and disk edits to them are silently ignored.
- **Never put symlinks *inside* the mirror folder** or make the mirror root itself a symlink — always symlink *from* your project folder *into* the mirror collection folder.
- **Never treat the mirror as a backup or encrypted store:** deletions sync immediately and mirrored files sit in plaintext on local disk.

## Verification

Before finishing any Markdown Mirror task, verify:
1. **Correct mirror mode:** Confirmed Desktop two-way mirror (`.thymer/` present, `Enable two-way sync` on) for any write task.
2. **Valid placement:** Every created/moved page is a `.md` file **directly** inside a collection folder (not root, not a nested subfolder).
3. **GUID hygiene:** Existing pages retained their original `guid:`; new pages omit `guid:`; no duplicate `guid:` values exist across files.
4. **Property match:** Any frontmatter keys written match existing collection property names/formats observed in sibling `.md` files (or `_plugin.json`).
5. **Conflict check:** After concurrent edits, inspect `.thymer/conflicts.json` (on same-line conflicts, Thymer's version wins and the disk version is saved there).
