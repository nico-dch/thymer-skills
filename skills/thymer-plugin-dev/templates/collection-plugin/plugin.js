class Plugin extends CollectionPlugin {
    onLoad() {
        this._eventIds = [];

        // Synchronous formula property matching field label "Progress" in plugin.json
        this.properties.formula("Progress", ({ record }) => {
            const done = record.number("Completed");
            const planned = record.number("Planned");
            if (done == null || planned == null || planned <= 0) return null;
            return `${Math.round((100 * done) / planned)}%`;
        });

        // Custom view matching view label "Summary" (type: "custom") in plugin.json
        this.views.register("Summary", (viewContext) => {
            let root = null;

            const renderList = (records) => {
                if (!root || viewContext.isDestroyed()) return;
                root.textContent = "";

                const heading = document.createElement("h3");
                heading.textContent = `Projects (${records.length})`;
                root.appendChild(heading);

                const list = document.createElement("ul");
                for (const record of records) {
                    const li = document.createElement("li");
                    const statusLabel = record.prop("Status")?.choiceLabel() ?? "Unset";
                    const done = record.number("Completed");
                    const planned = record.number("Planned");
                    const pct =
                        done != null && planned != null && planned > 0
                            ? `${Math.round((100 * done) / planned)}%`
                            : "—";

                    const btn = this.ui.createButton({
                        icon: "ti-file-text",
                        label: `${record.getName()} [${statusLabel}] — ${pct}`,
                        onClick: () => viewContext.openRecordInThisPanel(record.guid)
                    });
                    li.appendChild(btn);
                    list.appendChild(li);
                }
                root.appendChild(list);
            };

            return {
                onLoad: () => {
                    root = document.createElement("div");
                    root.style.padding = "12px";
                    viewContext.getElement().appendChild(root);
                },
                onRefresh: ({ records }) => {
                    renderList(records);
                },
                onPanelResize: () => {},
                onDestroy: () => {
                    if (root) {
                        root.remove();
                        root = null;
                    }
                },
                onFocus: () => {},
                onBlur: () => {},
                onKeyboardNavigation: () => {}
            };
        });
    }

    onUnload() {
        if (this._eventIds) {
            for (const id of this._eventIds) {
                this.events.off(id);
            }
            this._eventIds = [];
        }
    }
}
