/** Costumes of one's own: adding one from a file or from what Claude wrote, what to tell Claude, and taking one away again. */
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';

import {hungNow, readOwn} from './clawd.js';
import {box, button, CENTER, COLUMN, FILL} from './parts.js';
import {COSTUMES_DIR, textIn} from './settings.js';

const GUIDE = GLib.build_filenamev([GLib.path_get_dirname(GLib.filename_from_uri(import.meta.url)[0]), 'make-a-costume.md']);

export class Costumes {
    constructor(owner) {
        this.owner = owner;
        const add = button('Add a costume…', () => this.choose(), {css_classes: ['suggested-action', 'pill'], tooltip_text: 'From a file'});
        const paste = button('Paste', () => this.paste(), {css_classes: ['pill'], tooltip_text: 'What Claude wrote, after you copied it'});
        const tell = button('Copy what to tell Claude', () => this.tell(), {css_classes: ['pill'], tooltip_text: 'Everything Claude has to know to make one'});
        const row = box({spacing: 8, halign: CENTER}, add, paste, tell);
        this.row = row;
        this.help = new Gtk.Label({css_classes: ['dim-label', 'caption'], wrap: true, justify: Gtk.Justification.CENTER, max_width_chars: 60,
            label: 'Copy what to tell Claude, paste it into a new chat and add what you’d like, such as “a beekeeper with a net”. Copy what Claude writes, and press Paste here.'});
        this.wrong = box({orientation: COLUMN, spacing: 4});
        this.widget = box({orientation: COLUMN, spacing: 10, margin_top: 14, margin_start: 18, margin_end: 18, halign: FILL}, row, this.help, this.wrong);
    }

    /** Which of the files there nothing can be made of, and what is odd about the others. */
    show(isSmall) {
        this.row.orientation = isSmall ? COLUMN : Gtk.Orientation.HORIZONTAL;
        const {own, broken} = hungNow();
        const all = [...broken.map(({file, says}) => [`${file} can’t be used: ${says}`, 'error']), ...own.flatMap(({name, says}) => says.map(one => [`${name}: ${one}`, 'dim-label']))];
        const as = JSON.stringify(all);
        if (as === this.as)
            return;
        this.as = as;
        for (let one = this.wrong.get_first_child(); one; one = this.wrong.get_first_child())
            this.wrong.remove(one);
        all.slice(0, 8).forEach(([label, style]) => this.wrong.append(new Gtk.Label({label, wrap: true, css_classes: ['caption', style], justify: Gtk.Justification.CENTER, selectable: true})));
        this.wrong.visible = all.length > 0;
    }

    tell() {
        const text = textIn(Gio.File.new_for_path(GUIDE));
        if (text === null)
            return this.owner.say('That part of Clawd is missing. Install him again.');
        this.owner.window.get_clipboard().set(text);
        this.owner.say('Copied. Paste it into a new chat with Claude');
    }

    paste() {
        const board = this.owner.window.get_clipboard();
        board.read_text_async(null, (_, result) => {
            let text = null;
            try {
                text = board.read_text_finish(result);
            } catch {
                // Something else is on it, such as a picture.
            }
            this.take(text ?? '', null);
        });
    }

    choose() {
        const filters = new Gio.ListStore({item_type: Gtk.FileFilter.$gtype});
        const json = new Gtk.FileFilter({name: 'Costumes'});
        json.add_suffix('json');
        filters.append(json);
        const dialog = new Gtk.FileDialog({title: 'Add a costume', accept_label: 'Add', filters});
        dialog.open_multiple(this.owner.window, null, (_, result) => {
            let files = null;
            try {
                files = dialog.open_multiple_finish(result);
            } catch {
                return; // nothing was picked
            }
            const picked = Array.from({length: files.get_n_items()}, (_, i) => files.get_item(i));
            const wrong = picked.filter(file => !this.take(textIn(file), file.get_basename()));
            if (picked.length > 1)
                this.owner.say(wrong.length === 0 ? `${picked.length} more hang in the wardrobe` : `${picked.length - wrong.length} of ${picked.length} hang in the wardrobe. Can’t be used: ${wrong.map(file => file.get_basename()).join(', ')}`);
        });
    }

    /** Puts it with the others if there is nothing wrong with it, and says whether it did. One by the same name takes the place of the one that was there. */
    take(text, basename) {
        const {owner} = this;
        const no = says => { owner.say(says); return false; };
        const found = text === null ? {wrong: 'the file can’t be read, or it is too long'} : readOwn(text);
        if ('wrong' in found)
            return no(`That can’t be used: ${found.wrong}`);
        // A file from somewhere else keeps its name, since a team may go by it. Large and small letters are the same there.
        const wanted = (basename && /^[\p{L}\p{N} _-]{1,60}\.json$/iu.test(basename) ? basename : found.file).toLowerCase();
        const called = hungNow().own.find(one => one.file.toLowerCase() === wanted)?.file ?? wanted;
        const file = Gio.File.new_for_path(GLib.build_filenamev([COSTUMES_DIR, called]));
        try {
            GLib.mkdir_with_parents(COSTUMES_DIR, 0o700);
            const before = file.query_exists(null) ? textIn(file) : null;
            this.write(file, found.text);
            this.see();
            owner.say(before === null ? `${found.name} hangs in the wardrobe` : `${found.name} took the place of the one before`, before === null ? () => this.remove(called, true) : () => { this.write(file, before); this.see(); });
            return true;
        } catch (e) {
            return no(`It couldn’t be saved: ${e.message}`);
        }
    }

    write(file, text) {
        file.replace_contents(new TextEncoder().encode(text), null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
    }

    /** Shows what there is by now. */
    see() {
        this.owner.reload();
        this.owner.look({tab: 'own'});
    }

    /** Into the trash, from where it can be taken back. */
    remove(called, isQuiet = false) {
        const {owner} = this;
        const file = Gio.File.new_for_path(GLib.build_filenamev([COSTUMES_DIR, called]));
        const text = textIn(file);
        const own = hungNow().own.find(one => one.file === called);
        try {
            try {
                file.trash(null);
            } catch {
                file.delete(null);
            }
        } catch (e) {
            return owner.say(`It couldn’t be removed: ${e.message}`);
        }
        this.see();
        if (!isQuiet && text !== null)
            owner.say(`${own?.name ?? called} is gone`, () => { this.write(file, text); this.see(); });
    }
}
