# Thymer MCP Tool Catalog & Client Configurations

Primary sources: `https://thymer.com/mcp`, `https://thymer.com/docs/ai-agents-and-cli/connect-an-ai-agent-with-mcp`, `https://github.com/thymerapp/thymercli` (`cmd_mcp.go`, `blob_handler.go`).

## 1. HTTP Endpoints & Transport

- **Streamable HTTP:** `POST /` and `POST /mcp` (JSON-RPC 2.0: `initialize`, `notifications/initialized`, `tools/list`, `tools/call`, `ping`; returns `MCP-Session-Id`), `GET /` and `GET /mcp` (SSE stream), `DELETE /` and `DELETE /mcp`.
- **Blob transfer endpoints (`thymercli`):**
  - `GET /blob/download?workspace=<ws>&blob=<guid>`
  - `POST /blob/upload?workspace=<ws>&filename=<name>&mime_type=<type>`
- **Multi-org routing:** `thymercli` automatically injects an optional `"organization"` string parameter on every forwarded app tool.

## 2. Built-in `thymercli` Tools

| Tool | Description | Parameters |
|---|---|---|
| `get_version` | CLI version and connected organizations | `{}` |
| `list_connected_organizations` | List all currently connected Thymer orgs | `{}` |
| `fetch_markdown_files` | Trigger immediate one-way mirror sync and return directory path (requires `--markdown-mirror <dir>`) | `{}` |

## 3. Thymer App MCP Tools (Tool Mode)

Full JSON schemas are served dynamically via `tools/list` from the connected Thymer app. Parameters shown in parentheses are verified from `thymercli` call sites; inspect live `tools/list` for additional optional parameters.

### Workspace & Users
- `list_workspaces` (broadcasts across connected orgs unless `organization` provided)
- `get_workspace_info` (`workspace`)
- `list_users` (`workspace`)
- `get_current_user`
- `get_preferences`

### Collections & Views
- `list_collections` (`workspace`)
- `get_collection` (`workspace`, `collection`)
- `get_collection_schema` (`workspace`, `collection`)
- `get_collection_config_json`
- `update_collection_config_json`
- `list_collection_views` (`workspace`, `collection`)
- `get_collection_view`
- `create_collection` (`workspace`, `name`)
- `add_property_to_collection`
- `add_view_to_collection`

### Custom Order
- `get_custom_order_in_collection_view`
- `set_custom_order_in_collection_view`
- `batch_set_custom_order_in_collection_view`

### Records
- `list_records` (`workspace`, `collection`, optional `limit`)
- `get_record` (`workspace`, `record`, optional `format`: `"structured"` | `"markdown"`)
- `get_record_properties` (`workspace`, `record`, optional `property`)
- `query_records`
- `create_record` (`workspace`, `collection`, `title`)
- `update_record`
- `update_record_property` (`workspace`, `record`, `property`, `value`)
- `move_record_to_collection` (`workspace`, `record`, `to_collection`)
- `trash_record` (`workspace`, `record`)
- `untrash_record` (`workspace`, `record`)

### Line Items & Tasks
- `get_line_items`
- `create_line_item` (`workspace`, `record`, `type`, optional `content`, `after`, `parent`, `banner_style`, `heading_size`)
- `update_line_item` (`workspace`, `line_item`, optional `content`, `banner_style`, `heading_size`)
- `move_line_item` (`workspace`, `line_item`, optional `after`, `new_parent`)
- `trash_line_item` (`workspace`, `line_item`)
- `get_task_status`
- `set_task_status` (`workspace`, `line_item`, `status`)
- `insert_markdown` (`workspace`, `record`, `markdown`)

### Journal
- `get_journal_page` (`workspace`, `date`, optional `user`, `format`)
- `add_to_journal` (`workspace`, `date`, `markdown`)
- `navigate_to_journal` (`workspace`, `date`)

### Search & Backlinks
- `search` (`workspace`, `query`, optional `limit`)
- `get_backlinks`

### Navigation & Panels
- `get_open_panels`
- `navigate_to_record` (`workspace`, `record`)
- `navigate_to_collection` (`workspace`, `collection`, optional `view`)
- `create_panel`
- `close_panel`

### Themes & Appearance
- `list_themes` (`workspace`)
- `get_theme` (`workspace`)
- `set_theme` (`workspace`, `theme`)
- `set_appearance`
- `get_custom_css`
- `set_custom_css`

### Files & Banners
- `upload_file` (`workspace`, `filename`, `mime_type` → returns local `/blob/upload?...` URL)
- `download_file` (`workspace`, `blob_guid` → returns local `/blob/download?...` URL)
- `set_record_banner`
- `set_collection_banner`
- `list_default_banners`
- `set_file_property`

### Plugins
- `list_plugins` (`workspace`)
- `get_plugin_code` (`workspace`, `plugin`)
- `update_plugin_code` (`workspace`, `plugin`, `code`)
- `get_plugin_json_config`
- `update_plugin_json_config` (`workspace`, `plugin`, `config`)
- `update_plugin_css` (`workspace`, `plugin`, `css`)
- `preview_plugin`
- `get_plugin_sdk_documentation`

## 4. Client Configuration Snippets

Note: `thymer.com/mcp` uses `http://127.0.0.1:13100`; `/docs/ai-agents-and-cli/connect-an-ai-agent-with-mcp` uses `http://127.0.0.1:13100/mcp`. Both paths are handled identically by `thymercli`; use `/mcp` for Desktop App Streamable HTTP compatibility.

### Claude Code
```bash
claude mcp add thymer --transport http http://127.0.0.1:13100/mcp
```
Or in `~/.claude/settings.json` / `.mcp.json`:
```json
{
  "mcpServers": {
    "thymer": {
      "url": "http://127.0.0.1:13100/mcp"
    }
  }
}
```

### Claude Desktop (Stdio Proxy)
Requires Desktop MCP or `thymercli` already running. File path: macOS `~/Library/Application Support/Claude/claude_desktop_config.json`, Windows `%APPDATA%\Claude\claude_desktop_config.json`, Linux `~/.config/Claude/claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "thymer": {
      "command": "/path/to/thymercli",
      "args": ["stdio"]
    }
  }
}
```

### Codex CLI
```bash
codex mcp add thymer --url http://127.0.0.1:13100/mcp
```
Or `~/.codex/config.toml`:
```toml
[mcp_servers.thymer]
url = "http://127.0.0.1:13100/mcp"
```

### Gemini CLI
```bash
gemini mcp add --transport http thymer http://127.0.0.1:13100/mcp
```
Or `settings.json`:
```json
{
  "mcpServers": {
    "thymer": {
      "url": "http://127.0.0.1:13100/mcp"
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "thymer": {
      "url": "http://127.0.0.1:13100/mcp"
    }
  }
}
```

### VS Code / GitHub Copilot (`.vscode/mcp.json`)
```json
{
  "servers": {
    "thymer": {
      "type": "http",
      "url": "http://127.0.0.1:13100/mcp"
    }
  }
}
```
