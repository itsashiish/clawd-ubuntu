/** What people made themselves or got from somebody: adding costumes, characters and animations from files, a folder, a .zip or from what Claude wrote, and taking them away again. */
import Adw from 'gi://Adw?version=1';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';

import {fileNamed, hungNow, readOwn, setNamed, setsNow, taughtNow} from './clawd.js';
import {box, button, CENTER, COLUMN, FILL, name} from './parts.js';
import {ANIMATIONS_DIR, COSTUMES_DIR, inFolder, textIn} from './settings.js';

const HERE = GLib.path_get_dirname(GLib.filename_from_uri(import.meta.url)[0]);
const GUIDES = {costume: 'make-a-costume.md', animation: 'make-an-animation.md'};
const FOLDERS = {costume: COSTUMES_DIR, animation: ANIMATIONS_DIR};
const MARKET = 'https://samyin999.github.io/busy-clawd-marketplace/';
/** More than that is not one set, and somebody has picked the wrong folder. */
const MOST = 400;
/** The marketplace gives a set as a .zip. It is only looked into, and nothing of it is put anywhere by this. */
const LOOK_IN = `
import json, sys, zipfile
found = []
with zipfile.ZipFile(sys.argv[1]) as z:
    for one in z.infolist():
        if len(found) <= ${MOST} and not one.is_dir() and one.filename.lower().endswith('.json'):
            with z.open(one) as f:
                text = f.read(80001)
            found.append([one.filename, text.decode('utf-8', 'replace') if len(text) <= 80000 else None])
json.dump(found, sys.stdout)
`;
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const inside = (...names) => Gio.File.new_for_path(GLib.build_filenamev(names.filter(Boolean)));

/**
 * In which set something belongs, by where it was: the folder above those that the original keeps the two kinds in, or else the
 * one it is in. `null` for what is made for a terminal, or hidden.
 */
const setFor = (path, root) => {
    const folders = path.split('/').slice(0, -1);
    if (path.split('/').some(one => one.startsWith('.') || one === '__MACOSX' || /^(costumes|animations)-(?!desktop$)/.test(one)))
        return null;
    while (/^(costumes|animations)(-desktop)?$/.test(folders.at(-1) ?? ''))
        folders.pop();
    const set = folders.at(-1) ?? root;
    return set === 'Yours' ? '' : setNamed(set) || 'A set';
};

export class Costumes {
    constructor(owner) {
        this.owner = owner;
        this.row = this.buttons('costume');
        this.help = new Gtk.Label({css_classes: ['dim-label', 'caption'], wrap: true, justify: Gtk.Justification.CENTER, max_width_chars: 62,
            label: 'Copy what to tell Claude, paste it into a new chat and add what you’d like, such as “a beekeeper with a net” or “a small dragon instead of a mini”. Copy what Claude writes, and press Paste here.'});
        const market = new Gtk.LinkButton({uri: MARKET, label: 'Free sets made by others', halign: CENTER, tooltip_text: 'Opens the marketplace of busy-clawd, the original, in the browser. Download one there and add the .zip here'});
        this.wrong = box({orientation: COLUMN, spacing: 4});
        this.chips = new Adw.WrapBox({align: .5, child_spacing: 6, line_spacing: 6});
        this.what = new Gtk.Label({css_classes: ['dim-label', 'caption'], wrap: true, natural_wrap_mode: Gtk.NaturalWrapMode.NONE, valign: CENTER});
        this.away = button('Remove this set', () => this.removeSet(this.owner.view.set), {css_classes: ['flat', 'caption']});
        this.about = box({spacing: 8, halign: CENTER}, this.what, this.away);
        this.adding = box({orientation: COLUMN, spacing: 10}, this.row, this.help, market);
        this.widget = box({orientation: COLUMN, spacing: 10, margin_top: 14, margin_start: 18, margin_end: 18, halign: FILL}, this.chips, this.about, this.adding, this.wrong);
    }

    /** What one can press for a costume, or for an animation on the page with his moves. */
    buttons(kind) {
        const add = button('Add…', () => this.choose(), {css_classes: ['suggested-action', 'pill'], tooltip_text: 'One file or several, or a set as a .zip'});
        const folder = button('Add a folder…', () => this.chooseFolder(), {css_classes: ['pill'], tooltip_text: 'A whole set at once'});
        const paste = button('Paste', () => this.paste(), {css_classes: ['pill'], tooltip_text: 'What Claude wrote, after you copied it'});
        const tell = button('Copy what to tell Claude', () => this.tell(kind), {css_classes: ['pill'], tooltip_text: 'Everything Claude has to know to make one'});
        // Next to each other where there is room for it.
        const row = new Adw.WrapBox({align: kind === 'costume' ? .5 : 0, child_spacing: 8, line_spacing: 8});
        (kind === 'costume' ? [add, folder, paste, tell] : [add, paste, tell]).forEach(one => row.append(one));
        return row;
    }

    /** Which of the files there nothing can be made of, and what is odd about the others. */
    faults(kind, set) {
        const {own, broken} = kind === 'costume' ? hungNow() : taughtNow();
        const isIts = one => set === undefined || one.set === set;
        return [...broken.filter(isIts).map(({file, says}) => [`${file} can’t be used: ${says}`, 'error']), ...own.filter(isIts).flatMap(({name: called, says}) => says.map(one => [`${called}: ${one}`, 'dim-label']))];
    }

    tellFaults(where, all) {
        const as = JSON.stringify(all);
        if (as === where.as)
            return;
        where.as = as;
        for (let one = where.get_first_child(); one; one = where.get_first_child())
            where.remove(one);
        all.slice(0, 8).forEach(([label, style]) => where.append(new Gtk.Label({label, wrap: true, css_classes: ['caption', style], justify: Gtk.Justification.CENTER, selectable: true})));
        if (all.length > 8)
            where.append(new Gtk.Label({label: `And ${all.length - 8} more`, css_classes: ['caption', 'dim-label']}));
        where.visible = all.length > 0;
    }

    show(isSmall) {
        const {owner, chips} = this;
        const sets = setsNow();
        // The one that was open may be gone.
        if (owner.view.set && !sets.some(({id}) => id === owner.view.set))
            owner.view.set = '';
        const set = owner.view.set ?? '';
        this.tellFaults(this.wrong, this.faults('costume', set));
        const as = JSON.stringify([sets.map(({id}) => id), set]);
        if (as !== this.setsAs) {
            this.setsAs = as;
            const had = chips.get_focus_child() !== null;
            chips.remove_all();
            [['', 'Single ones'], ...sets.map(({id}) => [id, id])].forEach(([id, label]) => {
                const isOpen = id === set;
                const chip = button(label, () => owner.look({set: id}), {css_classes: ['flat', 'clawd-tab', ...(isOpen ? ['clawd-on'] : [])]});
                name(chip, isOpen ? `${label}, open` : label);
                chips.append(chip);
                if (isOpen && had)
                    chip.grab_focus();
            });
        }
        chips.visible = sets.length > 0;
        const its = sets.find(({id}) => id === set);
        this.about.visible = its !== undefined;
        // In a set there is only what belongs to it.
        this.adding.visible = its === undefined;
        this.about.orientation = isSmall ? COLUMN : Gtk.Orientation.HORIZONTAL;
        if (its)
            this.what.label = [[its.teams, 'team'], [its.costumes, 'costume'], [its.characters, 'character'], [its.animations, 'animation']].filter(([n]) => n > 0).map(([n, one]) => many(n, one)).join(', ') + (its.animations > 0 ? ' on the Moves page' : '');
    }

    tell(kind) {
        const text = textIn(inside(HERE, GUIDES[kind]));
        if (text === null)
            return this.owner.say('That part of Clawd is missing. Install him again.');
        this.owner.window.get_clipboard().set(text);
        this.owner.say('Copied. Paste it into a new chat with Claude');
    }

    // ---- Getting some ----

    paste() {
        const board = this.owner.window.get_clipboard();
        board.read_text_async(null, (_, result) => {
            let text = null;
            try {
                text = board.read_text_finish(result);
            } catch {
                // Something else is on it, such as a picture.
            }
            this.take([{name: null, set: '', text: text ?? ''}]);
        });
    }

    choose() {
        const filters = new Gio.ListStore({item_type: Gtk.FileFilter.$gtype});
        const fits = new Gtk.FileFilter({name: 'Costumes, animations and sets'});
        ['json', 'zip'].forEach(one => fits.add_suffix(one));
        filters.append(fits);
        const dialog = new Gtk.FileDialog({title: 'Add costumes and animations', accept_label: 'Add', filters});
        dialog.open_multiple(this.owner.window, null, (_, result) => {
            let files = null;
            try {
                files = dialog.open_multiple_finish(result);
            } catch {
                return; // nothing was picked
            }
            this.open(Array.from({length: files.get_n_items()}, (_, i) => files.get_item(i))).catch(e => this.owner.say(`That didn’t work: ${e.message}`));
        });
    }

    chooseFolder() {
        const dialog = new Gtk.FileDialog({title: 'Add a whole set', accept_label: 'Add'});
        dialog.select_folder(this.owner.window, null, (_, result) => {
            try {
                this.take(this.lookInto(dialog.select_folder_finish(result)));
            } catch {
                // nothing was picked
            }
        });
    }

    /** Files that were picked. Several may belong together, which only who picked them knows. */
    async open(picked) {
        const isZip = file => /\.zip$/i.test(file.get_basename());
        const zips = [];
        for (const file of picked.filter(isZip))
            zips.push(...await this.unpack(file));
        const files = picked.filter(file => !isZip(file)).map(file => ({name: file.get_basename(), set: '', text: textIn(file)}));
        if (files.length > 1) {
            const set = await this.askForSet(files.length, setNamed(picked.find(file => !isZip(file)).get_parent()?.get_basename() ?? ''));
            if (set === null)
                return;
            files.forEach(one => { one.set = set; });
        }
        this.take([...files, ...zips]);
    }

    askForSet(n, called) {
        return new Promise(done => {
            const entry = new Adw.EntryRow({title: 'Name of the set', text: ['Downloads', 'Desktop'].includes(called) ? '' : called, activates_default: true});
            const list = new Gtk.ListBox({selection_mode: Gtk.SelectionMode.NONE, css_classes: ['boxed-list']});
            list.append(entry);
            const dialog = new Adw.AlertDialog({heading: `Do these ${n} belong together?`, body: 'A set stands together in the wardrobe under its name, and can be removed at once.', extra_child: list, default_response: 'set', close_response: 'cancel'});
            dialog.add_response('cancel', 'Cancel');
            dialog.add_response('single', 'Add one by one');
            dialog.add_response('set', 'Add as a set');
            dialog.set_response_appearance('set', Adw.ResponseAppearance.SUGGESTED);
            const fits = () => dialog.set_response_enabled('set', setNamed(entry.text) !== '');
            entry.connect('changed', fits);
            fits();
            dialog.connect('response', (_, said) => done(said === 'set' ? setNamed(entry.text) : said === 'single' ? '' : null));
            dialog.present(this.owner.window);
            this.asks = dialog;
        });
    }

    unpack(file) {
        return new Promise((done, fail) => {
            const looks = Gio.Subprocess.new(['/usr/bin/python3', '-I', '-c', LOOK_IN, file.get_path() ?? ''], Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
            looks.communicate_utf8_async(null, null, (_, result) => {
                try {
                    const [, said] = looks.communicate_utf8_finish(result);
                    if (!looks.get_successful())
                        throw new Error(`${file.get_basename()} can’t be opened`);
                    done(this.sorted(JSON.parse(said), file.get_basename().replace(/\.zip$/i, '')));
                } catch (e) {
                    fail(e);
                }
            });
        });
    }

    /** All that is in a folder and in those in it, as far down as the original ever puts anything. */
    lookInto(folder) {
        const found = [];
        const go = (at, before, deep) => {
            const {files, folders} = inFolder(at);
            for (const {name: file} of files) {
                if (found.length <= MOST)
                    found.push([`${before}${file}`, setFor(`${before}${file}`, '') === null ? null : textIn(at.get_child(file))]);
            }
            if (deep > 0)
                folders.forEach(one => go(at.get_child(one), `${before}${one}/`, deep - 1));
        };
        go(folder, '', 3);
        return this.sorted(found, folder.get_basename());
    }

    sorted(found, root) {
        return found.map(([path, text]) => ({name: path.split('/').at(-1), set: setFor(path, root), text})).filter(({set}) => set !== null);
    }

    // ---- Putting them with the others ----

    /** Whatever there is nothing wrong with. One by the same name takes the place of the one that was there. Answers how many. */
    take(all) {
        const {owner} = this;
        const no = says => { owner.say(says); return 0; };
        if (all.length === 0)
            return no('There is no costume or animation in there');
        if (all.length > MOST)
            return no(`That is more than ${MOST} files. Pick the folder of one set`);
        const wrong = [];
        const ready = all.flatMap(({name: basename, set, text}) => {
            const found = text === null ? {wrong: 'the file can’t be read, or it is too long'} : readOwn(text);
            if (!('wrong' in found))
                // A file from somewhere else keeps its name, since a team may go by it.
                return [{...found, file: basename ? fileNamed(basename, found.file) : found.file, set}];
            wrong.push({file: basename, says: found.wrong});
            return [];
        });
        if (ready.length === 0)
            return no(all.length === 1 ? `That can’t be used: ${wrong[0].says}` : `None of the ${all.length} files can be used. ${wrong[0].file}: ${wrong[0].says}`);
        // A set that is there already under a name that only differs in large and small letters is the same one.
        const known = setsNow().map(({id}) => id);
        ready.forEach(one => { one.set = known.find(id => id.toLowerCase() === one.set.toLowerCase()) ?? one.set; });
        const before = [];
        try {
            for (const [key, its] of Map.groupBy(ready, ({kind, set}) => `${kind}/${set}`))
                before.push(...this.put(FOLDERS[its[0].kind], key.slice(key.indexOf('/') + 1), its));
        } catch (e) {
            this.back(before);
            return no(`It couldn’t be saved: ${e.message}`);
        }
        const [first] = ready;
        const animations = ready.filter(({kind}) => kind === 'animation').length;
        // To where it can be seen.
        const isMoves = animations === ready.length;
        this.see(isMoves ? 'moves' : 'wardrobe', isMoves ? undefined : ready.find(({kind}) => kind === 'costume').set);
        const said = ready.length > 1
            ? `${first.set ? `${first.set}: ` : ''}${many(ready.length, 'file')} added${animations > 0 && !isMoves ? `, and the ${many(animations, 'animation')} among them ${animations === 1 ? 'is' : 'are'} on the Moves page` : ''}`
            : before[0].text !== null ? `${first.name} took the place of the one before` : isMoves ? `${first.name} is one of his moves now` : `${first.name} hangs in the wardrobe`;
        owner.say(wrong.length === 0 ? said : `${said}. Can’t be used: ${wrong.slice(0, 3).map(({file}) => file).join(', ')}${wrong.length > 3 ? ` and ${wrong.length - 3} more` : ''}`, () => { this.back(before); this.see(); });
        return ready.length;
    }

    /** Writes these into a set, or beside the sets, and answers what was there before. A new set is made beside its place, so that it is there all at once. */
    put(dir, set, its) {
        const folder = inside(dir, set);
        const isNew = set !== '' && !folder.query_exists(null);
        const into = isNew ? inside(dir, `.${GLib.uuid_string_random()}`) : folder;
        GLib.mkdir_with_parents(into.get_path(), 0o700);
        const there = new Map(inFolder(into).files.map(({name: file}) => [file.toLowerCase(), file]));
        const before = its.map(({file, text}) => {
            const called = there.get(file.toLowerCase()) ?? file;
            const at = into.get_child(called);
            const was = {folder, file: called, text: there.has(file.toLowerCase()) && !isNew ? textIn(at) : null, set};
            this.write(at, text);
            return was;
        });
        if (isNew)
            into.move(folder, Gio.FileCopyFlags.NONE, null, null);
        return before;
    }

    /** As it was before some were put there or taken away. */
    back(before) {
        for (const {folder, file, text, set} of before) {
            try {
                if (text !== null) {
                    GLib.mkdir_with_parents(folder.get_path(), 0o700);
                    this.write(folder.get_child(file), text);
                    continue;
                }
                folder.get_child(file).delete(null);
                // A set with nothing left in it is none.
                if (set !== '')
                    folder.delete(null);
            } catch {
                // It is gone already, or there is something else in the folder.
            }
        }
    }

    write(file, text) {
        file.replace_contents(new TextEncoder().encode(text), null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
    }

    /** Shows what there is by now. */
    see(page, set) {
        const {owner} = this;
        owner.reload();
        if (page)
            owner.stack.visible_child_name = page;
        if (set !== undefined)
            owner.look({tab: 'own', set});
    }

    // ---- Taking them away ----

    /** Into the trash, from where it can be taken back. */
    throwAway(file) {
        try {
            file.trash(null);
        } catch {
            file.delete(null);
        }
    }

    remove(called, {kind = 'costume', set = ''} = {}) {
        const {owner} = this;
        const folder = inside(FOLDERS[kind], set);
        const text = textIn(folder.get_child(called));
        const own = (kind === 'costume' ? hungNow() : taughtNow()).own.find(one => one.file === called && one.set === set);
        try {
            this.throwAway(folder.get_child(called));
            if (set !== '' && inFolder(folder).files.length === 0)
                folder.delete(null);
        } catch (e) {
            // It is the folder that stays when there is something else in it.
            if (folder.get_child(called).query_exists(null))
                return owner.say(`It couldn’t be removed: ${e.message}`);
        }
        this.see();
        if (text !== null)
            owner.say(`${own?.name ?? called} is gone`, () => { this.back([{folder, file: called, text, set}]); this.see(); });
    }

    /** A whole set, with its animations. */
    removeSet(set) {
        const {owner} = this;
        const before = [];
        try {
            for (const dir of Object.values(FOLDERS)) {
                const folder = inside(dir, set);
                const {files} = inFolder(folder);
                if (!set || !folder.query_exists(null))
                    continue;
                before.push(...files.map(({name: file}) => ({folder, file, text: textIn(folder.get_child(file)), set})).filter(({text}) => text !== null));
                try {
                    folder.trash(null);
                } catch {
                    files.forEach(({name: file}) => folder.get_child(file).delete(null));
                    folder.delete(null);
                }
            }
        } catch (e) {
            this.see();
            return owner.say(`Not all of it could be removed: ${e.message}`);
        }
        this.see('wardrobe', '');
        owner.say(`${set} is gone`, () => { this.back(before); this.see('wardrobe', set); });
    }
}
