/**
 * The little theatre in Clawd's windows: a curtain, a light, and the message box he and his minis stand on. The wardrobe, its
 * settings and the Clawd app all show him on it.
 */
import Adw from 'gi://Adw?version=1';
import Gdk from 'gi://Gdk?version=4.0';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Graphene from 'gi://Graphene';
import Gtk from 'gi://Gtk?version=4.0';

import {alone} from './clawd.js';

/** Clawd's own clay, a shade darker where white text goes on it. */
export const CSS = `
:root { --accent-bg-color: #bb5a36; --accent-fg-color: #ffffff; --accent-color: #a94c2a; --clawd-box: #ffffff; --clawd-line: rgb(0 0 0 / 14%); }
@media (prefers-color-scheme: dark) { :root { --accent-color: #ee9a7b; --clawd-box: #333331; --clawd-line: rgb(255 255 255 / 16%); } }
.clawd-stage { border-radius: 16px; }
.clawd-box { min-height: 34px; padding: 6px 8px 6px 16px; border-radius: 20px; background: var(--clawd-box); color: var(--window-fg-color); box-shadow: inset 0 0 0 1px var(--clawd-line); }
.clawd-person { padding: 0; background: none; box-shadow: none; border-radius: 10px; }
.clawd-person:hover { background: rgb(255 255 255 / 14%); }
`;
export const addStyle = css => {
    const provider = new Gtk.CssProvider();
    // Whether it is light or dark is asked of the window, since GNOME's own setting only speaks for apps that follow it.
    const load = () => {
        provider.prefers_color_scheme = Adw.StyleManager.get_default().dark ? Gtk.InterfaceColorScheme.DARK : Gtk.InterfaceColorScheme.LIGHT;
        provider.load_from_string(css);
    };
    load();
    Adw.StyleManager.get_default().connect('notify::dark', load);
    Gtk.StyleContext.add_provider_for_display(Gdk.Display.get_default(), provider, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
};

const colors = new Map();
const colorOf = hex => {
    if (!colors.has(hex)) {
        const color = new Gdk.RGBA();
        color.parse(hex);
        colors.set(hex, [color.red, color.green, color.blue, color.alpha]);
    }
    return colors.get(hex);
};
export const fill = (cr, hex, x, y, w, h) => {
    cr.setSourceRGBA(...colorOf(hex));
    cr.rectangle(x, y, w, h);
    cr.fill();
};

/** One of his pictures, on its own. */
export const paint = (picture, props = {}) => {
    const area = new Gtk.DrawingArea({halign: Gtk.Align.CENTER, can_target: false, accessible_role: Gtk.AccessibleRole.PRESENTATION, ...props});
    repaint(area, picture);
    return area;
};
export const repaint = (area, {parts, width, height}, down = 0) => {
    area.content_width = width;
    area.content_height = height;
    area.set_draw_func((_, cr) => {
        cr.setAntialias(1);
        for (const [x, y, w, h, hex] of parts)
            fill(cr, hex, x, y + down, w, h);
        cr.$dispose();
    });
};

// ---- Someone on the stage ----

/** In milliseconds: down behind the message box, up again with something else on, how much later the next one goes, and how long they smile. */
const DOWN = 90;
const UP = 230;
const NEXT = 28;
const SMILE = 900;
/** Up a little too far and back, as when he pops up in the app. */
const popUp = p => 1 + 2.4 * (p - 1) ** 3 + 1.4 * (p - 1) ** 2;

/** One of the six, in the size they are shown at. Changes behind the message box, and is glad about it. */
export class Actor {
    constructor(who, size) {
        Object.assign(this, {who, size, look: {}, gaze: 0, isGlad: false, down: 0});
        this.widget = paint(alone(who, {}, size), {valign: Gtk.Align.END});
    }

    draw() {
        repaint(this.widget, alone(this.who, this.look, this.size, undefined, {isGlad: this.isGlad, gaze: this.gaze}), Math.round(this.down));
    }

    wear(look, size, isSeen) {
        const isSame = JSON.stringify(look) === JSON.stringify(this.next ?? this.look);
        if (isSame && size === this.size)
            return;
        const isLively = isSeen && !isSame && this.widget.get_mapped() && this.widget.get_settings().gtk_enable_animations;
        this.size = size;
        if (!isLively) {
            if (!isSame) {
                this.look = look;
                this.next = undefined;
                this.motion?.skip();
            }
            this.draw();
            return;
        }
        this.next = look;
        const [from, late] = [this.down, this.who * NEXT];
        this.motion?.pause();
        this.motion = new Adw.TimedAnimation({
            widget: this.widget, value_from: 0, value_to: late + DOWN + UP, duration: late + DOWN + UP, easing: Adw.Easing.LINEAR,
            target: Adw.CallbackAnimationTarget.new(t => this.step(t - late, from)),
        });
        this.motion.play();
    }

    step(t, from) {
        const {widget: {content_height: high}} = this;
        if (t < 0)
            return;
        if (t >= DOWN && this.next) {
            this.look = this.next;
            this.next = undefined;
            this.smile();
        }
        this.down = t < DOWN ? from + (high - from) * (t / DOWN) ** 2 : high * (1 - popUp(Math.min(1, (t - DOWN) / UP)));
        this.draw();
    }

    smile(ms = SMILE) {
        this.isGlad = true;
        if (this.gladId)
            GLib.source_remove(this.gladId);
        this.gladId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => {
            this.gladId = 0;
            this.isGlad = false;
            this.draw();
            return GLib.SOURCE_REMOVE;
        });
        this.draw();
    }

    /** Looks at this place in the window, in as few steps as his pixels allow. */
    lookAt(x) {
        const [isIn, {x: middle}] = this.widget.compute_point(this.widget.get_root(), new Graphene.Point({x: this.widget.get_width() / 2, y: 0}));
        const by = isIn ? Math.max(-2, Math.min(2, Math.round((x - middle) / 90))) : 0;
        if (by === this.gaze || !this.widget.get_settings().gtk_enable_animations)
            return;
        this.gaze = by;
        this.draw();
    }
}

// ---- The theatre ----

/** Everything on it is made of squares this large, as he is. */
const DOT = 4;
const SCENE = {
    light: {back: '#d5e0d8', wall: '#c7d5cb', light: '#ffffff', glow: .55, folds: ['#a3262f', '#c8323c', '#d8474f', '#c8323c'], hem: '#8c1d27'},
    dark: {back: '#28312d', wall: '#212925', light: '#fff3d6', glow: .13, folds: ['#6f1c24', '#8f2831', '#a4343c', '#8f2831'], hem: '#5a141c'},
};
const GOLD = '#f2bd4b';

/**
 * What is behind them. `open` is how far the curtain is open, from 0 to 1, and `spot` where the light is, from the left and
 * how wide. `ask` answers where they stand and who the light should be on, as {floor, x, wide}, or null. It is asked as the
 * stage is drawn, when everyone has their place.
 */
export const Theatre = GObject.registerClass(
class ClawdTheatre extends Gtk.DrawingArea {
    _init(props = {}) {
        super._init({css_classes: ['clawd-stage'], overflow: Gtk.Overflow.HIDDEN, accessible_role: Gtk.AccessibleRole.PRESENTATION, ...props});
        Object.assign(this, {spot: null, open: 1, drapes: 9, ask: () => null});
        this.set_draw_func((_, cr, w, h) => this.draw(cr, w, h));
        Adw.StyleManager.get_default().connect('notify::dark', () => this.queue_draw());
    }

    /** The light goes to someone else, or along with them when the window changes. */
    light({x, wide}) {
        const [from, isLaidOut] = [this.spot, this.laidOut !== this.get_width()];
        this.laidOut = this.get_width();
        this.goal = {x, wide};
        this.motion?.pause();
        if (!from || isLaidOut) {
            this.spot = this.goal;
            this.queue_draw();
            return;
        }
        this.motion = new Adw.TimedAnimation({
            widget: this, value_from: 0, value_to: 1, duration: 240, easing: Adw.Easing.EASE_OUT_CUBIC,
            target: Adw.CallbackAnimationTarget.new(p => {
                this.spot = {x: from.x + (x - from.x) * p, wide: from.wide + (wide - from.wide) * p};
                this.queue_draw();
            }),
        });
        this.motion.play();
    }

    /** Draws the curtain to, or away. */
    drape(open, isAtOnce = false) {
        this.curtain?.pause();
        this.curtain = new Adw.TimedAnimation({
            widget: this, value_from: this.open, value_to: open, duration: 620, easing: Adw.Easing.EASE_IN_OUT_CUBIC,
            target: Adw.CallbackAnimationTarget.new(p => { this.open = p; this.queue_draw(); }),
        });
        this.curtain.play();
        if (isAtOnce)
            this.curtain.skip();
    }

    draw(cr, width, height) {
        const scene = SCENE[Adw.StyleManager.get_default().dark ? 'dark' : 'light'];
        const [wide, high] = [Math.ceil(width / DOT), Math.ceil(height / DOT)];
        const dot = (hex, x, y, w, h) => fill(cr, hex, x * DOT, y * DOT, w * DOT, h * DOT);
        cr.setAntialias(1);
        dot(scene.back, 0, 0, wide, high);
        // Panels in the wall, so that it isn't only a color.
        for (let x = 0; x < wide; x += 12)
            dot(scene.wall, x, 0, 1, high);
        const at = this.ask();
        const floor = at ? Math.round(at.floor / DOT) : high;
        if (at && (!this.goal || Math.abs(at.x - this.goal.x) > 1 || Math.abs(at.wide - this.goal.wide) > 1))
            GLib.idle_add(GLib.PRIORITY_HIGH_IDLE, () => { this.light(at); return GLib.SOURCE_REMOVE; });
        dot(scene.wall, 0, floor - 1, wide, high);

        if (this.spot) {
            const [r, g, b] = colorOf(scene.light);
            cr.setSourceRGBA(r, g, b, scene.glow);
            const [middle, half] = [this.spot.x / DOT, this.spot.wide / DOT / 2];
            for (let y = 0; y < floor; y++) {
                const by = Math.round(half * (.3 + .7 * y / floor));
                cr.rectangle(Math.round(middle - by) * DOT, y * DOT, by * 2 * DOT, DOT);
            }
            cr.fill();
        }

        // Two halves, each held back by a gold cord while they are open, and in the middle when they are drawn.
        const drapes = Math.max(4, Math.min(this.drapes, Math.floor(wide / 16)));
        const cord = Math.round(high * .56);
        for (let y = 0; y < high; y++) {
            const held = y <= cord ? 1 - .5 * (y / cord) ** 2 : .5 + .28 * Math.min(1, (y - cord) / (high - cord) * 1.6);
            const by = Math.round(drapes * held * this.open + (wide / 2 + 1) * (1 - this.open));
            // The folds are gathered as well.
            for (let x = 0; x < by; x++) {
                const fold = scene.folds[Math.floor(x / Math.max(.4, by / drapes) * (this.open > .5 ? 1 : by / drapes)) % 4];
                dot(fold, x, y, 1, 1);
                dot(fold, wide - 1 - x, y, 1, 1);
            }
        }
        if (this.open > .5) {
            const by = Math.round(drapes * .5 * this.open + (wide / 2 + 1) * (1 - this.open)) + 1;
            dot(GOLD, 0, cord, by, 2);
            dot(GOLD, wide - by, cord, by, 2);
        }
        // Over it all hangs a short one.
        const scallop = 10;
        for (let x = 0; x < wide; x++) {
            const u = (x % scallop) / (scallop - 1) * 2 - 1;
            const low = 4 + Math.round(2.4 * Math.sqrt(1 - u * u));
            dot(scene.folds[Math.floor(x / 2) % 4], x, 0, 1, low);
            dot(GOLD, x, low, 1, 1);
        }
        dot(scene.hem, 0, 0, wide, 1);
        cr.$dispose();
    }
});
