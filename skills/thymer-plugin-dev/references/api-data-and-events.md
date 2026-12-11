# Thymer Plugin Data, Records, Line Items, Events & WebSocket APIs

Primary source: `github.com/thymerapp/thymer-plugin-sdk/types.d.ts` (4,905 lines) and `https://thymer.com/docs/plugins/plugin-api-reference`.

## 1. `DataAPI` (`this.data`)

- `getAllRecords(): PluginRecord[]`
- `createNewRecord(title: string): string | null` — returns GUID; returns `null` on `AppPlugin`, `DynCollectionPlugin`, or failure
- `getRecord(guid: string): PluginRecord | null`
- `getLineItem(guid: string): Promise<PluginLineItem | null>`
- `getAllCollections(): Promise<PluginCollectionAPI[]>`
- `getAllGlobalPlugins(): Promise<PluginGlobalPluginAPI[]>`
- `getAllDynamicCollections(): Promise<PluginDynamicCollectionAPI[]>`
- `createGlobalPlugin(): Promise<PluginGlobalPluginAPI | null>`
- `createCollection(): Promise<PluginCollectionAPI | null>`
- `getPluginByGuid(guid: string): PluginGlobalPluginAPI | PluginCollectionAPI | PluginDynamicCollectionAPI | null`
- `getActiveUsers(): PluginUser[]`
- `searchByQuery(query: string, maxResults?: number): Promise<PluginSearchResult>` (`maxResults` default `100`; returns `{ error: string; records: PluginRecord[]; lines: PluginLineItem[] }`)
- `uploadBlob(file: File): Promise<PluginBlob | null>`
- `getBlobFromPropertyFileValue(fileValue: PropertyFileValue): Promise<PluginBlob | null>`

## 2. Collection & Plugin Handle APIs

### Shared Base (`PluginPluginAPIBase`)
`guid: string`, `previewPlugin(conf, code, css, showEditDialog)`, `discardPreviewPlugin()`, `trashPlugin()`, `untrashPlugin()`, `savePlugin(conf, code): Promise<boolean>`, `saveConfiguration(conf): Promise<boolean>`, `saveCode(code): Promise<boolean>`, `saveCSS(css): Promise<boolean>`

### `PluginCollectionAPI` (`this.collection` in `CollectionPlugin`)
- `getGuid(): string`, `getName(): string`, `getConfiguration(): PluginConfiguration`, `getExistingCodeAndConfig(): { code; css; json }`
- `createRecord(recordName?: string): string | null`
- `getAllRecords(): Promise<PluginRecord[]>`
- `isJournalPlugin(): boolean`, `getJournalRecord(user: PluginUser, date?: DateTime): Promise<PluginRecord | null>`
- `getBanner(): PropertyFileValue | null`, `setBanner(fileValue)`, `setBannerFromBlob(blob): boolean`
- `hasSubPages(): boolean`, `enableSubPages(enabled: boolean): Promise<boolean>`

### `PluginDynamicCollectionAPI` (`this.collection` in `DynCollectionPlugin`)
- `getGuid(): string`, `getName(): string`, `getConfiguration(): PluginConfiguration`, `getExistingCodeAndConfig()`
- `getAllRecords(viewNameOrGuid: string): Promise<PluginRecord[]>` *(Note: requires `viewNameOrGuid` parameter)*

## 3. `PluginRecord`

- **Identity & metadata:** `guid`, `getName()`, `getIcon(includeCollectionIcon?)`, `getCreatedAt()`, `getUpdatedAt()`, `getJournalDetails(): { userGuid; date } | null`, `getBanner()`, `setBanner(v)`, `setBannerFromBlob(blob)`, `getSubPageOf()`, `setSubPageOf(parentGuid | null)`, `moveToCollection(targetCollection): Promise<boolean>`, `trash()`
- **Backlinks & export:**
  - `getBackReferenceRecords(): Promise<PluginRecord[]>`
  - `getBackReferences(): Promise<PluginBackReference[]>` (`{ record, kind: "line" | "property", lineItemGuid, propertyId }`)
  - `getAsMarkdown(options?: { experimental?: boolean }): Promise<{ filename: string; content: string } | null>` — **Experimental** (must pass `{ experimental: true }`)
- **Lines & content:**
  - `getLineItems(expandReferences?: boolean): Promise<PluginLineItem[]>` (`expandReferences` default `true`)
  - `createLineItem(parentItem, afterItem, type, segments, properties): Promise<PluginLineItem | null>`
  - `createArtifact(parentItem, afterItem, { title, html }): Promise<PluginLineItem | null>`
  - `insertFromMarkdown(markdown, parentItem, afterItem): Promise<boolean>`
  - `insertFromPlainText(text, parentItem, afterItem): Promise<boolean>`
  - `insertFromHTML(html, parentItem, afterItem): Promise<boolean>`
- **Property accessors:**
  - `getProperties(viewName: string | null): PluginProperty[]`, `getAllProperties(): PluginProperty[]`, `prop(nameOrGuid: string): PluginProperty | null`
  - Single-value shorthands: `number(n)`, `text(n)`, `choice(n)`, `date(n)`, `datetime(n)`, `user(n)`, `linkedRecord(n)`
  - Multi-value shorthands: `numbers(n)`, `texts(n)`, `selectedChoices(n)`, `dates(n)`, `datetimes(n)`, `users(n)`, `linkedRecords(n)`

## 4. `PluginProperty`

- Fields: `name: string`, `guid: string`
- **Readers:** `number()`, `numbers()`, `text()`, `texts()`, `choice()` (ID), `choiceLabel()`, `selectedChoices()`, `selectedChoiceLabels()`, `choices()`, `date()`, `dates()`, `datetime()`, `datetimes()`, `file()`, `files()`, `fileBlob()`, `user()`, `users()`, `linkedRecord()`, `linkedRecords()`, `isMultiValue()`, `count()`, `values()`
- **Writers:** `set(v)`, `addValue(v)`, `removeValue(v): boolean`, `removeValueAt(i): boolean`, `setFromDate(date | date[])`, `setChoice(labelOrId | string[]): boolean`, `addChoice(labelOrId): boolean`, `removeChoice(labelOrId): boolean`, `setFileFromBlob(blob): boolean`, `setFile(fileValue): boolean`

## 5. `PluginLineItem` & `PluginLineItemSegment`

- **Fields:** `guid`, `type: PluginLineItemType`, `record`, `parent_guid`, `children` (cached sync; prefer `await getChildren()`), `segments: PluginLineItemSegment[]`, `props: { [key: string]: any } | null`
- **Methods:** `setSegments(segments)`, `getCreatedAt()`, `getUpdatedAt()`, `getCreatedByGuid()`, `getUpdatedByGuid()`, `getRecord()`, `getChildren()`, `getParent()`, `getTreeContext(): Promise<{ ancestors; descendants }>`, `getTaskStatus()`, `isTaskCompleted()`, `setTaskStatus(status)`, `setMetaProperty(prop, val)`, `setMetaProperties(props)`, `setBlob(blob)`, `getBlob()`, `updateArtifact({ html, title? })`, `setHeadingSize(size)`, `getHeadingSize()`, `setHighlightLanguage(lang | null)`, `getHighlightLanguage()`, `setBlockStyle(style | null)`, `getBlockStyle()`, `setIcon(icon | null)`, `getIcon()`, `setLinkStyle(style | null)`, `getLinkStyle()`, `delete()` (**fails if item has children**), `move(newParent, afterItem)`
- **`PluginLineItemSegment`:** `new PluginLineItemSegment(type, text)`
  - `type`: `"text" | "bold" | "italic" | "code" | "link" | "icon" | "hashtag" | "mention" | "ref" | "linkobj" | "datetime"`
  - `text` payloads: `"linkobj"` → `{ link, title }`; `"ref"` → `{ guid, viewId?, title? }`; `"datetime"` → `DateTimeValue` or ISO/natural-language string.

## 6. `DateTime`, `PluginUser`, `PluginBlob`

- **`DateTime`:** `DateTime.dateOnly(y, m, d)`, `DateTime.timeOnly(h, m?, s?)`, `DateTime.dateAndTime(y, m, d, h, m, s)`, `DateTime.parseDateTimeString(input)`, `new DateTime(dateOrVal)`, `.value()`, `.toDate()`, `.getParts()`, `.setTime(h | null, m?, s?)`, `.setRangeEnd(end | null)`, `.getRangeEnd()`
- **`PluginUser`:** `guid`, `workspaceGuid`, `getAvatar()`, `isAdmin()`, `isOwner()`, `getLastSeenSeconds()`, `getDisplayName()`, `getEmail()`
- **`PluginBlob`:** `guid`, `fileName`, `contentType`, `fileSize`, `getCreatedAt()`, `download(): Promise<ArrayBuffer | null>`

## 7. `EventsAPI` (`this.events`) & `WebSocketAPI` (`this.ws`)

### `EventsAPI`
- `const id = this.events.on(eventName, callback, options?)` (`options = { collection?: string; record?: string }`; `'*'` = all collections; defaults to current collection in `CollectionPlugin`)
- `this.events.off(id)` — **call in `onUnload()`**
- **Base `PluginEvent`:** `eventName`, `source: { isLocal: boolean; userId: string | null }`, `collectionGuid`, `recordGuid`, `lineItemGuid`, `getCollection()`, `getRecord()`, `getSourceUser()`.
- **Events:**
  - Scoped: `"collection.created"`, `"collection.updated"`, `"global-plugin.created"`, `"global-plugin.updated"`, `"record.created"`, `"record.updated"`, `"lineitem.created"`, `"lineitem.updated"`, `"lineitem.undeleted"`, `"lineitem.deleted"`
  - Unscoped: `"record.moved"`, `"lineitem.moved"`, `"blob.updated"` (`status`: `0`=init, `1`=pending, `2`=done, `3`=failed), `"user.updated"`, `"panel.navigated"`, `"panel.closed"`, `"panel.focused"`, `"reload"`
- **Ordering note:** Event handlers run synchronously; `await` yields so later events may execute before continuations. Recompute derived caches on `onLoad` and `"reload"`.

### `WebSocketAPI` (`this.ws`)
- `broadcast(message: PluginWebSocketMessage): void`
- `send(message: PluginWebSocketMessage, toUsers?: PluginUser[] | null): void`
- `onMessage(callback: (msg: PluginWebSocketMessage) => void): () => void` (auto-cleaned on plugin unload; `PluginWebSocketMessage = { type: string; data: any; fromUserGuid?: string; fromPluginGuid?: string }`)
