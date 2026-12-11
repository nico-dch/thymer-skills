# Collections, Properties, Views & Formulas Reference

Primary sources: `https://thymer.com/docs/collections/setting-up-a-collection`, `views`, `dynamic-collections`, `properties`, `formulas`, `https://thymer.com/docs/plugins/collection-plugins`, `types.d.ts`.

## 1. Property Types (11 User-Definable + Built-ins)

| UI Name | `plugin.json` `type` (`PROP_TYPE_*`) | Notes / Options |
|---|---|---|
| **Text** | `"text"` (`PROP_TYPE_PLAINTEXT`) | Short text; supports `many` |
| **Number** | `"number"` (`PROP_TYPE_NUMBER`) | `number_format`: `'plain'`, `'formatted'` (default), or currency (`'USD'`, `'EUR'`, `'GBP'`, `'JPY'`, `'CAD'`, `'AUD'`, `'CHF'`, `'CNY'`, `'SEK'`, `'NOK'`) |
| **Choice** | `"choice"` (`PROP_TYPE_CHOICE`) | Fixed `choices: [{ id, label, icon, color, active }]`; single-select by default or `many: true` |
| **Date & Time** | `"datetime"` (`PROP_TYPE_DATETIME`) | Date with optional time; supports ranges and quarters |
| **User** | `"user"` (`PROP_TYPE_USER`) | Workspace member |
| **Page Link** | `"record"` (`PROP_TYPE_RECORD`) | Relation to another page; optional `filter_colguid` to filter by collection |
| **Tag** | `"hashtag"` (`PROP_TYPE_HASHTAG`) | `many: true` on by default |
| **URL** | `"url"` (`PROP_TYPE_URL`) | Web address |
| **File** | `"file"` (`PROP_TYPE_FILE`) | Attachment |
| **Image** | `"image"` (`PROP_TYPE_IMAGE`) | Picture; usable as Gallery cover |
| **Formula** | `"dynamic"` (`PROP_TYPE_DYNAMIC`) | Computed synchronously in `CollectionPlugin` / `DynCollectionPlugin` |

- **Built-in page properties:** `title`, `collection`, `Sub-page of`, `icon`, `banner`, `Created` (`created_at`), `Modified` (`modified_at`), plus in Dynamic Collections `Collection` and `Modified By` (`modified_by`).
- **Display options:** **Allow multiple values** (`many`), **Property sets** (`property_sets`), **Pages open with** (`property_set_default`: `"filled"`, `"all"`, or custom set ID), **Show when empty** (`property_pinned`), **Compact display** (`property_style`: `"pills"` | `"table"`).

## 2. Built-in View Types (6 + Custom)

| UI Name | `plugin.json` `type` | Key Capabilities |
|---|---|---|
| **List** | `"list"` | Title + optional first-lines preview (**Show Previews**) |
| **Table** | `"table"` | Rows = pages, columns = properties (`Enter` edits cell, `Space` peeks) |
| **Board** | `"board"` | Kanban grouped by Choice, User, Tag, Date & Time (`group_by_field_bucket`: `"week" \| "month" \| "quarter" \| "year"`), Page Link (or property of linked page), or Collection/Modified By in Dynamic Collections. **Cannot group by multi-value properties.** |
| **Gallery** | `"gallery"` | Cards with Image/File cover or **Gallery Style** (`"cover"`, `"cover-banner"`, `"cover-books"`, `"preview"`, `"preview-featured"`) |
| **Calendar** | `"calendar"` | Places pages by a Date & Time property |
| **Page Shortcut** | `"record"` | Pins a single page (`single_record_guid`) as a view tab |
| **Custom** | `"custom"` | Rendered by `this.views.register(viewName, ...)` in a plugin |

Every view supports a Filter (`query`), Sort (`sort_field_id`, `sort_dir`: `"asc" | "desc"`, or **Custom Order**), and Grouping (`group_by_field_id`).
- *Undocumented `opts` keys:* `CollectionView.opts` is typed as `{ [x: string]: any }` in `types.d.ts` (view-specific keys such as Calendar date field or Gallery cover field are not enumerated). Do not invent `opts` keys — configure the view once in Thymer and inspect `_plugin.json` or MCP `get_collection_config_json`.

## 3. Dynamic Collections

- Combine pages from multiple `source_collections` (specific collection GUIDs or `['*']` for All Collections) into unified List, Table, Board, Gallery, or Calendar views.
- Pages stay in their source collections (in Desktop Markdown Mirror, Dynamic Collection folders hold only settings files).
- Supports its own **Formula** properties via `DynCollectionPlugin` (`Add Formula Property`).
- Does **not** support **Add to collection** on carried-over properties or `this.data.createNewRecord(...)` directly.

## 4. Formula Property Patterns & `PluginRecord` Readers

Formulas register inside `onLoad()` on `CollectionPlugin` or `DynCollectionPlugin`:

```javascript
this.properties.formula("Property Name", ({ record, prop }) => {
    // Must be synchronous; return null for empty
});
```

### Verified Record Reader Methods (`types.d.ts`)
- **Single values:** `record.number(name)`, `record.text(name)`, `record.choice(name)` (returns choice ID), `record.prop(name)?.choiceLabel()` (returns display label), `record.date(name)`, `record.datetime(name)`, `record.user(name)`, `record.linkedRecord(name)`
- **Multi-value arrays:** `record.numbers(name)`, `record.texts(name)`, `record.selectedChoices(name)`, `record.prop(name)?.selectedChoiceLabels()`, `record.dates(name)`, `record.datetimes(name)`, `record.users(name)`, `record.linkedRecords(name)`
- **Metadata:** `record.guid`, `record.getName()`, `record.getCreatedAt()`, `record.getUpdatedAt()`, `record.getSubPageOf()`

### Verified Examples
```javascript
class Plugin extends CollectionPlugin {
    onLoad() {
        // 1. Numeric calculation with null & divide-by-zero guard
        this.properties.formula("Progress", ({ record }) => {
            const done = record.number("Completed");
            const planned = record.number("Planned");
            if (done == null || planned == null || planned <= 0) return null;
            return Math.round((100 * done) / planned);
        });

        // 2. Rollup across multi-value Page Link
        this.properties.formula("Project count", ({ record }) => {
            return record.linkedRecords("Projects").length;
        });

        // 3. Rollup sum from linked records
        this.properties.formula("Total estimate", ({ record }) => {
            const items = record.linkedRecords("Tasks");
            if (!items.length) return null;
            return items.reduce((sum, item) => sum + (item.number("Estimate") ?? 0), 0);
        });
    }
}
```

### Formula Constraints
- Must be **synchronous** and fast — no `fetch()`, no `async/await`, no data mutations.
- Return `null` when required inputs are missing.
- Cannot be queried in Thymer Query Language (`Unsupported field type "formula"`) and cannot be used as a view or `@sort=` sort key.
