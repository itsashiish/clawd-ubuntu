/** The Clawd app: puts him on the message box, updates him, opens his wardrobe and takes him off, for whoever doesn't use a terminal. */
import Adw from 'gi://Adw?version=1';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';

const HERE = GLib.path_get_dirname(GLib.filename_from_uri(import.meta.url)[0]);
const PLACE = `${GLib.get_home_dir()}/.local/share/gnome-shell/extensions/clawd-chat@itsashiish`;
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
        this.show();
    }

    /** What there is to do now, with what has just happened if there is anything to say about it. */
    show(said) {
        const [has, brings] = [versionIn(PLACE), versionIn(`${HERE}/extension`)];
        this.next = has === null ? 'install' : !isRunning() ? 'restart' : has !== brings ? 'update' : 'wardrobe';
        const [title, text, label] = {
            install: ['Clawd', 'He stands on the message box of the Claude desktop app and acts out what Claude is doing, in Chat and in Duet.', 'Put Clawd on'],
            restart: ['One restart to go', 'Restart the laptop, then open Claude. Logging out isn’t enough the first time.', 'Restart…'],
            update: ['An update is here', `You have ${has}, and this is ${brings}. His outfits and settings stay.`, 'Update Clawd'],
            wardrobe: ['Clawd is on', 'Open Claude and he’s on the message box. Click him and he waves. Right-click him for his wardrobe.', 'Open his wardrobe'],
        }[this.next];
        this.page.title = title;
        this.page.description = said ?? text;
        this.main.label = label;
        this.off.visible = has !== null;
    }

    press() {
        if (this.next === 'wardrobe')
            Gio.Subprocess.new(['gjs', '-m', `${PLACE}/wardrobe.js`], Gio.SubprocessFlags.NONE);
        else if (this.next === 'restart')
            Gio.Subprocess.new(['gnome-session-quit', '--reboot'], Gio.SubprocessFlags.NONE); // GNOME asks before it does
        else
            this.run([`${HERE}/install.sh`]);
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
