# `thymercli` Commands & Flags Reference

Primary sources: `https://thymer.com/mcp`, `https://thymer.com/docs/ai-agents-and-cli/the-cli`, `https://github.com/thymerapp/thymercli` (`main.go`, `cmd_*.go`, `repl.go`, `context.go`).

> Note: Cobra's root command `Use` is `"thymer"`, so `--help` output prints `thymer`. No environment variables are read by `thymercli`; all configuration uses CLI flags and `<UserConfigDir>/thymer/context.json`.

## 1. Global / Persistent Flags

| Flag | Type | Default | Description |
|---|---|---|---|
| `-p`, `--port` | `int` | `13100` | MCP HTTP server port (`http://127.0.0.1:<port>/mcp`) |
| `-w`, `--workspace` | `string` | `""` | Workspace GUID or name |
| `-c`, `--collection` | `string` | `""` | Collection GUID or name |
| `--json` | `bool` | `false` | Raw JSON output (`page show` & `journal` switch to structured data with line GUIDs, types, meta, attachments) |
| `-v`, `--verbose` | `bool` | `false` | Verbose output / logging |
| `-q`, `--quiet` | `bool` | `false` | Suppress decorative output |
| `--no-color` | `bool` | `false` | Disable terminal colors |

## 2. Server, Proxy & Context Commands

- `thymercli` / `thymercli mcp` — Start HTTP MCP server (`127.0.0.1:13100`), WebSocket server (`127.0.0.1:13101`), optional continuous one-way mirror, and interactive REPL:
  - `--ws-port <int>` (default `13101`): WebSocket port for browser connection
  - `--markdown-mirror <dir>`: Continuously sync one-way markdown export to `<dir>`
  - `--markdown-mirror-interval <int>` (default `30`): Seconds between mirror syncs
  - `--no-repl`: Run headless without interactive REPL
- `thymercli stdio` — Stdio-to-HTTP JSON-RPC proxy (verifies server via `ping`, forwards stdin/stdout to `http://127.0.0.1:<port>/mcp`).
- `thymercli status` — Show server status and connected organizations.
- `thymercli version` — Print CLI version.
- `thymercli use workspace <guid|name>` / `thymercli use collection <guid|name>` — Save default context to `<UserConfigDir>/thymer/context.json`.
- `thymercli context` / `thymercli context clear` — Show or clear stored context.
- **Interactive REPL built-ins:** `exit`, `quit`, `clear`, `logo`, `help`, plus all subcommands (history saved in `<UserConfigDir>/thymer/history`).

## 3. Workspace & Collection Commands

### Workspaces (aliases: `workspaces`, `ws`)
- `workspace list`
- `workspace show [guid|name]`

### Collections (aliases: `collections`, `cols`; bare `collection` runs `list`)
- `collection list`
- `collection show <guid|name>`
- `collection create <name>`
- `collection trash <guid|name>`
- `collection navigate <guid|name> [--view <guid|name>]`

## 4. Page, Line & Task Commands

### Pages (alias: `pages`; bare `page` runs `list`)
- `page list [--limit <int>]`
- `page show <guid|name>` (add `--json` for `format: "structured"`)
- `page create <title>`
- `page insert <page-guid>`
  - `--type <string>` (default `"text"`: `text`, `heading`, `task`, `hr`, `ascii-banner`, `ulist`, `olist`, `quote`, `block`, etc.)
  - `--content <string>` (**disallowed** for `--type block` and `--type hr`)
  - `--after <lineitem-guid>`
  - `--parent <lineitem-guid>`
  - `--banner-style <flames|outline>` (for `ascii-banner`)
  - `--heading-size <1-6>` (for `heading`)
- `page add <page-guid> [markdown...]` — Append markdown (reads stdin when piped)
- `page move <guid>... --to <collection>` (`--to` required)
- `page navigate <guid>`
- `page trash <guid>`
- `page untrash <guid>`

### Lines & Task Shortcuts (aliases: `lineitem`, `lines`)
- `line edit <guid>` — At least one of: `--content <string>`, `--banner-style <string>`, `--heading-size <int>`
- `line delete <guid>`
- `line move <guid> [--after <guid>] [--parent <guid>]`
- `line flag <guid> <flag>` — Documented flags: `done`, `started`, `blocked`, `important`, `discuss`, `alert`, `starred`, or `none` (clear)
- `line done <guid>`
- `task done <guid>` — Top-level alias for `line done`
- `task flag <guid> <flag>` — Top-level alias for `line flag`

## 5. Properties, Journal & Search

### Properties (aliases: `properties`, `props`)
- `property list`
- `property get <page-guid> [property-name]`
- `property set <page-guid> Key=Value [Key=Value...]`

### Journal
- `journal [YYYY-MM-DD] [--user <guid|name>]` — Defaults to today; add `--json` for structured output
- `journal add [YYYY-MM-DD] <markdown>` — Appends markdown (reads stdin when piped)
- `journal navigate [YYYY-MM-DD]`

### Search
- `search <query> [--limit <int>]` — Default `--limit 50`; uses full Thymer Query Language

## 6. Plugins, Themes, Mirror, Script Mode & Export

### Plugins (alias: `plugins`)
- `plugin list`
- `plugin show <guid|name>`
- `plugin update code <guid|name> [--file <path>]` (or stdin)
- `plugin update config <guid|name> [--file <path>]` (or stdin; validates JSON)
- `plugin update css <guid|name> [--file <path>]` (or stdin)

### Themes
- `theme list`
- `theme get`
- `theme set <name>`

### One-Way Markdown Export
- `mdmirror <path>` — One-shot one-way sync (`Thymer → disk`). Docs also show `--markdown-mirror-interval <seconds>`.

### Added in Prebuilt Binary `0.4.0` / Docs (Not in GitHub `0.3.0` Source)
- `run '<shell-command>'` — Execute a shell command on the workspace's virtual filesystem (Script Mode VFS), e.g. `thymercli run 'ls /thymer'`.
- `export decrypt --in backup.zip --out plain.zip` / `export encrypt` — Decrypt or encrypt a Full Data Export ZIP backup.

## 7. Build from Source / Prebuilt Binaries

- Build from source (`github.com/thymerapp/thymercli`): `go build -o thymercli .`
- Prebuilt zero-dependency binaries (macOS arm64/amd64, Linux amd64/arm64, Windows amd64) are hosted at `https://thymer.com/mcp`.
