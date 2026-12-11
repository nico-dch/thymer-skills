# Thymer Plugin Manifests & Runtime Configuration Reference

Primary sources: `https://thymer.com/docs/plugins/developing-with-the-sdk`, `https://thymer.com/plugins`, `github.com/thymerapp/thymer-plugin-sdk` (`README.md`, `plugin.json`, `types.d.ts`, `examples/*`).

## 1. Package Manifest: `thymer-plugin.json`

Required for `Install from URL` and `Check for updates`.

```json
{
  "id": "yourname.task-timer",
  "name": "Task Timer",
  "author": "Your name",
  "version": "1.0.0",
  "type": "global",
  "description": "Track time on tasks",
  "homepage": "https://example.com/task-timer",
  "screenshot": "screenshot.png",
  "files": {
    "config": "plugin.json",
    "js": "dist/plugin.js",
    "css": "plugin.css"
  }
}
```

### Field Reference
| Field | Type | Required | Constraints |
|---|---|---|---|
| `id` | `string` | **Yes** | Stable forever; start with author name; lowercase `[a-z0-9._-]` |
| `name` | `string` | **Yes** | Display name |
| `author` | `string` | **Yes** | Author name |
| `version` | `string` | **Yes** | Strictly 3-part semver (`1.0.0`); **no** prerelease or build suffix. Bump on every release (even CSS/config-only). Distinct from `plugin.json`'s `ver`. |
| `type` | `"global" \| "collection"` | **Yes** | `"global"` (`AppPlugin`) or `"collection"` (`CollectionPlugin`). Must never change across updates. |
| `files` | `object` | **Yes** | Paths relative to `thymer-plugin.json` or full HTTPS URLs (query cache-busters like `plugin.js?ver=202612031421` allowed) |
| `files.config` | `string` | **Yes** | Runtime config JSON (usually `"plugin.json"`). Defaults only; `custom` must be an object (e.g. `{}`); unique field/view IDs. |
| `files.js` | `string` | No | Ready-to-run JS (`plugin.js` or `dist/plugin.js`). Thymer runs no build step on install. |
| `files.css` | `string` | No | Optional separate stylesheet (omit if using `this.ui.injectCSS()`). |
| `description` | `string` | No | Short summary shown in Install/Load Plugin dialog |
| `homepage` | `string` | No | Documentation or repository URL |
| `screenshot` | `string` | No | Relative image path or URL |

### Hard Size Limits
- `thymer-plugin.json`: **256 KiB** max
- Combined `js` + `css` + `config`: **5 MiB** max
- `css` alone: **1 MiB** max
- `config` alone: **1 MiB** max

## 2. Runtime Configuration: `plugin.json` (`PluginConfiguration`)

Minimal global plugin starter:
```json
{
  "ver": 1,
  "name": "My Plugin",
  "icon": "puzzle",
  "description": "My first plugin!"
}
```

### Reading & Persisting `custom` Config at Runtime
- Read: `const cfg = this.getConfiguration(); const opt = cfg.custom?.myKey;`
- Persist (`CollectionPlugin` / `DynCollectionPlugin`): `await this.collection.saveConfiguration(cfg);`
- Persist (`AppPlugin`): `await this.data.getPluginByGuid(this.getGuid())?.saveConfiguration(cfg);`

### Full `PluginConfiguration` Type (`types.d.ts`)
```ts
type PluginConfiguration = {
    ver: number;
    icon: string;
    color?: number | null;                    // index into ENUM_COLORS, null for default
    name: string;
    item_name: string;                        // singular item label in collection
    description: string;
    off?: boolean;                            // global plugin only: when true, code not executed
    show_sidebar_items: boolean;              // legacy; prefer sidebar_display_mode
    show_cmdpal_items: boolean;
    sidebar_display_mode?: {
        mode: "custom" | "date_created" | "date_modified" | "group_by_field" | "hidden_completely" | "hidden_records" | "list" | "nest_by_field" | "nested";
        field_id?: string;
    };
    sidebar_action?: {
        guid: string | null;
        action: "overview" | "record" | "first";
    };
    default_banner?: PropertyFileValue | null;
    views: CollectionView[];
    fields: PropertyField[];
    page_field_ids?: string[];                // legacy
    property_sets?: PropertySet[];            // { id: string; name: string; member_ids: string[] }
    property_style?: "pills" | "table";       // missing means "table"
    property_set_default?: "filled" | "all" | string;
    property_pinned?: string[];               // visible even when empty in "filled" set
    sidebar_record_sort_field_id: string;
    sidebar_record_sort_dir: "asc" | "desc";
    managed: {                                // locks sections in Collection Settings as plugin-managed
        fields: boolean;
        views: boolean;
        sidebar: boolean;
    };
    custom?: { [x: string]: any };            // plugin-specific defaults (must be object)
    home: boolean;
    related_query?: string;                   // query for Related section on pages
};
```

### `PropertyField` & `PropertyChoiceOption`
```ts
type PropertyField = {
    id: string;                               // unique within collection
    label: string;
    type: "text" | "number" | "choice" | "datetime" | "user" | "record" | "hashtag" | "url" | "file" | "image" | "dynamic" | "artifact" | "banner";
    icon: string;
    active: boolean;
    many: boolean;
    read_only: boolean;
    choices?: PropertyChoiceOption[];
    min_length?: number;
    number_format?: "plain" | "formatted" | "USD" | "EUR" | "GBP" | "JPY" | "CAD" | "AUD" | "CHF" | "CNY" | "SEK" | "NOK";
    filter_colguid?: string;                  // for type: "record" (Page Link)
};

type PropertyChoiceOption = {
    id: string;
    label: string;
    icon: string;
    color: string;                            // string index into ENUM_COLORS ("0".."14")
    active: boolean;
};
```

### `CollectionView`
```ts
type CollectionView = {
    id: string;                               // unique within collection
    label: string;
    description: string;
    type: "table" | "list" | "board" | "gallery" | "calendar" | "record" | "custom";
    icon: string;
    shown: boolean;
    read_only: boolean;
    sort_field_id: string | null;
    sort_dir: "asc" | "desc";
    group_by_field_id: string | null;
    group_by_field_bucket?: "week" | "month" | "quarter" | "year";
    field_ids: string[];
    query?: string;
    invalid_query?: string;
    single_record_guid?: string;
    opts?: { [x: string]: any };
    result_type?: string;                     // Dynamic Collection: "document"
    source_collections?: string[];            // Dynamic Collection: collection GUIDs or ["*"]
};
```
