---
name: thymer-mcp-cli
description: Connect AI agents to Thymer's MCP server and operate live workspaces with thymercli or MCP tools. Use when configuring MCP clients, managing workspace access levels, running thymercli commands, or programmatically querying and mutating Thymer collections, records, properties, line items, tasks, journals, themes, or plugins. Do not use for direct local file edits in a Desktop Markdown Mirror.
---

# Thymer MCP & CLI (`thymercli`)

Operate live Thymer workspaces via the built-in MCP server or the standalone `thymercli` Go binary.

> **Status note:** Thymer MCP and `thymercli` are in **Beta**. Prebuilt `0.4.0` binaries add `run` (Script Mode VFS) and `export decrypt` / `export encrypt` beyond the `0.3.0` public GitHub source.

## Decision Matrix: MCP / `thymercli` vs. Markdown Mirror

| Task | Use `thymer-mcp-cli` | Use `thymer-markdown-mirror` |
|---|---|---|
| Search/query across collections with Thymer Query Language | **Yes** (`search`, `query_records`) | No |
| Read/write typed collection properties or inspect schema | **Yes** (`property get/set`, `get_collection_schema`) | Limited (frontmatter only) |
| Set task status flags (`done`, `started`, `blocked`, etc.) | **Yes** (`task flag`, `set_task_status`) | Risky if formatting strips annotations |
| Append to Journal, create/move line items, navigate UI | **Yes** (`journal add`, `line *`, `page navigate`) | No UI navigation |
| Update plugin JS / `plugin.json` / CSS from terminal | **Yes** (`plugin update code\|config\|css`) | No |
| Decrypt/encrypt Full Data Export ZIP backups | **Yes** (`export decrypt` / `export encrypt`) | No |
| Bulk-edit long prose across many notes or symlink into a Git repo | Slower (per-line/page RPC calls) | **Yes** (Desktop Two-Way Mirror) |

## Connection Architecture

1. **Thymer Desktop App (Built-in MCP Server):**
   - Enable in **Settings → MCP (AI Agents)** → **Connect**.
   - Listens natively on **`http://127.0.0.1:13100/mcp`** (Streamable HTTP). No separate `thymercli` server process is needed for HTTP MCP clients.
   - **Rule:** Run only **one** MCP server on port `13100` at a time (either Desktop App or `thymercli`).
2. **Browser Mode (`thymercli` WebSocket Bridge):**
   - Run `thymercli` (interactive REPL) or `thymercli --no-repl` (headless daemon).
   - Serves MCP HTTP on `http://127.0.0.1:13100` (accepts both `/` and `/mcp`) and internal WebSocket on `ws://127.0.0.1:13101/ws` (`--ws-port`).
   - In Thymer web app: **Settings → MCP (AI Agents)** → **Connect** (no browser extension required).
3. **Stdio-Only Clients (e.g., Claude Desktop):**
   - Start Desktop MCP or `thymercli` first, then configure the client to invoke `thymercli stdio` (forwards stdin/stdout JSON-RPC to `http://127.0.0.1:<port>/mcp`).

All traffic stays strictly local on `127.0.0.1`. Target workspaces must be open/active in Thymer. Multiple orgs (`personal.thymer.com`, `work.thymer.com`) can connect simultaneously; `thymercli` injects an optional `organization` argument into forwarded MCP tools.

## Access Levels & MCP Modes

Configure in **Settings → MCP (AI Agents)** (or `Cmd/Ctrl+P` → `MCP`):

- **Per-workspace access (`mcp_access`):**
  - `Off` (**default** for every workspace, including newly created ones) — no data exposed.
  - `Read Only` — read/search allowed; mutations rejected.
  - `Read & Write` — full read/write access (mutations appear under your user).
- **MCP Modes** (refresh the client's tool list after switching):
  - **Tool Mode:** Exposes 60+ individual MCP tools (`search`, `list_records`, `update_record_property`, `set_task_status`, `update_plugin_code`, etc.).
  - **Script Mode:** Exposes a bash-style shell over a virtual workspace filesystem (`thymercli run 'ls /thymer'`). Virtual paths exist only inside that shell, not on real disk.

## Essential `thymercli` Workflows

### Global Flags & Persistent Context
- `-p, --port <int>` (default `13100`), `-w, --workspace <guid|name>`, `-c, --collection <guid|name>`
- `--json` (raw JSON; on `page show` and `journal`, returns structured line item GUIDs, types, meta, and attachments)
- `-v, --verbose`, `-q, --quiet`, `--no-color`
- Persist context across invocations (`<UserConfigDir>/thymer/context.json`):
  ```bash
  thymercli use workspace "My Workspace"
  thymercli use collection "Projects"
  thymercli context
  ```

### Common One-Shot Operations
```bash
# 1. Inspect connection & access levels
thymercli status
thymercli workspace list

# 2. Search with Thymer Query Language
thymercli search '@todo @overdue' --limit 25

# 3. Read structured page (to get line item GUIDs) & update properties
thymercli page show <page-guid> --json
thymercli property set <page-guid> Status="In progress" Owner="Ada"

# 4. Insert content & toggle task flags
thymercli page insert <page-guid> --type task --content "Ship release notes"
printf '## Notes\n- Ready\n' | thymercli page add <page-guid>
thymercli task flag <line-guid> started
thymercli task done <line-guid>

# 5. Journal & Plugin code deployment
thymercli journal add "Reviewed PR #42"
thymercli plugin update code "My Plugin" --file dist/plugin.js
thymercli plugin update config "My Plugin" --file plugin.json
```

For exhaustive CLI flags/subcommands, the 60+ MCP tool catalog, and client config snippets (Claude Code, Claude Desktop, Cursor, Codex, Gemini CLI, VS Code), read:
- [references/cli-commands.md](references/cli-commands.md)
- [references/mcp-tools-and-clients.md](references/mcp-tools-and-clients.md)

## Gotchas / Never Do This

- **Never assume a workspace is writable:** New workspaces default to `Off`. Always check `thymercli status` / `list_workspaces` (`mcp_access`) first.
- **Never run both Desktop MCP and `thymercli` server on port `13100`:** Stop one or change `-p`/`--port`.
- **Never rely on environment variables for `thymercli`:** Zero env vars are supported; pass flags (`-p`, `-w`, `-c`) or set `thymercli use`.
- **Never pass `--content` to `page insert` with `--type block` or `--type hr`:** The CLI explicitly rejects `--content` for those types.
- **Never confuse CLI task flags with Plugin API enum names:** `line flag` / `task flag` documents `done`, `started`, `blocked`, `important`, `discuss`, `alert`, `starred`, `none` (whereas `PluginTaskStatus` uses `waiting`, `billable`, `canceled`; inspect live MCP `tools/list` for `set_task_status` enum values before passing other states).
- **Never assume `thymercli mdmirror` / `--markdown-mirror` syncs edits back:** It is strictly one-way (`Thymer → disk`).
- **Never mistake Script Mode paths (`/thymer/...`) for real local filesystem paths:** For real disk files, use Desktop Markdown Mirror.

## Verification

Before finishing any MCP/CLI task, verify:
1. **Connectivity & permission:** Confirmed `thymercli status` (or MCP `get_version` / `list_workspaces`) shows the target org/workspace connected with `Read Only` (reads) or `Read & Write` (writes).
2. **Exact IDs:** Used `--json` or `list_collections`/`list_records` to verify exact GUIDs/property names before mutating.
3. **Post-write readback:** Confirmed mutations via `property get`, `page show <guid> --json`, or `plugin show <name>`.
