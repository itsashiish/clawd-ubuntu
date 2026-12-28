/** Clawd's wardrobe: a window of its own. What is picked here is saved at once, and the extension takes it from there. */
import Adw from 'gi://Adw?version=1';
import Gdk from 'gi://Gdk?version=4.0';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gtk from 'gi://Gtk?version=4.0';

import {alone, cardsOf, favouritesFrom, idOfAll, isDressed, lookOf, namesOf, NOBODY, PARTS, SEATS, surprise, TABS, titleOf, withLook} from './clawd.js';
import {HOUR, isHidden, readSettings, writeSettings} from './settings.js';

const CLAY = '#d97757';
const CSS = `
.clawd-flat { padding: 6px 10px; min-height: 0; font-weight: normal; }
.clawd-person { padding: 6px 2px; }
.clawd-mark { min-height: 2px; border-radius: 1px; background: transparent; }
.clawd-on > box > .clawd-mark { background: ${CLAY}; }
.clawd-tab label { opacity: .65; } .clawd-tab.clawd-on label { opacity: 1; font-weight: 600; }
.clawd-card { padding: 10px 6px 8px; border: 1px solid transparent; border-radius: 12px; }
.clawd-card:hover { background: alpha(currentColor, .07); }
.clawd-card label { opacity: .7; font-size: .85em; }
.clawd-card.clawd-on { border-color: ${CLAY}; } .clawd-card.clawd-on label { opacity: 1; }
.clawd-box { min-height: 34px; border: 1px solid alpha(currentColor, .25); border-radius: 14px; background: alpha(currentColor, .06); }
`;

const colors = new Map();
const colorOf = hex => {
    if (!colors.has(hex)) {
        const color = new Gdk.RGBA();
        color.parse(hex);
        colors.set(hex, [color.red, color.green, color.blue, color.alpha]);
    }
    return colors.get(hex);
};
const paint = (picture, props = {}) => {
    const area = new Gtk.DrawingArea({halign: Gtk.Align.CENTER, can_target: false, accessible_role: Gtk.AccessibleRole.PRESENTATION, ...props});
    repaint(area, picture);
    return area;
};
const repaint = (area, {parts, width, height}) => {
    area.content_width = width;
    area.content_height = height;
    area.set_draw_func((_, cr) => {
        cr.setAntialias(1);
        for (const [x, y, w, h, hex] of parts) {
            cr.setSourceRGBA(...colorOf(hex));
            cr.rectangle(x, y, w, h);
            cr.fill();
        }
        cr.$dispose();
    });
};
const box = (props, ...children) => {
    const made = new Gtk.Box(props);
    children.forEach(child => made.append(child));
    return made;
};
const COLUMN = Gtk.Orientation.VERTICAL;
const CENTER = Gtk.Align.CENTER;
const mark = (width = -1) => new Gtk.Box({css_classes: ['clawd-mark'], width_request: width, halign: width < 0 ? Gtk.Align.FILL : CENTER, margin_top: 6});
const button = (child, classes, onPress) => {
    const made = new Gtk.Button({child, css_classes: ['flat', ...classes]});
    made.connect('clicked', onPress);
    return made;
};
/** What a screen reader calls it. */
const name = (widget, label) => widget.update_property([Gtk.AccessibleProperty.LABEL], [label]);
const turnOn = (widget, isOn) => (isOn ? widget.add_css_class('clawd-on') : widget.remove_css_class('clawd-on'));
/** What hangs in the tabs that a search goes through. */
const SEARCHED = ['crews', 'hat', 'clothes', 'accessory'];

class Wardrobe {
    constructor(app) {
        this.kept = readSettings();
        this.view = {tab: 'crews', who: 0, part: 'everyone'};
        this.sought = '';
        // Until the window knows how wide it is, everyone is small, since nobody makes it smaller than they need.
        this.isSmall = true;

        this.stack = new Adw.ViewStack({vexpand: true});
        this.stack.add_titled_with_icon(this.dressing(), 'wardrobe', 'Wardrobe', 'avatar-default-symbolic');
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
        this.window = new Adw.ApplicationWindow({application: app, title: 'Clawd’s wardrobe', default_width: 640, default_height: 780, width_request: 360, height_request: 420, content: page});
        // In a narrow window, or with large text, everyone is smaller and the two pages are picked below.
        const narrow = new Adw.Breakpoint({condition: Adw.BreakpointCondition.parse('max-width: 600sp')});
        narrow.add_setter(below, 'reveal', true);
        narrow.add_setter(bar, 'title-widget', new Adw.WindowTitle({title: 'Clawd’s wardrobe'}));
        narrow.connect('apply', () => { this.isSmall = true; this.show(); });
        narrow.connect('unapply', () => { this.isSmall = false; this.show(); });
        this.window.add_breakpoint(narrow);
        // One can just start to type.
        this.searchBar.set_key_capture_widget(this.window);
        const find = new Gio.SimpleAction({name: 'find'});
        find.connect('activate', () => { this.stack.visible_child_name = 'wardrobe'; this.search.active = true; this.entry.grab_focus(); });
        this.window.add_action(find);
        app.set_accels_for_action('win.find', ['<Control>f']);
        // The Clawd app can have changed something meanwhile.
        this.window.connect('notify::is-active', () => {
            if (!this.window.is_active)
                return;
            this.kept = readSettings();
            this.show();
        });
        this.window.connect('map', () => {
            this.isSmall = this.window.current_breakpoint !== null;
            this.show();
        });
        this.show();
    }

    // ---- What everyone wears ----

    dressing() {
        this.people = SEATS.map(one => {
            const picture = paint(alone(one, {}, one === 0 ? 3 : 1));
            const made = button(box({orientation: COLUMN, valign: Gtk.Align.END}, picture, mark(one === 0 ? 72 : 36)), ['clawd-flat', 'clawd-person'], () => this.look({who: one}));
            made.valign = Gtk.Align.END;
            return {one, made, picture};
        });
        this.wears = new Gtk.Label({wrap: true, justify: Gtk.Justification.CENTER, margin_top: 8, margin_start: 24, margin_end: 24});

        const deed = work => button(new Gtk.Label({css_classes: ['dim-label'], wrap: true, justify: Gtk.Justification.CENTER}), ['clawd-flat'], work);
        this.star = deed(() => this.keep());
        this.bare = deed(() => this.wear(withLook(this.kept.outfit, this.view.who, {})));
        this.bareAll = deed(() => this.wear(NOBODY, 'Everyone is undressed'));
        this.bareAll.child.label = 'Undress everyone';
        this.surprise = deed(() => this.wear(surprise(), 'Everyone wears something at random'));
        this.surprise.child.label = 'Surprise me';
        const deeds = new Adw.WrapBox({align: .5, child_spacing: 4, line_spacing: 0, justify: Adw.JustifyMode.NONE, margin_start: 12, margin_end: 12});
        [this.star, this.bare, this.bareAll, this.surprise].forEach(one => deeds.append(one));

        const row = (items, work, classes, margin) => {
            const line = new Adw.WrapBox({align: .5, child_spacing: 0, line_spacing: 0, margin_top: margin, margin_start: 6, margin_end: 6});
            const made = items.map(([id, label]) => {
                const one = button(box({orientation: COLUMN}, new Gtk.Label({label, css_classes: classes}), mark()), ['clawd-flat', 'clawd-tab'], () => work(id));
                line.append(one);
                return {id, label, one};
            });
            return {line, made};
        };
        this.tabs = row(TABS, id => this.look({tab: id}), [], 10);
        this.parts = row(PARTS, id => this.look({part: id}), ['caption'], 2);

        this.entry = new Gtk.SearchEntry({placeholder_text: 'Hats, clothes, teams…', hexpand: true});
        this.entry.connect('search-changed', () => { this.sought = this.entry.text.trim().toLowerCase(); this.show(); });
        // Enter goes to what was found, and the arrow keys on from there.
        this.entry.connect('activate', () => this.shelf.get_first_child()?.grab_focus());
        this.searchBar = new Gtk.SearchBar({child: new Adw.Clamp({maximum_size: 420, child: this.entry})});
        this.searchBar.connect_entry(this.entry);

        this.shelf = new Gtk.FlowBox({selection_mode: Gtk.SelectionMode.NONE, homogeneous: true, column_spacing: 4, row_spacing: 4, max_children_per_line: 8, margin_start: 12, margin_end: 12, margin_top: 8, margin_bottom: 16, valign: Gtk.Align.START});
        this.shelf.connect('child-activated', (_, child) => {
            const card = this.cards().find(({key}) => key === child.key);
            if (card)
                this.wear(card.wear(this.kept.outfit));
        });
        this.none = new Gtk.Label({css_classes: ['dim-label'], margin_top: 24, margin_bottom: 24, margin_start: 24, margin_end: 24, wrap: true, justify: Gtk.Justification.CENTER});
        const top = box({orientation: COLUMN, margin_top: 12}, box({halign: CENTER, spacing: 2, valign: Gtk.Align.END}, ...this.people.map(({made}) => made)), this.wears, deeds, this.tabs.line, this.parts.line);
        // In a low window all of it scrolls, and otherwise only the shelf.
        this.scroll = new Gtk.ScrolledWindow({vexpand: true, hscrollbar_policy: Gtk.PolicyType.NEVER, child: box({orientation: COLUMN}, this.none, this.shelf)});

        return box({orientation: COLUMN}, this.searchBar, top, this.scroll);
    }

    /** Changes only this, whatever else was changed elsewhere in the meantime. */
    change(what) {
        this.kept = {...readSettings(), ...what};
        writeSettings(this.kept);
        this.show();
    }

    /** With something said about it there is a way back as well. */
    wear(everyone, said) {
        const before = this.kept.outfit;
        this.change({outfit: everyone});
        this.toast?.dismiss();
        this.toast = null;
        if (!said || !isDressed(before))
            return;
        this.toast = new Adw.Toast({title: said, button_label: 'Undo', timeout: 8});
        this.toast.connect('button-clicked', () => this.change({outfit: before}));
        this.toasts.add_toast(this.toast);
    }

    keep() {
        const {outfit: now, favourites} = this.kept;
        const others = favourites.filter(one => idOfAll(one) !== idOfAll(now));
        this.change({favourites: favouritesFrom(others.length < favourites.length ? others : [now, ...others])});
    }

    cards() {
        const {kept: {outfit, favourites}, view, sought} = this;
        if (!sought)
            return cardsOf(outfit, favourites, view);
        return SEARCHED.flatMap(tab => cardsOf(outfit, favourites, {...view, tab})).filter(card => sought.split(/\s+/).every(word => card.name.toLowerCase().includes(word)));
    }

    show() {
        const {kept: {outfit: now, favourites}, view: {tab, who, part}, sought} = this;
        const wornBy = one => namesOf(lookOf(now, one)).join(', ') || 'nothing on';
        this.people.forEach(({one, made, picture}) => {
            const look = lookOf(now, one);
            const key = JSON.stringify([look, this.isSmall]);
            if (picture.look !== key) {
                picture.look = key;
                repaint(picture, alone(one, look, one === 0 ? (this.isSmall ? 3 : 4) : this.isSmall ? 1 : 2));
            }
            made.tooltip_text = `${titleOf(one)}: ${wornBy(one)}`;
            name(made, `${titleOf(one)}, ${wornBy(one)}${one === who ? ', being dressed' : ''}`);
            turnOn(made, one === who);
        });
        this.wears.set_markup(`<b>${titleOf(who)}</b>  <span alpha="70%">${GLib.markup_escape_text(wornBy(who), -1)}</span>`);

        const isOn = isDressed(now);
        this.star.visible = this.bareAll.visible = isOn;
        this.star.child.label = favourites.some(one => idOfAll(one) === idOfAll(now)) ? '★ Remove from favourites' : '☆ Save this look';
        this.bare.visible = namesOf(lookOf(now, who)).length > 0;
        this.bare.child.label = `Undress ${who === 0 ? 'Clawd' : `mini ${who}`}`;

        const cards = this.cards();
        const isForAll = sought !== '' || tab === 'favourites' || tab === 'crews';
        this.tabs.line.visible = sought === '';
        this.tabs.made.forEach(({id, label, one}) => { turnOn(one, id === tab); name(one, id === tab ? `${label}, open` : label); });
        this.parts.line.visible = isForAll && cards.length > 0 && (sought === '' || cards.some(({key}) => key.startsWith('crew-')));
        this.parts.made.forEach(({id, label, one}) => { turnOn(one, id === part); name(one, id === part ? `${label}, chosen` : label); });
        this.none.visible = cards.length === 0;
        this.none.label = sought ? `Nothing here is called “${this.entry.text.trim()}”.` : 'None yet. Dress them up and press ☆ Save this look.';

        // The same shelf as before only marks something else, and stays where it was scrolled to.
        const hangs = `${sought}/${tab}/${isForAll && !sought ? '' : who}/${cards.map(({key}) => key).join()}`;
        if (hangs !== this.hangs) {
            this.hangs = hangs;
            this.shelf.remove_all();
            this.hung = new Map(cards.map(({key, name: label, picture}) => {
                const child = new Gtk.FlowBoxChild({css_classes: ['clawd-card'], child: box({orientation: COLUMN, spacing: 6}, paint(picture()), new Gtk.Label({label, wrap: true, justify: Gtk.Justification.CENTER, max_width_chars: 14, natural_wrap_mode: Gtk.NaturalWrapMode.WORD}))});
                child.key = key;
                this.shelf.append(child);
                return [key, child];
            }));
            this.scroll.vadjustment.value = 0;
        }
        cards.forEach(({key, name: label, isOn: isWorn}) => {
            turnOn(this.hung.get(key), isWorn);
            name(this.hung.get(key), isWorn ? `${label}, on` : label);
        });
        this.showSettings();
    }

    look(next) {
        Object.assign(this.view, next);
        this.show();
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

        // His size, on a piece of the message box as large as the real one.
        this.preview = paint(alone(0, {}, 2), {halign: Gtk.Align.END, valign: Gtk.Align.END});
        const stands = box({orientation: COLUMN, margin_bottom: 12, height_request: 172, accessible_role: Gtk.AccessibleRole.PRESENTATION}, new Gtk.Box({vexpand: true}), this.preview, new Gtk.Box({css_classes: ['clawd-box']}));
        this.sizes = new Adw.ToggleGroup({halign: CENTER, homogeneous: true, css_classes: ['round']});
        ['Small', 'Normal', 'Large'].forEach((label, i) => this.sizes.add(new Adw.Toggle({name: String(i + 1), label})));
        this.sizes.active_name = String(this.kept.size);
        this.sizes.connect('notify::active-name', () => Number(this.sizes.active_name) !== this.kept.size && this.change({size: Number(this.sizes.active_name)}));
        name(this.sizes, 'His size');
        group('His size', box({orientation: COLUMN}, stands, this.sizes));

        const topics = row('topics', 'Dress for the subject', 'Cooks for a recipe, astronauts for black holes. Goes by the line Claude is on, or else by the chat’s title');
        const over = row('topicsOver', 'Even over what you picked', 'Your own outfit comes back 90 seconds after the answer');
        topics.bind_property('active', over, 'sensitive', GObject.BindingFlags.SYNC_CREATE);
        group('His clothes', topics, over);
        group('The minis',
            row('minis', 'Minis help out', 'One for each search, file or app step, and all five for Research'),
            row('company', 'Minis keep him company', 'They stay beside him while he waits'));

        this.rest = new Gtk.Button({valign: CENTER});
        this.rest.connect('clicked', () => this.change({hiddenUntil: isHidden(this.kept) ? 0 : Date.now() + HOUR}));
        this.resting = new Adw.ActionRow({title: 'Hide him for an hour'});
        this.resting.add_suffix(this.rest);
        group('A break', this.resting);

        const thanks = new Adw.ActionRow({title: 'Drawn and animated by samyin999', subtitle: 'busy-clawd, the original'});
        const link = new Gtk.LinkButton({uri: 'https://github.com/samyin999/busy-clawd', icon_name: 'adw-external-link-symbolic', valign: CENTER, tooltip_text: 'Open busy-clawd on GitHub'});
        thanks.add_suffix(link);
        thanks.activatable_widget = link;
        group('Thanks', thanks);
        return page;
    }

    showSettings() {
        const {kept} = this;
        this.switches.forEach(([key, made]) => { made.active = kept[key]; });
        this.sizes.active_name = String(kept.size);
        repaint(this.preview, alone(0, lookOf(kept.outfit, 0), kept.size));
        // The right side of him is in the same place at every size, as on the real one.
        this.preview.margin_end = Math.max(0, 60 - 6 * kept.size);
        const isAway = isHidden(kept);
        this.resting.title = isAway ? 'He is having a break' : 'Hide him for an hour';
        this.resting.subtitle = isAway ? `Back at ${GLib.DateTime.new_from_unix_local(Math.round(kept.hiddenUntil / 1000)).format('%X').replace(/^(\d+:\d+):\d+/, '$1')}` : 'He comes back by himself';
        this.rest.label = isAway ? 'Bring him back' : 'Hide';
    }
}

const app = new Adw.Application({application_id: 'io.github.itsashiish.Clawd', flags: Gio.ApplicationFlags.DEFAULT_FLAGS});
app.connect('activate', () => {
    if (!app.active_window) {
        const css = new Gtk.CssProvider();
        css.load_from_string(CSS);
        Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(), css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
        app.wardrobe = new Wardrobe(app);
    }
    app.active_window?.present() ?? app.wardrobe.window.present();
});
app.run([]);
