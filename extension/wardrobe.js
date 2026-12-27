/** Clawd's wardrobe: a window of its own. What is picked here is saved at once, and the extension takes it from there. */
import Adw from 'gi://Adw?version=1';
import Gdk from 'gi://Gdk?version=4.0';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gtk from 'gi://Gtk?version=4.0';

import {alone, cardsOf, favouritesFrom, idOfAll, isDressed, lookOf, namesOf, NOBODY, PARTS, SEATS, TABS, titleOf, withLook} from './clawd.js';
import {readSettings, writeSettings} from './settings.js';

const CLAY = '#d97757';
const CSS = `
.clawd-flat { padding: 6px 10px; min-height: 0; font-weight: normal; }
.clawd-person { padding: 6px 2px; }
.clawd-mark { min-height: 2px; border-radius: 1px; background: transparent; }
.clawd-on > box > .clawd-mark { background: ${CLAY}; }
.clawd-tab label { opacity: .65; } .clawd-tab.clawd-on label { opacity: 1; font-weight: 600; }
.clawd-card { padding: 10px 6px 8px; border: 1px solid transparent; border-radius: 12px; font-weight: normal; }
.clawd-card label { opacity: .7; font-size: .85em; }
.clawd-card.clawd-on { border-color: ${CLAY}; } .clawd-card.clawd-on label { opacity: 1; }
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
const paint = ({parts, width, height}) => {
    const area = new Gtk.DrawingArea({content_width: width, content_height: height, halign: Gtk.Align.CENTER, can_target: false});
    area.set_draw_func((_, cr) => {
        cr.setAntialias(1);
        for (const [x, y, w, h, hex] of parts) {
            cr.setSourceRGBA(...colorOf(hex));
            cr.rectangle(x, y, w, h);
            cr.fill();
        }
        cr.$dispose();
    });
    return area;
};
const box = (props, ...children) => {
    const made = new Gtk.Box(props);
    children.forEach(child => made.append(child));
    return made;
};
const COLUMN = Gtk.Orientation.VERTICAL;
const CENTER = Gtk.Align.CENTER;
const mark = (width = -1) => new Gtk.Box({css_classes: ['clawd-mark'], width_request: width, halign: width < 0 ? Gtk.Align.FILL : CENTER, margin_top: 6});
const button = (child, classes, onPress, tooltip = null) => {
    const made = new Gtk.Button({child, css_classes: ['flat', ...classes], tooltip_text: tooltip});
    made.connect('clicked', onPress);
    return made;
};
const fill = (parent, children) => {
    while (parent.get_first_child())
        parent.remove(parent.get_first_child());
    children.forEach(child => parent.append(child));
};
const turnOn = (widget, isOn) => (isOn ? widget.add_css_class('clawd-on') : widget.remove_css_class('clawd-on'));

class Wardrobe {
    constructor(app) {
        this.kept = readSettings();
        this.view = {tab: 'crews', who: 0, part: 'everyone'};
        this.people = box({halign: CENTER, spacing: 2, valign: Gtk.Align.END});
        this.wears = new Gtk.Label({wrap: true, justify: Gtk.Justification.CENTER, margin_top: 8, margin_start: 24, margin_end: 24});
        this.deeds = box({halign: CENTER, spacing: 4, height_request: 32});
        this.tabs = box({halign: CENTER, margin_top: 14});
        this.parts = box({halign: CENTER, margin_top: 6});
        this.shelf = new Gtk.FlowBox({selection_mode: Gtk.SelectionMode.NONE, homogeneous: true, column_spacing: 4, row_spacing: 4, max_children_per_line: 8, margin_start: 12, margin_end: 12, margin_top: 8, margin_bottom: 16, valign: Gtk.Align.START});
        this.none = new Gtk.Label({label: 'None yet. Dress them up and press ☆ Save this look.', css_classes: ['dim-label'], margin_top: 24, margin_bottom: 24, wrap: true});
        const top = box({orientation: COLUMN, margin_top: 12}, this.people, this.wears, this.deeds, this.tabs, this.parts);
        this.scroll = new Gtk.ScrolledWindow({vexpand: true, hscrollbar_policy: Gtk.PolicyType.NEVER, child: box({orientation: COLUMN}, this.none, this.shelf)});

        const bar = new Adw.HeaderBar();
        bar.pack_end(new Gtk.MenuButton({icon_name: 'emblem-system-symbolic', tooltip_text: 'How he behaves', popover: this.switches()}));
        const page = new Adw.ToolbarView({content: box({orientation: COLUMN}, top, this.scroll)});
        page.add_top_bar(bar);
        this.window = new Adw.ApplicationWindow({application: app, title: 'Clawd’s wardrobe', default_width: 640, default_height: 780, width_request: 380, content: page});
        this.show();
    }

    save() {
        writeSettings(this.kept);
        this.show();
    }
    wear(everyone) {
        this.kept.outfit = everyone;
        this.save();
    }

    switches() {
        const list = new Gtk.ListBox({selection_mode: Gtk.SelectionMode.NONE, css_classes: ['boxed-list'], width_request: 340});
        const row = (key, title, subtitle) => {
            const made = new Adw.SwitchRow({title, subtitle, active: this.kept[key]});
            made.connect('notify::active', () => { this.kept[key] = made.active; this.save(); });
            list.append(made);
            return made;
        };
        const topics = row('topics', 'Dress for the subject', 'Cooks for a recipe, astronauts for black holes');
        const over = row('topicsOver', 'Even over what you picked', 'Your own outfit comes back 90 seconds after the answer');
        topics.bind_property('active', over, 'sensitive', GObject.BindingFlags.SYNC_CREATE);
        row('minis', 'Minis help out', 'One for each search, file or app step, and all five for Research');
        row('company', 'Minis keep him company', 'They stay beside him while he waits');
        const sizes = ['Small', 'Normal', 'Large'];
        const size = new Adw.ComboRow({title: 'Size', model: Gtk.StringList.new(sizes), selected: this.kept.size - 1});
        size.connect('notify::selected', () => { this.kept.size = size.selected + 1; this.save(); });
        list.append(size);
        return new Gtk.Popover({child: list});
    }

    show() {
        const {kept: {outfit: now, favourites}, view} = this;
        const {tab, who, part} = view;
        fill(this.people, SEATS.map(one => {
            const look = lookOf(now, one);
            const made = button(box({orientation: COLUMN, valign: Gtk.Align.END}, paint(alone(one, look, one === 0 ? 4 : 2)), mark(one === 0 ? 72 : 36)),
                ['clawd-flat', 'clawd-person'], () => this.look({who: one}), `${titleOf(one)}: ${namesOf(look).join(', ') || 'nothing on'}`);
            made.valign = Gtk.Align.END;
            turnOn(made, one === who);
            return made;
        }));
        const look = lookOf(now, who);
        const names = namesOf(look).join(', ') || 'nothing on';
        this.wears.set_markup(`<b>${titleOf(who)}</b>  <span alpha="70%">${GLib.markup_escape_text(names, -1)}</span>`);

        const isSaved = favourites.some(one => idOfAll(one) === idOfAll(now));
        const deed = (label, work) => button(new Gtk.Label({label, css_classes: ['dim-label']}), ['clawd-flat'], work);
        fill(this.deeds, !isDressed(now) ? [] : [
            deed(isSaved ? '★ Remove from favourites' : '☆ Save this look', () => {
                const others = favourites.filter(one => idOfAll(one) !== idOfAll(now));
                this.kept.favourites = favouritesFrom(isSaved ? others : [now, ...others]);
                this.save();
            }),
            ...(namesOf(look).length === 0 ? [] : [deed(`Undress ${who === 0 ? 'Clawd' : `mini ${who}`}`, () => this.wear(withLook(this.kept.outfit, who, {})))]),
            deed('Undress everyone', () => this.wear(NOBODY)),
        ]);

        fill(this.tabs, TABS.map(([id, label]) => {
            const made = button(box({orientation: COLUMN}, new Gtk.Label({label}), mark()), ['clawd-flat', 'clawd-tab'], () => this.look({tab: id}));
            turnOn(made, id === tab);
            return made;
        }));
        const cards = cardsOf(now, favourites, view);
        const isForAll = tab === 'favourites' || tab === 'crews';
        this.parts.visible = isForAll && cards.length > 0;
        fill(this.parts, PARTS.map(([id, label]) => {
            const made = button(new Gtk.Label({label, css_classes: ['caption']}), ['clawd-flat', 'clawd-tab'], () => this.look({part: id}));
            turnOn(made, id === part);
            return made;
        }));
        this.none.visible = cards.length === 0;

        // The same shelf as before only marks something else, and stays where it was scrolled to.
        const hangs = `${tab}/${isForAll ? '' : who}/${cards.map(({key}) => key).join()}`;
        if (hangs !== this.hangs) {
            this.hangs = hangs;
            this.cards = new Map();
            fill(this.shelf, cards.map(({key, name, picture}) => {
                const made = button(box({orientation: COLUMN, spacing: 6}, paint(picture()), new Gtk.Label({label: name, wrap: true, justify: Gtk.Justification.CENTER, max_width_chars: 14, natural_wrap_mode: Gtk.NaturalWrapMode.WORD})),
                    ['clawd-card'], () => this.wear(cardsOf(this.kept.outfit, this.kept.favourites, this.view).find(card => card.key === key).wear(this.kept.outfit)));
                this.cards.set(key, made);
                return made;
            }));
            for (let child = this.shelf.get_first_child(); child; child = child.get_next_sibling())
                child.focusable = false;
            this.scroll.vadjustment.value = 0;
        }
        cards.forEach(({key, isOn}) => turnOn(this.cards.get(key), isOn));
    }

    look(next) {
        Object.assign(this.view, next);
        this.show();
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
