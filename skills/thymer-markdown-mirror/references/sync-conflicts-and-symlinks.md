# Sync Behavior, Conflicts, Layouts & Symlinks Reference

Primary sources: `https://thymer.com/markdown-mirror`, `https://thymer.com/docs/markdown-mirror`, `https://thymer.com/docs/markdown-mirror/editing-with-agents-and-other-tools`, `https://thymer.com/docs/markdown-mirror/link-a-collection-into-a-project-folder`, `https://thymer.com/mcp`, `https://thymer.com/docs/help/troubleshooting`.

## 1. Layout Comparison: Desktop Two-Way Mirror vs. `thymercli` One-Way Export

### Desktop App Built-in Mirror (Two-Way Capable)
```text
My workspace/
  Projects/
    Launch plan.md
    _plugin.json
  Journal/
    2026-10-10.md
  files/
  trashed/
  .thymer/
    conflicts.json
```
- Runs **only** in the Thymer Desktop App while that workspace is open.
- If two desktop windows have the same workspace open, only one runs the mirror (the status dialog shows which window owns it).
- Dynamic Collections appear as a folder containing only their settings files; their pages remain in their source collection folders.
- Works offline against the local cache and syncs via Thymer's end-to-end encrypted sync when reconnected.
- Multi-machine setup: configure a separate mirror per machine in its own Desktop App and directory. **Never** copy `.thymer/` across machines.

### `thymercli` Export (`mdmirror` / `--markdown-mirror`, Strictly One-Way)
```text
~/thymer-export/
  My_Workspace-W1a2B3c4/
    Projects-P5e6F7g8/
      _meta.json
      plugin.js
      plugin.json
      Launch_plan-R9h0I1j2.md
      Fix_login_bug-R3k4L5m6.md
    Journal-J7n8O9p0/
      2026-03-25.md
    files/
      banner-B1q2R3s4.jpg
    trashed/
      Old_task-R5t6U7v8.md
```
- Syncs strictly `Thymer → disk` incrementally (skips unchanged files and already-downloaded blobs).
- Changes on disk are **never** synced back to Thymer.

## 2. Conflict Resolution & Deletion Safety (Desktop Two-Way Mirror)

- **Non-overlapping edits:** If a page changes in Thymer and on disk simultaneously on different lines, the changes merge automatically.
- **Same-line conflict:** **Thymer's version wins.** The conflicting disk version is preserved in `.thymer/conflicts.json` so nothing is silently lost.
- **Whole-folder disappearance guard:** If an entire collection folder disappears at once (e.g., external drive disconnected), Thymer does **not** trash pages until you explicitly confirm in Settings.
- **Single file deletion:** Moves the page to Trash in Thymer (and puts the file in `trashed/`). Re-creating the file on disk creates a brand-new page instead of restoring — always restore from Trash inside Thymer.
- **Journal deletion:** Deleting `Journal/YYYY-MM-DD.md` on disk does not delete the journal page; the mirror restores the file.

## 3. Linking a Collection into a Code Project Folder

To let coding agents work inside a project repo while keeping notes synced with Thymer, link **from the project folder into the mirror collection folder** (never the reverse):

- **macOS / Linux:**
  ```bash
  ln -s "/Users/me/Documents/Thymer Markdown Mirror/ProjectA Docs" /Users/me/ProjectA/Documentation
  ```
- **Windows (Command Prompt):**
  ```cmd
  mklink /J "C:\Users\me\ProjectA\Documentation" "C:\Users\me\Documents\Thymer Markdown Mirror\ProjectA Docs"
  ```

### Symlink Constraints
- macOS **Finder aliases** do **not** work; use POSIX symlinks (`ln -s`).
- The mirror does **not** follow symlinks placed inside its own folder.
- The mirror's Output Directory itself cannot be a symlink.

## 4. Operational Edge Cases

- **Cloud-synced folders (Dropbox, iCloud, OneDrive, etc.):** Explicitly marked **experimental** in Thymer docs. Prefer a local non-synced directory.
- **Safe Mode:** Starting Thymer in Safe Mode (`?safe_mode=yes`, plugin error notice, or Troubleshoot diagnostics) pauses Markdown Mirror.
- **Workspace Rewind:** Running a workspace Rewind automatically turns off Markdown Mirror on every machine; re-enable it afterward.
- **Security & Backups:** Mirrored files are stored unencrypted in plaintext on disk, and deletions propagate immediately — do not treat the mirror as an encrypted store or point-in-time backup (use **Export and backups** for encrypted Full Data Exports).
