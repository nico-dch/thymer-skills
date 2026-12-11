# thymer-skills

Production-grade [Agent Skills](https://agentskills.io/specification) for [Thymer](https://thymer.com/) — enabling AI coding agents (Antigravity, Claude Code, Codex, Cursor, Gemini CLI, and any `npx skills`-compatible agent) to work accurately and autonomously with Thymer's **Markdown Mirror**, **MCP Server & `thymercli`**, **Query Language & Collections**, and **Plugin SDK**.

All syntax, CLI flags, MCP tools, manifest schemas, and Plugin API signatures are grounded directly in Thymer's official documentation, `thymerapp/thymercli`, and `thymerapp/thymer-plugin-sdk`. Beta, experimental, and Desktop-only boundaries are called out explicitly so agents never hallucinate unsupported behavior.

## Skills Included

| Skill | What It Unlocks |
|---|---|
| [`thymer-markdown-mirror`](skills/thymer-markdown-mirror/SKILL.md) | Edit, create, reorganize, and symlink local `.md` files in a Desktop two-way Markdown Mirror (vs. one-way `thymercli` exports), author Thymer frontmatter, `:::` blocks, task markers, and inline calculations, and handle `.thymer/conflicts.json`. Includes the **Mirror vs. MCP/CLI Decision Matrix**. |
| [`thymer-mcp-cli`](skills/thymer-mcp-cli/SKILL.md) | Connect agents to Thymer MCP (`http://127.0.0.1:13100/mcp` or `thymercli stdio`), configure `Off` / `Read Only` / `Read & Write` workspace access and Tool vs. Script Mode, run exact `thymercli` commands, and operate 60+ live MCP tools. |
| [`thymer-queries-collections`](skills/thymer-queries-collections/SKILL.md) | Write exact Thymer Query Language filters (search, live queries, view filters, Dynamic Collections, Related `$currentpage`, Journal Upcoming `$journaldate`), design the 11 property types and 6 view types, and author synchronous JavaScript Formula properties (`this.properties.formula`). |
| [`thymer-plugin-dev`](skills/thymer-plugin-dev/SKILL.md) | Build, hot-reload, bundle (`dist/plugin.js`), and publish `AppPlugin`, `CollectionPlugin`, and `DynCollectionPlugin` plugins and themes/vibes with `thymer-plugin.json` / `plugin.json` schemas, lifecycle cleanup (`onLoad`/`onUnload`/`onDestroy`), safe UI APIs, and ready-to-use starter templates in [`templates/`](skills/thymer-plugin-dev/templates). |

## Installation

### Antigravity

```bash
agy plugin install https://github.com/nico-dch/thymer-skills
```

Or copy the repository directly into `~/.gemini/config/plugins/thymer-skills/`.

### Claude Code

Using the CLI:

```bash
claude plugin marketplace add nico-dch/thymer-skills
claude plugin install thymer@thymer-skills
```

Or inside a Claude Code session:

```text
/plugin marketplace add nico-dch/thymer-skills
/plugin install thymer@thymer-skills
```

### Codex CLI

```bash
codex plugin marketplace add nico-dch/thymer-skills
```

Or install individual skills via `npx skills` below.

### Universal (`npx skills`)

Works across Antigravity, Claude Code, Codex, Cursor, Copilot, OpenCode, and other Agent Skills clients:

```bash
npx skills add https://github.com/nico-dch/thymer-skills
```

### Manual Copy

Copy the four skill directories from [`skills/`](skills) into your agent's skills directory:

```bash
# Antigravity (global)
cp -R skills/thymer-* ~/.gemini/config/skills/

# Claude Code (global)
cp -R skills/thymer-* ~/.claude/skills/

# Codex (global)
cp -R skills/thymer-* ~/.codex/skills/

# Project-local (universal .agents/skills convention)
mkdir -p .agents/skills && cp -R skills/thymer-* .agents/skills/
```

## Repository Validation

Run the bundled zero-dependency validator to check YAML frontmatter, `< 250`-line `SKILL.md` budgets, relative links, placeholder text, JSON manifest schemas, and starter template JS syntax:

```bash
node scripts/validate-skills.mjs
```

## Repository Layout

```text
thymer-skills/
├── README.md
├── plugin.json                              # Antigravity plugin manifest
├── .antigravity-plugin/plugin.json          # Antigravity plugin manifest mirror
├── .claude-plugin/
│   ├── marketplace.json                     # Claude Code marketplace manifest
│   └── plugin.json                          # Claude Code plugin manifest
├── scripts/
│   └── validate-skills.mjs                  # Automated structural & schema audit
└── skills/
    ├── thymer-markdown-mirror/
    │   ├── SKILL.md
    │   └── references/
    ├── thymer-mcp-cli/
    │   ├── SKILL.md
    │   └── references/
    ├── thymer-queries-collections/
    │   ├── SKILL.md
    │   └── references/
    └── thymer-plugin-dev/
        ├── SKILL.md
        ├── references/
        └── templates/
            ├── app-plugin/
            ├── collection-plugin/
            └── dyn-collection-plugin/
```
