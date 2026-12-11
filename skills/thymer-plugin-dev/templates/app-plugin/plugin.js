class Plugin extends AppPlugin {
    onLoad() {
        this._eventIds = [];
        this._timer = null;

        this._statusBarItem = this.ui.addStatusBarItem({
            label: this._formatClock(),
            icon: "ti-clock",
            tooltip: "Click to show plugin status",
            onClick: () => this._showStatus()
        });

        this._command = this.ui.addCommandPaletteCommand({
            label: "Starter Plugin: Show Status",
            icon: "ti-clock",
            onSelected: () => this._showStatus()
        });

        this._timer = setInterval(() => {
            if (this._statusBarItem) {
                this._statusBarItem.setLabel(this._formatClock());
            }
        }, 30000);

        const reloadId = this.events.on("reload", () => {
            if (this._statusBarItem) {
                this._statusBarItem.setLabel(this._formatClock());
            }
        });
        this._eventIds.push(reloadId);
    }

    onUnload() {
        if (this._timer) {
            clearInterval(this._timer);
            this._timer = null;
        }
        if (this._eventIds) {
            for (const id of this._eventIds) {
                this.events.off(id);
            }
            this._eventIds = [];
        }
        if (this._statusBarItem) {
            this._statusBarItem.remove();
            this._statusBarItem = null;
        }
        if (this._command) {
            this._command.remove();
            this._command = null;
        }
    }

    _formatClock() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }

    _showStatus() {
        const recordCount = this.data.getAllRecords().length;
        this.ui.addToaster({
            title: "Starter App Plugin",
            message: `Workspace records loaded: ${recordCount}`,
            dismissible: true,
            autoDestroyTime: 4000
        });
    }
}
