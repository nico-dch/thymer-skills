---
name: thymer-queries-collections
description: Write Thymer Query Language filters, design Collections, Dynamic Collections, Views, Properties, and author JavaScript Formula properties. Use when writing or debugging Thymer search queries, live queries, view filters, Related or Journal Upcoming queries, structuring collection schemas/views, or implementing collection Formula properties. Do not use for full plugin scaffolding, UI extensions, or SDK bundling (use thymer-plugin-dev).
---

# Thymer Queries, Collections & Formulas

Author exact Thymer Query Language expressions, design Collections/Dynamic Collections, and implement synchronous JavaScript Formula properties.

> **Status note:** Thymer is in **Beta**. Task recurrence is **not documented** in Thymer's docs — do not invent repeating-task syntax or recurrence operators.

## 1. Query Language Mental Model

Thymer's query language runs everywhere: Search, Live Queries (`@`-menu → Live Query), View filters, Dynamic Collections, Related (`Collection Settings… → Related`), Journal Upcoming, Backlinks, Tasks overview, MCP `search`, and `thymercli search`.

- **Default scope:** Matches **lines** (case- and accent-insensitive). Add `@page` to match pages instead.
- **Result cap:** Search and Live Queries return up to **100 results** (`thymercli search` accepts `--limit`).
- **Boolean precedence:** Space is implicit `AND`. `AND` / `&&` binds tighter than `OR` / `||`. Negate with `NOT` / `!`. Group with `(...)`.
  - `a OR b c` parses as `a OR (b AND c)`.
- **Exact phrases:** `"release notes"` (substring match without quotes).

### Core Built-in Tokens
- **Tasks:** `@task`, `@todo` (open — **includes canceled!**), `@done`, `@due`, `@overdue` (**includes canceled!**), `@assigned`, `@unassigned`, `@scheduled`, `@scheduled=@me`, `@scheduled=ada`.
- **Task flags:** `@inprogress` (alias `@wip`), `@waiting`, `@billing`, `@important`, `@discuss`, `@alert`, `@starred`, `@done`, `@canceled`.
- **People:** `@me`, `@ada`, `@"Ada Lovelace"`, `@mention=ada`, `@created_by=ada`, `@modified_by=@me`.
- **Line types & links:** `@page`, `@heading`, `@text`, `@quote`, `@list`, `@image`, `@file`, `@type=<name>`, `@link`, `@link="github"`, `@linkto="Website launch"`.
- **Collections & tags:** `@Projects`, `@"Meeting notes"`, `@collection=Projects`, `#research`, `#projects/` (hierarchical prefix), `#client-` (name prefix), `@hashtag=research`.
- **Context variables:** `$currentpage`, `$currentcollection` (Related); `$journaluser`, `$journaldate`, `$journalpage` (Journal Upcoming).

### Collection Property Filters & Sorting
- **Syntax:** `@Collection.Property<op><value>` (quote names or values containing spaces; `:` is an alias for `=`).
  - Empty check: `@Projects.Owner=""`; filled check: `@Projects.Owner!=""`.
  - Text/URL: `=` (contains), `===` (exact), `!=`, `!==`, `<`, `<=`, `>`, `>=`.
  - Number / Date & Time: `=`, `!=`, `<`, `<=`, `>`, `>=`.
  - Choice / User / Tag / Page Link: `=`, `!=`.
- **Dynamic Collection rule:** Property filters **must** include the collection prefix (`@Status="In progress"` is an error). Join multiple collections with `OR` and prefer `!=` over `not`:
  ```text
  @Projects.Status!="Done" OR @Issues.Status!="Done"
  ```
- **Date comparisons:** `@due`, `@date`, `@created_at`, `@modified_at`, `@time` (`=` / `!=` only for `@time`). Leading `@` on RHS date is optional (`@due <= "in 14 days"`).
- **Sorting (`@sort=`):** Prefix with `-` for descending (`@sort=-modified_at`, `@sort=-"My project"."Due date"`). Repeat left-to-right for tie-breaking (`@task @sort=done @sort=due`). Missing values always sort last.

## 2. Collections, Properties & Views

- **11 Property types:** `Text` (`"text"`), `Number` (`"number"`), `Choice` (`"choice"`), `Date & Time` (`"datetime"`), `User` (`"user"`), `Page Link` (`"record"`), `Tag` (`"hashtag"`), `URL` (`"url"`), `File` (`"file"`), `Image` (`"image"`), `Formula` (`"dynamic"`).
- **6 Built-in Views:** `List` (`"list"`), `Table` (`"table"`), `Board` (`"board"`), `Gallery` (`"gallery"`), `Calendar` (`"calendar"`), `Page Shortcut` (`"record"`), plus `"custom"` plugin views.
  - **Board grouping:** Groups by Choice, User, Tag, Date & Time (e.g., Quarter), or Page Link (or a property of the linked page; plus Collection / Modified By in Dynamic Collections). **Multi-value properties cannot group boards.**
- **Dynamic Collections:** Combine multiple **Source Collections** (or `['*']` for All Collections) in one view. Pages remain in their original collections.

## 3. Formula Properties (JavaScript, Not Spreadsheet Syntax)

Thymer formulas are synchronous JavaScript callbacks registered in `CollectionPlugin.onLoad()` (or `DynCollectionPlugin.onLoad()`) via **Collection Settings… → Edit formula in Code Editor**:

```javascript
class Plugin extends CollectionPlugin {
    onLoad() {
        this.properties.formula("Total", ({ record }) => {
            const hours = record.number("Hours");
            const rate = record.number("Rate");
            if (hours == null || rate == null) return null;
            return hours * rate;
        });
    }
}
```

Use `record.number()`, `record.text()`, `record.choice()`, `record.prop(name)?.choiceLabel()`, `record.numbers()`, `record.texts()`, `record.users()`, `record.linkedRecord()`, and `record.linkedRecords()` (for rollups). Return `null` for blank values.

For complete operator matrices, date expression grammar, sort keys, Journal Upcoming default query, and collection/formula patterns, read:
- [references/query-language-reference.md](references/query-language-reference.md)
- [references/collections-and-formulas.md](references/collections-and-formulas.md)

*(If you need custom views, sidebar/status-bar UI, manifests, or SDK bundling, switch to `thymer-plugin-dev`.)*

## Gotchas / Never Do This

- **Never forget `not @canceled` with `@todo`, `@due`, or `@overdue`:** All three include canceled tasks (`[c]`) by default.
- **Never query or sort by a Formula property:** Queries fail with `Unsupported field type "formula"`, and views/`@sort=` cannot sort by formulas.
- **Never omit the collection prefix in Dynamic Collection property filters:** `@Status="Done"` errors; write `@Projects.Status="Done"`.
- **Never write `@june` (or another month name) to filter a person:** Month names parse as dates; use `@mention=june`.
- **Never write Excel/Obsidian-style formula expressions** (`SUM(...)`, `IF(...)`): Thymer formulas are plain synchronous JavaScript registered with `this.properties.formula(...)`.
- **Never perform network calls, async awaits, or mutations inside a formula:** Formulas must be fast, pure, and synchronous.
- **Never group a Board view by a multi-value property:** Multi-value properties cannot act as Board grouping columns.
- **Never assume unfinished Journal tasks auto-roll over:** Unfinished tasks stay on their scheduled day until manually moved or rescheduled.

## Verification

Before returning a query, collection schema, or formula, verify:
1. **Operator compatibility:** Every property filter operator is supported for that exact property type (e.g., no `<` on Choice; no Formula in filter or `@sort=`).
2. **Task edge cases:** Open/overdue task queries explicitly include `not @canceled` when canceled tasks should be excluded.
3. **Quoting & prefixing:** Names/values with spaces or colons are double-quoted; Dynamic Collection filters prefix `@Collection.Property`.
4. **Formula safety:** Formula callback is synchronous, checks for `null`/divide-by-zero, returns `null` when inputs are missing, and uses verified `PluginRecord` methods.
5. **Live sanity check (if MCP/CLI is available):** Test queries directly with `thymercli search '<query>' --limit 10` or MCP `search`.
