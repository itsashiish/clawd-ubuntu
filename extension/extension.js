/**
 * Loads Clawd, who lives in main.js. GNOME Shell never reads a file twice while it runs, so install.sh puts each version of
 * him into a folder of its own, and the newest is taken from there. That way an update doesn't need a restart.
 */
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

/** Tells install.sh that this loader is running. It is gone after a restart. */
const MARK = `${GLib.get_user_runtime_dir()}/clawd-chat-loader`;

export default class ClawdLoader extends Extension {
    async enable() {
        this._isOn = true;
        try {
            const {default: ClawdChat} = await import(`file://${this._newest()}/main.js`);
            if (!this._isOn || this._clawd)
                return;
            this._clawd = new ClawdChat(this.path);
            this._clawd.enable();
            GLib.file_set_contents(MARK, '');
        } catch (e) {
            // Without a word he would just not be there.
            console.error(e);
            if (!this._hasTold)
                Main.notifyError('Clawd couldn’t start', `Restart the laptop once. If he still isn’t there, install him again. (${e.message})`);
            this._hasTold = true;
        }
    }

    _newest() {
        const names = [];
        const files = Gio.File.new_for_path(this.path).enumerate_children('standard::name', Gio.FileQueryInfoFlags.NONE, null);
        for (let info = files.next_file(null); info !== null; info = files.next_file(null)) {
            if (info.get_name().startsWith('version-'))
                names.push(info.get_name());
        }
        files.close(null);
        return names.length > 0 ? `${this.path}/${names.sort().at(-1)}` : this.path;
    }

    describe() {
        return this._clawd?.describe();
    }

    disable() {
        this._isOn = false;
        this._clawd?.disable();
        this._clawd = null;
        GLib.unlink(MARK);
    }
}
