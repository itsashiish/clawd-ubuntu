/** Clawd's wardrobe: a window of its own. What is picked here is saved at once, and the extension takes it from there. */
import Adw from 'gi://Adw?version=1';
import Gdk from 'gi://Gdk?version=4.0';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Graphene from 'gi://Graphene';
import Gtk from 'gi://Gtk?version=4.0';
import Pango from 'gi://Pango';

import {alone, cardsOf, favouritesFrom, HEIGHT, idOfAll, isDressed, lookOf, namesOf, NOBODY, outfitNow, PARTS, planFor, STANDS, stepped, surprise, TABS, TIMES, titleOf, nextAt, wearsAt, withLook} from './clawd.js';
import {Costumes} from './costumes.js';
import {Moves} from './moves.js';
import {box, button, CENTER, choice, COLUMN, END, name, ROW, turnOn} from './parts.js';
import {Schedule} from './schedule.js';
import {HOUR, isHidden, readSettings, writeSettings} from './settings.js';
import {Actor, addStyle, CSS, fill, paint, Theatre} from './stage.js';

const STYLE = `${CSS}
.clawd-tab { padding: 4px 10px 4px 6px; border-radius: 10px; font-weight: normal; transition: background 120ms ease-out; }
.clawd-tab.clawd-on { background: alpha(var(--accent-bg-color), .16); color: var(--accent-color); font-weight: 700; }
.clawd-card { padding: 12px 8px 10px; border-radius: 14px; background: var(--card-bg-color); color: var(--card-fg-color); box-shadow: 0 0 0 1px var(--card-shade-color); transition: background 120ms ease-out, box-shadow 120ms ease-out; }
.clawd-card:hover { box-shadow: 0 0 0 1px alpha(var(--accent-bg-color), .55); }
.clawd-card:active { background: alpha(var(--accent-bg-color), .08); }
.clawd-card.clawd-on { background: alpha(var(--accent-bg-color), .1); box-shadow: 0 0 0 2px var(--accent-bg-color); }
.clawd-card.clawd-on > overlay > box > label { font-weight: 700; }
button.clawd-move > overlay > box > label, button.clawd-move.clawd-on > overlay > box > label { font-weight: normal; }
.clawd-badge { padding: 1px 7px; border-radius: 9px; font-size: .78em; font-weight: 700; background: var(--accent-bg-color); color: var(--accent-fg-color); }
.clawd-move { font-weight: normal; }
.clawd-tick { margin: 2px; padding: 2px; border-radius: 9px; background: var(--accent-bg-color); color: var(--accent-fg-color); -gtk-icon-size: 12px; }
.clawd-day:checked { background: var(--accent-bg-color); color: var(--accent-fg-color); }
.clawd-remove { min-width: 24px; min-height: 24px; padding: 0; }
.clawd-chat { border-radius: 16px; background: var(--view-bg-color); box-shadow: inset 0 0 0 1px var(--card-shade-color); }
.clawd-chat .clawd-box { padding: 8px 16px; }
`;

/** Who stands where on the stage: in the same order as in the picture of a team, with him in the middle. */
const LINE_UP = [1, 2, 3, 0, 4, 5];
/** What hangs in the tabs that a search goes through. */
const SEARCHED = ['crews', 'hat', 'clothes', 'accessory', 'character'];
/** A little head for each tab, with something from it on. */
const HEADS = {favourites: {accessory: 'hearts'}, crews: {hat: 'pirate', accessory: 'patch'}, sets: {hat: 'chef', clothes: 'apron'}, hat: {hat: 'crown'}, clothes: {clothes: 'hero'}, accessory: {accessory: 'shades'}, character: {character: 'robot'}, own: {hat: 'propeller', accessory: 'pencil'}};
const TALL_HEAD = [-15, -27, 30, 18];
const BARE_HEAD = [-15, -22, 30, 18];
const PLACES = {
    left: ['Left', 'He makes room for an answer’s buttons'],
    centre: ['Centre', 'Minis on both sides, and room for the scroll arrow'],
    right: ['Right', 'By the microphone, his usual place'],
};

class Wardrobe {
    constructor(app) {
        this.kept = readSettings();
        this.view = {tab: 'crews', who: 0, part: 'everyone', set: ''};
        this.sought = '';
        // Until the window knows how wide it is, everyone is small, since nobody makes it smaller than they need.
        this.isSmall = true;

        this.stack = new Adw.ViewStack({vexpand: true});
        this.own = new Costumes(this);
        this.stack.add_titled_with_icon(this.dressing(), 'wardrobe', 'Wardrobe', 'avatar-default-symbolic');
        this.pages = {schedule: new Schedule(this), moves: new Moves(this)};
        this.stack.add_titled_with_icon(this.pages.schedule.widget, 'schedule', 'Schedule', 'alarm-symbolic');
        this.stack.add_titled_with_icon(this.pages.moves.widget, 'moves', 'Moves', 'media-playback-start-symbolic');
        this.stack.add_titled_with_icon(this.settings(), 'settings', 'Settings', 'emblem-system-symbolic');
        this.toasts = new Adw.ToastOverlay({child: this.stack});

        const switcher = new Adw.ViewSwitcher({stack: this.stack, policy: Adw.ViewSwitcherPolicy.WIDE});
        const bar = new Adw.HeaderBar({title_widget: switcher});
        const below = new Adw.ViewSwitcherBar({stack: this.stack});
        this.search = new Gtk.ToggleButton({icon_name: 'system-search-symbolic', tooltip_text: 'Search everything (Ctrl+F)'});
        this.search.bind_property('active', this.searchBar, 'search-mode-enabled', GObject.BindingFlags.BIDIRECTIONAL);
        this.stack.connect('notify::visible-child-name', () => { this.search.visible = this.stack.visible_child_name === 'wardrobe'; });
        bar.pack_start(this.search);
        const page = new Adw.ToolbarView({content: this.toasts});
        page.add_top_bar(bar);
        page.add_bottom_bar(below);
        this.window = new Adw.ApplicationWindow({application: app, title: 'Clawd’s wardrobe', default_width: 740, default_height: 820, width_request: 360, height_request: 420, content: page});
        // In a narrow window, or with large text, everyone is smaller and the two pages are picked below. Only the last one that
        // fits counts, so there is one for a window that is low as well.
        const fit = (condition, isSmall, isLow) => {
            const made = new Adw.Breakpoint({condition: Adw.BreakpointCondition.parse(condition)});
            if (isSmall) {
                made.add_setter(below, 'reveal', true);
                made.add_setter(bar, 'title-widget', new Adw.WindowTitle({title: 'Clawd’s wardrobe'}));
            }
            made.fit = {isSmall, isLow};
            this.window.add_breakpoint(made);
        };
        fit('max-width: 600sp', true, false);
        fit('max-height: 600sp', false, true);
        fit('max-width: 600sp and max-height: 600sp', true, true);
        this.window.connect('notify::current-breakpoint', () => this.fit());
        // One can just start to type.
        this.searchBar.set_key_capture_widget(this.window);
        const find = new Gio.SimpleAction({name: 'find'});
        find.connect('activate', () => { this.stack.visible_child_name = 'wardrobe'; this.search.active = true; this.entry.grab_focus(); });
        this.window.add_action(find);
        app.set_accels_for_action('win.find', ['<Control>f']);
        // Also from the shelf, where Enter has gone to.
        const keys = new Gtk.EventControllerKey();
        keys.connect('key-pressed', (_, key) => {
            if (key !== Gdk.KEY_Escape || !this.search.active)
                return Gdk.EVENT_PROPAGATE;
            this.search.active = false;
            return Gdk.EVENT_STOP;
        });
        this.window.add_controller(keys);
        const undressAll = new Gio.SimpleAction({name: 'undress-everyone'});
        undressAll.connect('activate', () => this.wear(NOBODY, 'Everyone is undressed'));
        this.window.add_action(undressAll);
        // They look at the pointer, wherever in the window it is.
        const motion = new Gtk.EventControllerMotion({propagation_phase: Gtk.PropagationPhase.CAPTURE});
        motion.connect('motion', (_, x) => this.actors.forEach(one => one.lookAt(x)));
        this.window.add_controller(motion);
        // The Clawd app can have changed something meanwhile.
        this.window.connect('notify::is-active', () => {
            if (!this.window.is_active)
                return;
            this.kept = readSettings();
            this.show();
        });
        this.window.connect('map', () => this.fit());
        // Something scheduled may begin or end while the window is open.
        const ticks = GLib.timeout_add_seconds(GLib.PRIORITY_LOW, 15, () => {
            if (this.kept.plan.entries.length > 0 && this.window.is_active)
                this.show();
            return GLib.SOURCE_CONTINUE;
        });
        this.window.connect('close-request', () => { GLib.source_remove(ticks); return false; });
        this.show();
    }

    /** In a low window the stage scrolls away with the rest, and otherwise only the shelf does. */
    fit() {
        const {isSmall, isLow} = this.window.current_breakpoint?.fit ?? {isSmall: false, isLow: false};
        const [from, to] = isLow ? [this.outside, this.inside] : [this.inside, this.outside];
        if (this.top.get_parent() !== to) {
            from.remove(this.top);
            to.insert_child_after(this.top, isLow ? null : this.searchBar);
        }
        this.isSmall = isSmall;
        this.show();
    }

    // ---- What everyone wears ----

    dressing() {
        this.actors = LINE_UP.map(who => new Actor(who, who === 0 ? 3 : 1));
        this.people = this.actors.map(({who, widget}) => {
            const made = new Gtk.Button({child: widget, css_classes: ['flat', 'clawd-person'], valign: END});
            made.connect('clicked', () => this.look({who}));
            return {who, made, widget};
        });

        // What they have on is written on the message box they stand on, and what one can do about it is at its end.
        this.wears = new Gtk.Label({ellipsize: Pango.EllipsizeMode.END, xalign: 0, hexpand: true, valign: CENTER});
        this.star = new Gtk.Button({css_classes: ['flat', 'circular'], valign: CENTER});
        this.star.connect('clicked', () => this.keep());
        const lucky = new Gtk.Button({child: new Adw.ButtonContent({icon_name: 'media-playlist-shuffle-symbolic', label: 'Surprise me', can_shrink: true}), css_classes: ['flat'], valign: CENTER, tooltip_text: 'Something at random for everyone'});
        lucky.connect('clicked', () => this.wear(surprise(), 'Everyone wears something at random'));
        const menu = new Gio.Menu();
        menu.append('Undress everyone', 'win.undress-everyone');
        this.bare = new Adw.SplitButton({label: 'Undress', menu_model: menu, css_classes: ['flat'], valign: CENTER, dropdown_tooltip: 'Undress everyone'});
        this.bare.connect('clicked', () => this.wear(withLook(this.worn, this.view.who, {}), `${titleOf(this.view.who)} is undressed`));
        const deeds = box({spacing: 2, halign: END}, this.star, lucky, this.bare);
        this.line = box({css_classes: ['clawd-box'], spacing: 6, margin_start: 14, margin_end: 14, margin_bottom: 14}, this.wears, deeds);

        this.theatre = new Theatre();
        const content = box({orientation: COLUMN, margin_top: 40}, box({halign: CENTER, valign: END, vexpand: true, spacing: 0}, ...this.people.map(({made}) => made)), this.line);
        this.house = new Gtk.Overlay({child: this.theatre, margin_start: 14, margin_end: 14, margin_top: 4});
        this.house.add_overlay(content);
        this.house.set_measure_overlay(content, true);
        this.theatre.ask = () => this.whereTheyStand();

        this.tabs = TABS.map(([id, label]) => {
            const head = paint(alone(0, HEADS[id], 1, HEADS[id].hat ? TALL_HEAD : BARE_HEAD), {valign: CENTER});
            const made = new Gtk.Button({child: box({spacing: 4}, head, new Gtk.Label({label})), css_classes: ['flat', 'clawd-tab']});
            made.connect('clicked', () => this.look({tab: id}));
            return {id, label, made};
        });
        this.tabRow = new Adw.WrapBox({align: .5, child_spacing: 2, line_spacing: 2, margin_top: 10, margin_start: 12, margin_end: 12});
        this.tabs.forEach(({made}) => this.tabRow.append(made));

        // Above the shelf it says what hangs there, and for whom it is.
        this.title = new Gtk.Label({css_classes: ['heading'], xalign: 0, valign: CENTER});
        this.hint = new Gtk.Label({css_classes: ['dim-label', 'caption'], valign: CENTER, wrap: true});
        this.parts = choice('Who gets it', PARTS, () => this.view.part, part => this.look({part}));
        this.above = new Adw.WrapBox({justify: Adw.JustifyMode.SPREAD, justify_last_line: true, child_spacing: 12, line_spacing: 6, margin_top: 10, margin_start: 18, margin_end: 18});
        [this.title, this.hint, this.parts].forEach(one => this.above.append(one));

        this.entry = new Gtk.SearchEntry({placeholder_text: 'Hats, clothes, teams…', hexpand: true});
        this.entry.connect('search-changed', () => { this.sought = this.entry.text.trim().toLowerCase(); this.show(); });
        // Enter goes to what was found, and the arrow keys on from there.
        this.entry.connect('activate', () => this.shelf.get_first_child()?.grab_focus());
        this.searchBar = new Gtk.SearchBar({child: new Adw.Clamp({maximum_size: 420, child: this.entry})});
        this.searchBar.connect_entry(this.entry);

        this.shelf = new Gtk.FlowBox({selection_mode: Gtk.SelectionMode.NONE, homogeneous: true, column_spacing: 10, row_spacing: 10, max_children_per_line: 8, margin_start: 16, margin_end: 16, margin_top: 10, margin_bottom: 18, valign: Gtk.Align.START});
        this.shelf.connect('child-activated', (_, child) => {
            const card = this.cards().find(({key}) => key === child.key);
            if (card)
                this.wear(card.wear(this.worn));
        });
        this.none = new Adw.StatusPage({css_classes: ['compact'], vexpand: true});
        this.top = box({orientation: COLUMN}, this.house, this.tabRow, this.above);
        this.inside = box({orientation: COLUMN}, this.none, this.own.widget, this.shelf);
        this.scroll = new Gtk.ScrolledWindow({vexpand: true, hscrollbar_policy: Gtk.PolicyType.NEVER, child: this.inside});
        this.outside = box({orientation: COLUMN}, this.searchBar, this.top, this.scroll);

        return this.outside;
    }

    /** The light is on whoever is being dressed, and they all stand on the edge of the message box. */
    whereTheyStand() {
        const {theatre, line, people, view} = this;
        const {made} = people.find(({who}) => who === view.who);
        const place = (widget, x) => widget.compute_point(theatre, new Graphene.Point({x, y: 0}))[1];
        return made.get_width() > 0 ? {floor: place(line, 0).y, x: place(made, made.get_width() / 2).x, wide: made.get_width() + 34} : null;
    }

    /** Changes only this, whatever else was changed elsewhere in the meantime. */
    change(what) {
        writeSettings({...readSettings(), ...what});
        this.kept = readSettings();
        this.show();
    }

    /** Everything is read once more, also the costumes of one's own. */
    reload() {
        this.kept = readSettings();
        this.show();
    }

    /** What they wear just now: what is scheduled, or else what was picked. */
    get worn() {
        const {plan, outfit} = this.kept;
        return outfitNow(plan, outfit, Date.now());
    }

    /**
     * With something said about it there is a way back as well. While something is scheduled, what they are dressed in by
     * hand stays on until that is over, and what was picked before is still there after it.
     */
    wear(everyone, said) {
        const before = {outfit: this.kept.outfit, schedule: this.kept.schedule};
        const wasOn = this.worn;
        const now = Date.now();
        const {span} = wearsAt(this.kept.plan, now);
        if (span)
            this.change({schedule: stepped(this.kept.schedule, {is: 'dressed', byHand: {id: span.entry.id, day: span.day, everyone}})});
        else
            this.change({outfit: everyone});
        this.quiet();
        const next = span && nextAt(this.kept.plan, now);
        const until = span ? (next ? `On until ${TIMES.until(next.at, now)}. Then it goes by the schedule` : 'On instead of what is scheduled') : null;
        if ((said || until) && (isDressed(wasOn) || until))
            this.say(until ? (said ? `${said}. ${until}` : until) : said, () => this.change(before));
    }

    quiet() {
        this.toast?.dismiss();
        this.toast = null;
    }

    say(title, undo) {
        this.quiet();
        this.toast = new Adw.Toast({title: GLib.markup_escape_text(title, -1), timeout: 8, ...(undo && {button_label: 'Undo'})});
        if (undo)
            this.toast.connect('button-clicked', undo);
        this.toasts.add_toast(this.toast);
    }

    keep() {
        const [now, {favourites}] = [this.worn, this.kept];
        const others = favourites.filter(one => idOfAll(one) !== idOfAll(now));
        const isNew = others.length === favourites.length;
        this.change({favourites: favouritesFrom(isNew ? [now, ...others] : others)});
        if (isNew)
            this.actors.forEach(one => one.smile());
    }

    cards() {
        const {kept: {favourites}, worn: outfit, view, sought} = this;
        if (!sought)
            return cardsOf(outfit, favourites, view);
        return SEARCHED.flatMap(tab => cardsOf(outfit, favourites, {...view, tab, isAll: true})).filter(card => sought.split(/\s+/).every(word => card.name.toLowerCase().includes(word)));
    }

    show() {
        const {kept: {favourites}, worn: now, view, sought, isSmall} = this;
        const {tab, who, part} = view;
        const wornBy = one => [...new Set(namesOf(lookOf(now, one)))].join(', ') || 'nothing on';
        this.actors.forEach(actor => actor.wear(lookOf(now, actor.who), actor.who === 0 ? (isSmall ? 3 : 4) : isSmall ? 1 : 2, true));
        this.people.forEach(({who: one, made}) => {
            made.tooltip_text = `${titleOf(one)}: ${wornBy(one)}`;
            name(made, `${titleOf(one)}, ${wornBy(one)}${one === who ? ', being dressed' : ''}`);
        });
        this.wears.set_markup(`<b>${titleOf(who)}</b>  <span alpha="75%">${GLib.markup_escape_text(wornBy(who), -1)}</span>`);
        this.line.orientation = isSmall ? COLUMN : ROW;
        this.wears.tooltip_text = `${titleOf(who)}: ${wornBy(who)}`;
        this.theatre.queue_draw();
        [this.parts, this.stands, this.sizes].forEach(one => { one.can_shrink = isSmall; });

        const isOn = isDressed(now);
        const isKept = favourites.some(one => idOfAll(one) === idOfAll(now));
        this.star.sensitive = isOn;
        this.star.icon_name = isKept ? 'starred-symbolic' : 'non-starred-symbolic';
        this.star.tooltip_text = isKept ? 'Remove from favourites' : 'Save this look';
        name(this.star, this.star.tooltip_text);
        this.bare.sensitive = isOn;
        this.bare.tooltip_text = `Undress ${titleOf(who)}`;

        const isOwn = sought === '' && tab === 'own';
        // Before its shelf, since the set that was open may be gone.
        this.own.widget.visible = isOwn;
        if (isOwn)
            this.own.show(isSmall);
        const cards = this.cards();
        const isForAll = sought !== '' || tab === 'favourites' || tab === 'crews';
        this.tabRow.visible = sought === '';
        this.tabs.forEach(({id, label, made}) => { turnOn(made, id === tab); name(made, id === tab ? `${label}, open` : label); });
        const hasTeams = (isForAll || (isOwn && cards.some(card => 'wornBy' in card))) && cards.length > 0 && (sought === '' || cards.some(({key}) => key.startsWith('crew-')));
        const label = isOwn && view.set ? view.set : TABS.find(([id]) => id === tab)[1];
        this.title.label = sought ? `${cards.length} found` : isForAll || hasTeams ? label : `${label} for ${who === 0 ? 'Clawd' : `mini ${who}`}`;
        this.above.visible = cards.length > 0;
        this.parts.visible = hasTeams;
        this.parts.active_name = part;
        this.hint.visible = !hasTeams;
        this.hint.label = tab === 'character' && !sought ? 'Takes their place, and wears nothing' : 'Pick someone on the stage to dress them';
        this.none.visible = cards.length === 0;
        this.inside.valign = cards.length === 0 && !isOwn ? Gtk.Align.FILL : Gtk.Align.START;
        this.none.vexpand = !isOwn;
        this.none.icon_name = sought ? 'system-search-symbolic' : isOwn ? null : 'non-starred-symbolic';
        this.none.title = sought ? 'Nothing by that name' : isOwn ? (view.set ? 'Nothing to wear in it' : 'Make your own') : 'No favourites yet';
        this.none.description = isOwn ? (view.set ? 'What is in this set is on the Moves page.' : 'A costume is a small file with a drawing in it. Claude can write one for you, and others share theirs.') : sought ? `Nothing here is called “${GLib.markup_escape_text(this.entry.text.trim(), -1)}”.` : 'Dress them up, then press the star on the message box.';

        // The same shelf as before only marks something else, and stays where it was scrolled to.
        const hangs = `${sought}/${tab}/${isOwn ? view.set : ''}/${isForAll && !sought ? '' : who}/${cards.map(({key}) => key).join()}`;
        if (hangs !== this.hangs) {
            this.hangs = hangs;
            this.shelf.remove_all();
            this.hung = new Map(cards.map(card => [card.key, this.card(card)]));
            this.scroll.vadjustment.value = 0;
        }
        cards.forEach(({key, name: called, isOn: isWorn, wornBy: by}) => {
            const {child, badge} = this.hung.get(key);
            const said = isWorn ? 'On' : by === 'him' ? 'On Clawd' : by === 'minis' ? 'On the minis' : '';
            turnOn(child, isWorn);
            badge.visible = said !== '';
            badge.label = said;
            name(child, said ? `${called}, ${said.toLowerCase()}` : called);
        });
        this.showSettings();
        Object.values(this.pages).forEach(page => page.show());
    }

    /** One thing on the shelf, with a badge for when it is worn. */
    card({key, name: label, picture, file, set}) {
        const badge = new Gtk.Label({css_classes: ['clawd-badge'], halign: END, valign: Gtk.Align.START, visible: false, can_target: false});
        const over = new Gtk.Overlay({child: box({orientation: COLUMN, spacing: 8}, paint(picture()), new Gtk.Label({label, wrap: true, justify: Gtk.Justification.CENTER, max_width_chars: 14, natural_wrap_mode: Gtk.NaturalWrapMode.WORD}))});
        over.add_overlay(badge);
        if (file) {
            const remove = button(null, () => this.own.remove(file, {set}), {icon_name: 'user-trash-symbolic', css_classes: ['flat', 'circular', 'clawd-remove', 'dim-label'], halign: Gtk.Align.START, valign: Gtk.Align.START, tooltip_text: `Remove ${label}`});
            name(remove, `Remove ${label}`);
            over.add_overlay(remove);
        }
        const child = new Gtk.FlowBoxChild({css_classes: ['clawd-card'], child: over});
        child.key = key;
        this.shelf.append(child);
        return {child, badge};
    }

    look(next) {
        Object.assign(this.view, next);
        this.show();
        // All of it, since a line that moves up may leave a bit of itself behind.
        this.outside.queue_draw();
    }

    // ---- How he behaves ----

    settings() {
        const page = new Adw.PreferencesPage();
        const group = (title, ...rows) => {
            const made = new Adw.PreferencesGroup({title});
            rows.forEach(row => made.add(row));
            page.add(made);
            return made;
        };
        this.switches = [];
        const row = (key, title, subtitle) => {
            const made = new Adw.SwitchRow({title, subtitle, active: this.kept[key]});
            made.connect('notify::active', () => made.active !== this.kept[key] && this.change({[key]: made.active}));
            this.switches.push([key, made]);
            return made;
        };

        // A piece of Chat, with him on it as large as he really is.
        this.preview = new Gtk.DrawingArea({height_request: 126, hexpand: true, margin_start: 14, margin_end: 14, accessible_role: Gtk.AccessibleRole.PRESENTATION, cursor: Gdk.Cursor.new_from_name('pointer', null)});
        this.preview.set_draw_func((_, cr, w, h) => this.drawPreview(cr, w, h));
        const press = new Gtk.GestureClick();
        press.connect('released', (_, n, x) => this.change({stand: STANDS[Math.max(0, Math.min(2, Math.floor(x / this.preview.get_width() * 3)))]}));
        this.preview.add_controller(press);
        const reply = box({css_classes: ['clawd-box'], spacing: 10, margin_start: 14, margin_end: 14, margin_bottom: 14, can_target: false, accessible_role: Gtk.AccessibleRole.PRESENTATION},
            new Gtk.Label({label: '+', css_classes: ['dim-label'], accessible_role: Gtk.AccessibleRole.PRESENTATION}), new Gtk.Label({label: 'Reply', css_classes: ['dim-label'], hexpand: true, xalign: 0, accessible_role: Gtk.AccessibleRole.PRESENTATION}), new Gtk.Image({icon_name: 'audio-input-microphone-symbolic', css_classes: ['dim-label']}));
        const chat = box({orientation: COLUMN, css_classes: ['clawd-chat'], margin_bottom: 12}, this.preview, reply);

        this.stands = choice('Where he stands', STANDS.map(id => [id, PLACES[id][0]]), () => this.kept.stand, stand => this.change({stand}));
        this.sizes = choice('His size', [[1, 'Small'], [2, 'Normal'], [3, 'Large']], () => this.kept.size, size => this.change({size: Number(size)}));
        this.place = new Adw.ActionRow({title: 'Place'});
        this.place.add_suffix(this.stands);
        const size = new Adw.ActionRow({title: 'Size'});
        size.add_suffix(this.sizes);
        const spot = new Gtk.ListBox({selection_mode: Gtk.SelectionMode.NONE, css_classes: ['boxed-list']});
        [this.place, size].forEach(one => spot.append(one));
        group('On the message box', box({orientation: COLUMN}, chat, spot)).description = 'You can also pick him up where he stands, and drop him on the left, in the centre or on the right.';

        const topics = row('topics', 'Dress for the subject', 'Cooks for a recipe, astronauts for black holes. Goes by the line Claude is on, or else by the chat’s title');
        const over = row('topicsOver', 'Even over what you picked', 'And over what is scheduled. That is back 90 seconds after the answer');
        topics.bind_property('active', over, 'sensitive', GObject.BindingFlags.SYNC_CREATE);
        group('His clothes', topics, over);
        group('The minis',
            row('minis', 'Minis help out', 'One for each search, file or app step, and all five for Research'),
            row('company', 'Minis keep him company', 'They stay beside him while he waits'));

        this.rests = [button('30 minutes', () => this.change({hiddenUntil: Date.now() + HOUR / 2})), button('An hour', () => this.change({hiddenUntil: Date.now() + HOUR}))];
        this.rest = button('Bring him back', () => this.change({hiddenUntil: 0}));
        this.resting = new Adw.ActionRow({title: 'Quiet time'});
        [...this.rests, this.rest].forEach(one => this.resting.add_suffix(one));
        name(this.rests[0], 'Hide him for 30 minutes');
        name(this.rests[1], 'Hide him for an hour');
        group('A break', this.resting);

        const thanks = new Adw.ActionRow({title: 'Drawn and animated by samyin999', subtitle: 'busy-clawd, the original. The 132 thinking moves are by Clintyroo, the moonwalk and the trip by sgvirtzman-ux', subtitle_lines: 0});
        const link = new Gtk.LinkButton({uri: 'https://github.com/samyin999/busy-clawd', icon_name: 'adw-external-link-symbolic', valign: CENTER, tooltip_text: 'Open busy-clawd on GitHub'});
        thanks.add_suffix(link);
        thanks.activatable_widget = link;
        group('Thanks', thanks);
        return page;
    }

    /** Him and whoever keeps him company, where they would stand on a message box as wide as this one. */
    drawPreview(cr, width, height) {
        const {kept: {stand, size: unit, company}, worn: outfit} = this;
        const plan = planFor({stand, width, unit, normal: 2, isAtDesk: false});
        const him = plan.left + (plan.base + 36) * unit;
        const trip = this.trip;
        // In hops from where he was, and his minis are there once he is.
        const x = trip ? trip.from + (him - trip.from) * trip.p : him;
        const up = trip ? Math.abs(Math.sin(trip.p * trip.hops * Math.PI)) * 6 * unit : 0;
        this.standsAt = x;
        const draw = ({parts, width: w, height: h}, middle, high) => {
            const [left, top] = [Math.round(middle - w / 2), Math.round(height - h - high)];
            for (const [px, py, pw, ph, hex] of parts)
                fill(cr, hex, left + px, top + py, pw, ph);
        };
        cr.setAntialias(1);
        // What Claude has just said, so that it is plain what this is a piece of.
        const {red, green, blue} = this.preview.get_color();
        cr.setSourceRGBA(red, green, blue, .09);
        [.52, .34].forEach((long, i) => cr.rectangle(4, 22 + i * 18, width * long, 7));
        cr.fill();
        draw(alone(0, lookOf(outfit, 0), unit, undefined, {isGlad: up > 0, gaze: trip ? Math.sign(him - trip.from) * 2 : 0}), x, up);
        // At their size on the stage they are twice as large as they are beside him.
        if (company && !trip) {
            const minis = [...plan.lefts, ...plan.rights.map(at => at - 38)];
            minis.forEach((at, i) => draw(alone(i + 1, lookOf(outfit, i + 1), unit / 2), plan.left + (plan.base + at + 19) * unit, 0));
        }
        cr.$dispose();
    }

    /** He goes to another place, as he does in Chat at the same time. */
    hop() {
        const {preview, kept} = this;
        const from = this.standsAt;
        this.hopping?.pause();
        this.trip = null;
        if (from === undefined || !preview.get_mapped() || !preview.get_settings().gtk_enable_animations)
            return;
        const plan = planFor({stand: kept.stand, width: preview.get_width(), unit: kept.size, normal: 2, isAtDesk: false});
        const far = Math.abs(plan.left + (plan.base + 36) * kept.size - from);
        const hops = Math.max(1, Math.min(4, Math.round(far / kept.size / 40)));
        this.trip = {from, hops, p: 0};
        this.hopping = new Adw.TimedAnimation({widget: preview, value_from: 0, value_to: 1, duration: hops * 190, easing: Adw.Easing.LINEAR, target: Adw.CallbackAnimationTarget.new(p => {
            if (this.trip)
                this.trip.p = p;
            preview.queue_draw();
        })});
        this.hopping.connect('done', () => { this.trip = null; preview.queue_draw(); });
        this.hopping.play();
    }

    showSettings() {
        const {kept} = this;
        this.switches.forEach(([key, made]) => { made.active = kept[key]; });
        this.sizes.active_name = String(kept.size);
        this.stands.active_name = kept.stand;
        this.place.subtitle = this.isSmall ? '' : PLACES[kept.stand][1];
        if (this.stood !== undefined && this.stood !== kept.stand)
            this.hop();
        this.stood = kept.stand;
        this.preview.queue_draw();
        const isAway = isHidden(kept);
        this.resting.title = isAway ? 'He is having a break' : 'Quiet time';
        this.resting.subtitle = isAway ? `Back at ${GLib.DateTime.new_from_unix_local(Math.round(kept.hiddenUntil / 1000)).format('%X').replace(/^(\d+:\d+):\d+/, '$1')}` : 'He hides, and comes back by himself. Also with a right-click on him';
        this.rest.visible = isAway;
        this.rests.forEach(one => { one.visible = !isAway; });
    }
}

const app = new Adw.Application({application_id: 'io.github.itsashiish.Clawd', flags: Gio.ApplicationFlags.DEFAULT_FLAGS});
app.connect('activate', () => {
    if (!app.active_window) {
        addStyle(STYLE);
        app.wardrobe = new Wardrobe(app);
    }
    app.active_window?.present() ?? app.wardrobe.window.present();
});
app.run([]);
