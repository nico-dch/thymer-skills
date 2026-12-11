class Plugin extends DynCollectionPlugin {
    onLoad() {
        this._eventIds = [];

        // Cross-collection formula property matching "Status Summary" in plugin.json
        this.properties.formula("Status Summary", ({ record }) => {
            const label = record.prop("Status")?.choiceLabel();
            if (!label) return null;
            const owner = record.user("Owner")?.getDisplayName();
            return owner ? `${label} (${owner})` : label;
        });

        // Note: In DynCollectionPlugin, this.collection is PluginDynamicCollectionAPI,
        // so fetching all records requires passing a view name or view GUID:
        //   const records = await this.collection.getAllRecords("All Items");
        const reloadId = this.events.on("reload", () => {
            // Recompute any derived in-memory state here if added later.
        });
        this._eventIds.push(reloadId);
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
