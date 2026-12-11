# Thymer Query Language Reference

Primary sources: `https://thymer.com/docs/search-and-navigation/query-language-reference`, `https://thymer.com/docs/search-and-navigation/live-queries`, `https://thymer.com/docs/search-and-navigation/search`, `https://thymer.com/docs/tasks-and-journal/the-journal`.

## 1. Matching, Phrases & Boolean Logic

- **Default:** Matches lines (case- and accent-insensitive). Add `@page` to match pages (searches page title, Text/Number/URL properties, and attached filenames).
- **Substring:** `budget` matches `budgets`.
- **Exact phrase:** `"release notes"` (unclosed quotes auto-close). Escape inner quotes with `\"`, e.g. `@sort="Docs"."Review \"score\""`.
- **Boolean operators:**
  - Implicit `AND` via space: `release notes` = `release AND notes`
  - `AND` / `&&` (higher precedence than `OR`)
  - `OR` / `||`
  - `NOT` / `!`
  - Parentheses `(...)` (unclosed `)` auto-closed)

## 2. Built-in Filters & Field References

| Category | Exact Tokens / Fields |
|---|---|
| **Tasks** | `@task`, `@todo` (open; **includes `@canceled`**), `@done`, `@due` (open + date; **includes `@canceled`**), `@overdue` (open + last date < today; **includes `@canceled`**), `@assigned`, `@unassigned`, `@scheduled`, `@scheduled=@me`, `@scheduled=<user>` |
| **Task Flags** | `@inprogress` / `@wip`, `@waiting`, `@billing`, `@important`, `@discuss`, `@alert`, `@starred`, `@done`, `@canceled` |
| **People** | `@me`, `@<handle>`, `@"<Full Name>"`, `@mention`, `@mention=<user>`, `@mention=@me`, `@created_by=<user>`, `@modified_by=@me` *(use `@mention=june` when a name matches a month)* |
| **Types** | `@page`, `@heading`, `@text`, `@quote`, `@list` (bulleted + numbered), `@task`, `@image`, `@file`, `@type=<name>` (`text`, `heading`, `task`, `quote`, `ulist`, `olist`, `image`, `file`, `document`) |
| **Links & Collections** | `@link`, `@link="<substr>"`, `@linkto="<title-or-guid>"`, `@<Collection>`, `@"<Collection Name>"`, `@collection=<name>` |
| **Tags** | `#research`, `#projects/` (hierarchical sub-tags), `#client-` (name prefix), `@hashtag=research` |
| **Text / Dates / Time** | `@text="budget"` (contains), `@text==="exact line"`, `@date`, `@due`, `@time` (`=` / `!=` only), `@created_at`, `@modified_at` |
| **GUID / Script Fields** | `@guid=…`, `@pguid=…` (parent), `@rguid=…` (page/record), `@backref=…` |

## 3. Collection Property Operators by Type

Syntax: `@Collection.Property<op><value>` (built-in collection fields: `Title`, `Created`, `Modified`). `:` is an alias for `=`. Empty: `=""`. Filled: `!=""`.

| Property Type | Supported Operators | Notes |
|---|---|---|
| **Text, URL** | `=`, `===`, `!=`, `!==`, `<`, `<=`, `>`, `>=` | `=` contains, `===` exact; `<`/`>` alphabetical |
| **Number** | `=`, `!=`, `<`, `<=`, `>`, `>=` | Numeric comparison |
| **Date & Time** | `=`, `!=`, `<`, `<=`, `>`, `>=` | Time-only without a date unsupported here |
| **Choice** | `=`, `!=` (`===`/`!==` behave identically) | Full option label, case-insensitive |
| **User** | `=`, `!=` (`===`/`!==` behave identically) | Handle, full name, email, or `@me` |
| **Page Link** | `=`, `!=` (`===`/`!==` behave identically) | `=` linked page title contains text; `!=` none does |
| **Tag** | `=`, `!=` (`===`/`!==` behave identically) | `#` optional; `#client/` matches sub-tags |
| **File, Image** | `=`, `===`, `!=`, `!==` | Matches filename (`=` contains, `===` exact) |
| **Formula** | **Unsupported** | Throws `Unsupported field type "formula"` |

## 4. Date & Time Expressions

Quote any expression containing spaces or colons. Month/weekday/day without a year resolves to the next upcoming occurrence (the current month counts as passed). `@` before RHS in comparisons is optional (`@due <= today`).

- **Days:** `@today`, `@tomorrow`, `@yesterday`, `@tod`, `@tom`, `@yes`
- **Weekdays:** `@monday`, `@tue`, `@"next monday"`, `@"last friday"`, `@-tuesday`
- **Weeks:** `@thisweek`, `@nextweek`, `@lastweek`, `@"week 10"`, `@"week 1 of 2025"`
- **Months & Years:** `@thismonth`, `@"next month"`, `@march`, `@"June 2026"`, `@thisyear`, `@"last year"`
- **Month days:** `@"aug 13"`, `@"13 aug"`, `@jan1st`, `@9th`, `@"aug 13 2026"`, `@"2nd of May 2025"`
- **Quarters:** `@q1`, `@"2024 q4"`
- **Relative:** `@"in 3 days"`, `@"5 days"`, `@"3 days ago"`, `@"2 weeks from now"`, `@"last 3 months"`, `@"next 4 weeks"`
- **Ranges:** `@"monday to friday"`, `@"9th to 12th"`, `@"2026-10-01 to 2026-10-31"`, `@2026-10-01..2026-10-31`
- **Times:** `@3pm`, `@430pm`, `@15:21`, `@morning` (6am–12pm), `@afternoon` (12–5pm), `@evening` (5–10pm)
- **Day + Time:** `@"tomorrow 3pm"`, `@"3pm wed"`, `@"monday at 9am"`, `@"friday noon"`, `@"friday 2pm to 4pm"`
- **Exact:** `@2026-10-09`, `@"2026-10-09 15:00"`, `@"15/04/2023"`, `@"Oct 9 2026 3:21 PM"`

**Range comparison semantics:** `=` within range, `!=` outside range, `<` before start, `<=` before end, `>` after end, `>=` from start onward. Range tasks become `@overdue` only after their last day.

## 5. Sorting (`@sort=`) & Grouping

- Syntax: `@sort=<key>` (ascending), `@sort=-<key>` (descending). Repeat left-to-right for tie-breaking. Missing values sort last in both directions.
- **Built-in sort keys:** `created_at`, `modified_at`, `text`, `date`, `due`, `done`, `user` (first indexed mention), `page`, `collection`, `type`, `<Collection>.<Property>`.
- **`done` sort order:** Open → Canceled → Discuss → Billable → Starred → Waiting → Important → Alert → Started → Done (non-tasks last).
- **Grouping behavior:** With `@sort=`, Search shows a flat list; without `@sort=`, Search groups by page ordered by relevance (Live Queries show pages first, then lines). Collection views and Tasks overview keep their own UI grouping/sorting.

## 6. Context Variables & Verified Examples

- **Related (`Collection Settings… → Related`):** `$currentpage`, `$currentcollection`
  ```text
  @task @linkto=$currentpage
  ```
- **Journal Upcoming (exact default query):**
  ```text
  @todo && (@mention=$journaluser || @scheduled=$journaluser || (((@important || @alert) && @unassigned) || (@due && @unassigned && !@scheduled))) && ((!@due && (@important || @alert)) || (@due >= $journaldate && @due <= $journaldate) || @overdue) && @backref!=$journalpage
  ```
- **Common patterns:**
  - Open tasks assigned to or scheduled for me (excluding canceled):
    ```text
    @todo and not @canceled and (@me or @scheduled=@me)
    ```
  - Tasks due in the next 14 days, sorted by status then due date:
    ```text
    @todo not @canceled @due >= today @due <= "in 14 days" @sort=done @sort=due
    ```
  - Overdue non-done project pages:
    ```text
    @Projects.Status!="Done" @Projects."Due date" < today @page
    ```
  - High-value customers:
    ```text
    @Customers."Estimated value" >= 10000 @page
    ```
  - Dynamic Collection active items across two collections:
    ```text
    @Projects.Status!="Done" OR @Issues.Status!="Done"
    ```
