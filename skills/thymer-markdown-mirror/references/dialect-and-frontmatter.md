# Thymer Markdown Dialect & Frontmatter Reference

Primary sources: `https://thymer.com/docs/markdown-mirror/files-and-frontmatter`, `https://thymer.com/docs/writing/writing-and-formatting`, `https://thymer.com/docs/writing/calculations`, `https://thymer.com/docs/tasks-and-journal/tasks`.

## 1. YAML Frontmatter

Delimited by `---` at the top of a page `.md` file:

```markdown
---
guid: 9f1c...
Status: In progress
Owner: Ada
Sub-page of: "[Handbook](Handbook.md)"
---

The page text starts here.
```

### Rules
- **`guid`:** Unique page identity. Keep untouched when editing or moving a page between collections. Omit completely when creating a brand-new `.md` file (Thymer assigns one on import). Never copy a `guid` into another file.
- **Known collection properties:** Define properties and Choice options inside Thymer first, then set them from files.
- **Exact property serialization (undocumented schema):** Thymer's docs do **not** publish a standalone YAML serialization spec for every property type (User, Date & Time, Page Link, multi-value). Follow the official guidance: set a sample value in Thymer and inspect the exported `.md` file to match the exact format.
- **Sub-pages:** All pages live flat inside `<Collection>/`. Nesting is encoded solely via `Sub-page of: "[Parent Title](Parent Title.md)"`.
- **Carried-over properties:** Frontmatter keys that do not match any property in the target collection are kept on the page as *carried-over properties* (visible on the page, no collection column). In Thymer, right-click the carried-over property to **Add to collection** (type inferred: all numbers → Number, all dates → Date & Time, all URLs → URL, else Text; unavailable on Dynamic Collections) or **Clear carried-over value**.
- **Formula properties:** Exported for reading, but editing them in frontmatter does nothing.

## 2. Blocks & Columns (`:::`)

Thymer represents styled blocks and multi-column layouts with fenced `:::` containers:

```markdown
::: warning
Budget deadline is **June 30th**.
- [ ] Get sign-off from finance
:::
```

Supported block styles:
- `note` — Info Block (tinted)
- `warning` — Warning Block
- `quote` — Quote Block
- `row` — Columns layout (holds one plain block per column)

Blocks can nest. Standard code blocks use triple-backtick fences (```` ```lang ````).
- *Undocumented nesting syntax:* Thymer's docs describe `row` as holding one plain block per column without printing an example snippet; create a Columns block in Thymer and inspect the exported `.md` rather than guessing inner fence labels.

## 3. Task Status Markers

Tasks support 10 states via start-of-line markers (followed by a space):

| Marker | Status | Query Token |
|---|---|---|
| `[ ]` | Open / Unchecked | `@todo` |
| `[>]` | In progress | `@inprogress` / `@wip` |
| `[|]` | Blocked | `@waiting` |
| `[$]` | Cost / Money related | `@billing` |
| `[!]` | Important / Urgent | `@important` |
| `[?]` | Question / Discuss | `@discuss` |
| `[^]` | Alert | `@alert` |
| `[*]` | Starred | `@starred` |
| `[x]` | Done | `@done` |
| `[c]` | Canceled | `@canceled` |

**Round-trip annotations note:**
- Desktop Mirror docs state Thymer adds lightweight metadata to keep round trips exact (such as line identities and task states) which other Markdown tools show as plain text or ignore; the exact desktop inline annotation grammar is undocumented.
- `thymercli` one-way exports use Thymer-annotated Markdown with `{#id type=...}` annotations.
- Avoid running formatters that reflow whitespace or strip unrecognized markers, as doing so can lose line identities and task states.

## 4. Images, Attachments & Links

- **Importing local files via Desktop Mirror:** Place an image or attachment next to a page and link to it relatively:
  ```markdown
  ![Launch diagram](launch-diagram.png)
  [Project brief](project-brief.pdf)
  ```
  Thymer uploads the file to the workspace and rewrites the link through `files/`.
- **Unreferenced files:** Files placed in a collection folder that no page references are ignored by the mirror.
- **Page links in frontmatter:** Quoted Markdown link syntax, e.g. `Sub-page of: "[Handbook](Handbook.md)"`.

## 5. Inline Calculations

Backtick inline code spans ending with `=` evaluate arithmetic across a page's shared calculation space:

- Simple evaluation: `` `12 * 3 =` `` → renders `36`; `` `(4 + 5) / 2 =` `` → renders `4.50`.
- Variable definition (silent): `` `hours = 6` ``, `` `rate = 80` ``
- Define and display: `` `total = hours * rate` `` → renders `480`
- Dependent expression: `` `total * 1.21 =` `` → renders `580.80`

**Rules:**
- Allowed tokens: numbers (`12`, `12.5`, `.5`, `-3`), variable names (`[a-zA-Z_][a-zA-Z0-9_]*`), operators `+`, `-`, `*`, `/`, and parentheses `()`.
- Whole numbers display without decimals; non-integers display with 2 decimals.
- Undefined variables, division by zero, or circular dependencies render `NaN` (if the page has no variable definitions at all, undefined/syntax typos stay quiet).

## 6. Editor Line Prefixes (For Authoring Context)

Inside Thymer's editor (not unique to mirror files, useful when generating clean Markdown):
- Headings 1–6: `# ` to `###### `
- Bulleted list: `- `
- Numbered list: `1. `
- Task: `* ` or `[ ] `
- Quote: `> `
- Plain text: `= `
