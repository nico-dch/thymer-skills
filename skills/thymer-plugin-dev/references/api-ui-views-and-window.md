# Thymer Plugin UI, Views, Properties, Panels, Window & Enums Reference

Primary source: `github.com/thymerapp/thymer-plugin-sdk/types.d.ts` and `https://thymer.com/docs/plugins/plugin-api-reference`.

## 1. `UIAPI` (`this.ui`)

### Safe DOM, Escaping & Helpers
- `createButton({ icon, label, onClick? }): HTMLElement`
- `createIcon(iconName: IconName): HTMLElement`
- `createDropdown({ attachedTo, options, inputPlaceholder?, showInputOnMobile?, width?, extraMarginY? }): { destroy: () => void }` (`options: { label, icon?, onSelected? }[]`)
- `htmlEscape(html: string): string` — always escape user text before inserting into HTML strings
- `$html(rawHtml: string): HTMLElement` — **only pass HTML you built yourself**
- `getSpinnerHtml(name: string): string`
- `bounce(element: Element | HTMLElement): void`

### CSS, Themes & Vibes
- `injectCSS(cssString: string): void` — scope collection styles with `[data-plugin="CollectionName"]`
- `registerVibe({ theme, vibeClass, label, cat, onApplied? }): () => void` (`cat`: `"" | "empty" | "banner" | "animated"`; adds `vibe-shift` + `vibeClass` to `<html>`; returns unregister function)
- `getThemes(): { id: string; name: string; appearance: "light" | "dark" }[]`
- `getCurrentTheme(): { light: string; dark: string; appearance: "light" | "dark" | "auto" } | null`
- `setTheme(themeId: string): boolean`

### Workspace Surfaces (Keep Returned Handles for `onUnload()`)
- `addCommandPaletteCommand({ label, icon, onSelected }): { remove }`
- `addStatusBarItem({ label?, htmlLabel?, icon?, tooltip?, onClick? }): { remove, setHtmlLabel, setLabel, setIcon, setTooltip, hide, show, getElement }`
- `addSidebarItem({ label, icon, tooltip?, onClick? }): { remove, setLabel, setIcon, setTooltip }`
- `addSidebarWidget(render: (container, { refresh }) => (() => void) | void): { remove, refresh }`
- `addToaster({ title, message?, messageHTML?, dismissible, autoDestroyTime?, primaryLabel?, secondaryLabel?, cancelLabel?, onPrimary?, onSecondary?, onCancel?, targetElement? }): { element, destroy, bounce, center }`

### Panels (`PluginPanel`)
- `getActivePanel(): PluginPanel | null`, `setActivePanel(panel)`, `closePanel(panel)`, `getPanels(): PluginPanel[]`
- `createPanel(options?: { afterPanel?: PluginPanel }): Promise<PluginPanel | null>`
- `registerCustomPanelType(panelId: string, fn: (panel: PluginPanel) => void): void`
- **`PluginPanel` methods:** `getId()`, `getType()`, `isActive()`, `isSidebar()`, `getNavigation()`, `navigateTo({ type, rootId, subId, workspaceGuid, state?, itemGuid?, highlight? })`, `navigateToCustomType(panelId)`, `navigateToJournal(user, date?)`, `getElement()`, `setTitle(title)`, `getActiveRecord()`, `getActiveCollection()`

## 2. `CollectionPlugin` Extra UI Hooks

- `customizeRecordTitle(({ record }) => string | null)`
- `customizeSidebarItems(({ records }) => Promise<PluginSidebarNode[]>)`
- `setSidebarWidget((container, { records, refresh }) => (() => void) | void): { remove, refresh }`
- `addCollectionNavigationButton({ label?, htmlLabel?, icon?, tooltip?, onlyWhenExpanded?, onClick? }): PluginNavigationButton`

## 3. `PropertiesAPI` (`this.properties` — Collection / Dynamic Collection)

- `formula(name, ({ record, prop }) => any): void` — synchronous; return `null` for blank
- `customSort(name, ({ records, propertyId, dir }) => PluginRecord[]): void`
- `render(name, ({ record, prop, view }) => HTMLElement | null): void`
- `populateChoices(name, ({ record, prop, defaultChoices }) => PropertyChoiceOption[]): void`

## 4. `ViewsAPI` (`this.views` — Collection / Dynamic Collection)

- `getAll(): PluginViewConfig[]`, `getByName(nameOrGuid): PluginViewConfig | null`, `getAllRecordsInView(viewNameOrGuid): Promise<PluginRecord[]>`
- `register(viewName, (viewContext: PluginViewContext) => hooks): void` — requires a view in `plugin.json` with `"type": "custom"`:
  ```ts
  {
      onLoad: () => void;
      onRefresh: ({ records, invalidatedGuids }: { records: PluginRecord[]; invalidatedGuids: Set<string> | null }) => void | Promise<void>; // null = render all
      onPanelResize: () => void;
      onDestroy: () => void;
      onFocus: () => void;
      onBlur: () => void;
      onKeyboardNavigation: ({ e }: { e: KeyboardEvent }) => void;
  }
  ```
- **Render hooks** (`viewName: string | null`; `null` targets all views of that type):
  - `afterRenderBoardCard(viewName, ({ record, view, element, columnElement, viewContext }) => void)`
  - `afterRenderBoardColumn(viewName, ({ view, columnElement, choiceId, viewContext }) => void)`
  - `afterRenderGalleryCard(viewName, ({ record, view, element, viewContext }) => void)`
  - `afterRenderTableCell(viewName, ({ record, view, prop, node, viewContext }) => void)`
  - `afterRenderCalendarEvent(viewName, ({ record, view, element, dateVal, viewContext }) => void)`
- **`PluginViewContext`:** `instanceId`, `isDestroyed()`, `setSortColumn(fieldName, dir)`, `getElement()`, `getVisiblePropertyIds()`, `getAllRecords()`, `getRecord(guid)`, `makeWideLayout()`, `makeNormalLayout()`, `supportsCreateRecord()`, `getRecordTypeName()`, `createRecord()`, `isViewingOldVersion()`, `openRecordInThisPanel(guid)`, `openRecordInOtherPanel(guid)`

## 5. `DesktopWindowAPI` (`this.window` — Desktop App Only)

Always guard with `if (this.window)` before calling:
`blur()`, `focus()`, `show()`, `hide()`, `maximize()`, `unmaximize()`, `minimize()`, `restore()`, `isFocused()`, `isVisible()`, `isMaximized()`, `isMinimized()`, `close()` (all return `Promise`).

## 6. Documented Constants & Enums (`types.d.ts`)

- **`PluginTaskStatus`:** `"none" | "done" | "started" | "waiting" | "billable" | "important" | "discuss" | "alert" | "starred" | "canceled"`
- **`PluginLineItemType`:** `"app" | "gplugin" | "document" | "empty" | "error" | "text" | "task" | "heading" | "ascii-banner" | "quote" | "block" | "olist" | "ulist" | "image" | "file" | "artifact" | "ref" | "table" | "table-cell" | "table-row" | "transclusion" | "query" | "media"`
- **`PluginBlockStyle`:** `"" | "quote" | "warning" | "note" | "row"`
- **`PluginLinkStyle`:** `"flames" | "outline" | "link-icons" | "link-buttons"`
- **`ENUM_COLORS`:** `red: "0"`, `orange: "1"`, `green: "2"`, `cyan: "3"`, `blue: "4"`, `purple: "5"`, `pink: "6"`, `fuchsia: "7"`, `rose: "8"`, `stone: "9"`, `teal: "10"`, `sky: "11"`, `indigo: "12"`, `zinc: "13"`, `yellow: "14"`
- **`IconName`:** Tabler icon names (`"ti-bug"`, `"ti-clock"`, etc., or bare name like `"puzzle"` / `"file-invoice"` in `plugin.json`).
- **`PluginProtocolAction` (`onProtocolAction`):** `{ rawUrl, accountHost, workspaceGuid, action, [key]: string | string[] }`.
