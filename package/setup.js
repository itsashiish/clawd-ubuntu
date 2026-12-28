/** The Clawd app: puts him on the message box, updates him, opens his wardrobe and takes him off, for whoever doesn't use a terminal. */
import Adw from 'gi://Adw?version=1';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';

const UUID = 'clawd-chat@itsashiish';
const PLACE = `${GLib.get_home_dir()}/.local/share/gnome-shell/extensions/${UUID}`;
const KEPT = `${GLib.get_user_config_dir()}/clawd-chat/wardrobe.json`;
/** There from the moment he runs, so without it the laptop still has to be restarted once. */
const RUNS = `${GLib.get_user_runtime_dir()}/clawd-chat-loader`;

const versionIn = folder => {
    try {
        return JSON.parse(new TextDecoder().decode(GLib.file_get_contents(`${folder}/metadata.json`)[1]))['version-name'];
    } catch {
        return null;
    }
};
const isRunning = () => GLib.file_test(RUNS, GLib.FileTest.EXISTS);
/** Whether one version, such as 0.10, comes after another, such as 0.9. */
const isAfter = (one, other) => {
    const [a, b] = [one, other].map(version => version.split('.').map(Number));
    const i = a.findIndex((n, k) => n !== (b[k] ?? 0));
    return i >= 0 && a[i] > (b[i] ?? 0);
};
/** Where he can be put on from: this app's own folder, or the installed package, whichever has the newer one. After an install from the terminal there may be neither. */
const SOURCE = [GLib.path_get_dirname(GLib.filename_from_uri(import.meta.url)[0]), '/usr/share/clawd-ubuntu']
    .filter(folder => GLib.file_test(`${folder}/install.sh`, GLib.FileTest.EXISTS) && versionIn(`${folder}/extension`) !== null)
    .reduce((best, folder) => (best === null || isAfter(versionIn(`${folder}/extension`), versionIn(`${best}/extension`)) ? folder : best), null);

const shell = new Gio.Settings({schema_id: 'org.gnome.shell'});
/** Whether he is switched on in GNOME's Extensions app. There is one switch for him, and one for all extensions. */
const isSwitchedOn = () => !shell.get_boolean('disable-user-extensions') && shell.get_strv('enabled-extensions').includes(UUID) && !shell.get_strv('disabled-extensions').includes(UUID);
const switchOn = () => {
    shell.set_boolean('disable-user-extensions', false);
    shell.set_strv('disabled-extensions', shell.get_strv('disabled-extensions').filter(one => one !== UUID));
    shell.set_strv('enabled-extensions', [...new Set([...shell.get_strv('enabled-extensions'), UUID])]);
    Gio.Settings.sync();
};

const kept = () => {
    try {
        return Object(JSON.parse(new TextDecoder().decode(GLib.file_get_contents(KEPT)[1])));
    } catch {
        return {};
    }
};
const isResting = () => {
    const left = (kept().hiddenUntil ?? 0) - Date.now();
    return left > 0 && left <= 3600_000;
};
const bringBack = () => Gio.File.new_for_path(KEPT).replace_contents(JSON.stringify({...kept(), hiddenUntil: 0}, null, 2), null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);

class Setup {
    constructor(app) {
        this.main = new Gtk.Button({css_classes: ['suggested-action', 'pill'], halign: Gtk.Align.CENTER});
        this.main.connect('clicked', () => this.press());
        this.off = new Gtk.Button({label: 'Take Clawd off', css_classes: ['pill'], halign: Gtk.Align.CENTER});
        this.off.connect('clicked', () => this.run([`${PLACE}/uninstall.sh`], 'Clawd is off. You can put him back any time.'));
        this.wait = new Gtk.Spinner({halign: Gtk.Align.CENTER, visible: false, width_request: 24, height_request: 24});
        const buttons = new Gtk.Box({orientation: Gtk.Orientation.VERTICAL, spacing: 12});
        [this.main, this.off, this.wait].forEach(one => buttons.append(one));
        this.page = new Adw.StatusPage({icon_name: 'clawd-ubuntu', child: buttons, vexpand: true});
        const view = new Adw.ToolbarView({content: this.page});
        view.add_top_bar(new Adw.HeaderBar());
        this.window = new Adw.ApplicationWindow({application: app, title: 'Clawd', default_width: 460, default_height: 560, content: view});
        this.window.connect('notify::is-active', () => this.window.is_active && !this.isBusy && this.refresh());
        this.show();
    }

    /** What there is to do now, with what has just happened if there is anything to say about it. */
    show(said = null) {
        const [has, brings] = [versionIn(PLACE), SOURCE && versionIn(`${SOURCE}/extension`)];
        this.next = has === null ? (SOURCE ? 'install' : 'gone')
            : brings && isAfter(brings, has) ? 'update'
            : !isSwitchedOn() ? 'switch'
            : !isRunning() ? 'restart'
            : isResting() ? 'back' : 'wardrobe';
        const [title, text, label] = {
            install: ['Clawd', 'He stands on the message box of the Claude desktop app and acts out what Claude is doing, in Chat and in Duet.', 'Put Clawd on'],
            gone: ['Clawd is off', 'You installed him from the terminal. Run install.sh there to put him back.', ''],
            switch: ['Clawd is switched off', 'He is switched off in GNOME’s Extensions app. His outfits and settings are still there.', 'Switch him on'],
            back: ['Clawd is having a break', 'You asked him to stay away for an hour. He comes back by himself.', 'Bring him back'],
            restart: ['One restart to go', 'Restart the laptop, then open Claude. Logging out isn’t enough the first time.', 'Restart…'],
            update: ['An update is here', `You have ${has}, and this is ${brings}. His outfits and settings stay.`, 'Update Clawd'],
            wardrobe: ['Clawd is on', 'Open Claude and he’s on the message box. Click him and he waves. Right-click him for his wardrobe.', 'Open his wardrobe'],
        }[this.next];
        this.page.title = title;
        this.page.description = said ?? text;
        this.main.label = label;
        this.main.visible = label !== '';
        this.off.visible = has !== null;
    }

    /** Something may have changed elsewhere. If not, what was said last stays. */
    refresh() {
        const [before, said] = [this.next, this.page.description];
        this.show();
        if (this.next === before)
            this.page.description = said;
    }

    press() {
        if (this.next === 'wardrobe')
            Gio.Subprocess.new(['gjs', '-m', `${PLACE}/wardrobe.js`], Gio.SubprocessFlags.NONE);
        else if (this.next === 'back') {
            bringBack();
            this.show('There he is.');
        } else if (this.next === 'switch') {
            switchOn();
            this.busy(true);
            // He is there after a moment, unless the laptop hasn't been restarted since he was put on.
            GLib.timeout_add(GLib.PRIORITY_DEFAULT, 2500, () => {
                this.busy(false);
                this.show();
                return GLib.SOURCE_REMOVE;
            });
        } else if (this.next === 'restart')
            Gio.Subprocess.new(['gnome-session-quit', '--reboot'], Gio.SubprocessFlags.NONE); // GNOME asks before it does
        else
            this.run([`${SOURCE}/install.sh`]);
    }

    run(script, said) {
        this.busy(true);
        const child = Gio.Subprocess.new(['bash', ...script], Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_MERGE);
        child.communicate_utf8_async(null, null, (_, result) => {
            let words = '';
            try {
                words = child.communicate_utf8_finish(result)[1] ?? '';
            } catch (error) {
                words = error.message;
            }
            this.busy(false);
            // The last thing the script said is why it stopped, or what still keeps him away.
            const last = words.trim().split(/\n\s*\n|\r|\n/).at(-1);
            this.show(!child.get_successful() || last.startsWith('Your extensions') ? last : said);
        });
    }

    busy(isBusy) {
        this.isBusy = isBusy;
        this.wait.visible = this.wait.spinning = isBusy;
        this.main.sensitive = this.off.sensitive = !isBusy;
    }
}

const app = new Adw.Application({application_id: 'io.github.itsashiish.ClawdSetup', flags: Gio.ApplicationFlags.DEFAULT_FLAGS});
app.connect('activate', () => {
    app.setup ??= new Setup(app);
    app.setup.window.present();
});
app.run([]);
