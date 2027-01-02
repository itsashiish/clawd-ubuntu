/**
 * Clawd on the message box of the Claude desktop app's Chat.
 *
 * He is drawn as part of Claude's own window, so he moves, hides and is covered with it. watch.py says where the message
 * box is and what kind of thing Claude is doing; clawd.js decides what he makes of that and draws him; wardrobe.js is the
 * window his clothes are picked in. Nothing here uses the network.
 */
import Clutter from 'gi://Clutter';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Meta from 'gi://Meta';
import St from 'gi://St';

import {PACKAGE_VERSION} from 'resource:///org/gnome/shell/misc/config.js';
import * as BoxPointer from 'resource:///org/gnome/shell/ui/boxpointer.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import {Brain, Clawd, FRAME_MS, freshNow, HEIGHT, nextArrival, outfitNow, planFor, STANDS, stroking, WIDTH} from './clawd.js';
import {ANIMATIONS_DIR, COSTUMES_DIR, HOUR, inFolder, isFirstHello, isHidden, MOST_SETS, readArrival, readSettings, SETTINGS_DIR, writeArrival, writeSettings} from './settings.js';

/** Milliseconds he takes to step aside for his computer, which only a large one has to. */
const ASIDE = 420;
/** Milliseconds that nothing has to be in his way before he goes back, and at the left end, where something often is. */
const BACK = {left: 5000, centre: 1500, right: 1500};
/** From one place on the message box to another he hops: how far in one hop, in his own pixels, how many at most, and frames for each. */
const HOPS = {far: 42, most: 7, lasts: 8};
/** With so many minis, or in a box as narrow as that, somebody can get to the middle of it, wherever he stands. */
const REACH = {minis: 3, narrow: 620};
/** Looks at Claude's window, in milliseconds apart. */
const PACE = {busy: 350, busyBehind: 600, watched: 500, behind: 1500, away: 5000};
/** Between two looks the message box itself is followed this closely while he is in the window that is used, since it grows as one types. */
const FOLLOWS = 70;
/** After this long out of the picture he turns up anew, and never twice within this. */
const LONG_AWAY = 60_000;
const ARRIVES_AGAIN = 6000;
/** After this long without trouble, what went wrong before is forgotten. */
const GOOD = 600_000;
/** Thinks things over every so many frames. */
const THINKS = 5;
/**
 * Picked up with the pointer: how high he is lifted at least, how far up he goes along with it and how much further at most, in
 * his own pixels, how much of that he makes up for with each frame, how much faster he falls with each, and how much of his
 * speed he keeps when he is let go on the way.
 */
const HELD = {least: 3, along: 26, more: 18, rises: .4, falls: 1.15, keeps: .84};
/** Room for minis at the bar, which is where he goes with two of them once there are no messages left. */
const AT_THE_BAR = 2;
const WARDROBE = 'io.github.itsashiish.Clawd';

const now = () => GLib.get_monotonic_time() / 1000;

/** What he is painted on. Only his painted pixels can be clicked: everything else goes to the window under him. */
const Stage = GObject.registerClass(
class ClawdStage extends St.DrawingArea {
    _init() {
        super._init({reactive: true, opacity: 0, name: 'clawd-chat'});
        this.parts = [];
        this.unit = 2;
        /** What is under him on the page, each as [from, to] in this picture. */
        this.under = [];
        this._colors = new Map();
    }

    paintParts(parts) {
        this.parts = parts;
        this.queue_repaint();
        // The desktop remembers what is under the pointer, and would take him for the window once he has moved up to it.
        let [left, top, right, bottom] = [Infinity, Infinity, -Infinity, -Infinity];
        for (const [x, y, w, h] of parts) {
            left = Math.min(left, x);
            top = Math.min(top, y);
            right = Math.max(right, x + w);
            bottom = Math.max(bottom, y + h);
        }
        if (left === this._left && top === this._top && right === this._right && bottom === this._bottom)
            return;
        Object.assign(this, {_left: left, _top: top, _right: right, _bottom: bottom});
        this.queue_relayout();
    }

    _color(hex) {
        let color = this._colors.get(hex);
        if (!color) {
            const n = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
            color = [...n, hex.length > 7 ? parseInt(hex.slice(7, 9), 16) / 255 : 1];
            this._colors.set(hex, color);
        }
        return color;
    }

    vfunc_repaint() {
        const cr = this.get_context();
        cr.setAntialias(1 /* none, so that his pixels stay sharp */);
        for (const [x, y, w, h, hex] of this.parts) {
            cr.setSourceRGBA(...this._color(hex));
            cr.rectangle(x * this.unit, y * this.unit, w * this.unit, h * this.unit);
            cr.fill();
        }
        cr.$dispose();
    }

    vfunc_pick(context) {
        if (!this.should_pick(context) || this.opacity < 128)
            return;
        const u = this.unit;
        for (const [x, y, w, h] of this.parts) {
            // A button under him gets its own clicks.
            if (!this.under.some(([from, to]) => from < (x + w) * u && to > x * u))
                this.pick_box(context, new Clutter.ActorBox({x1: x * u, y1: y * u, x2: (x + w) * u, y2: (y + h) * u}));
        }
    }
});

/** One Claude app: its watcher, and Clawd on whichever of its windows has the message box. */
class Companion {
    constructor(extension, pid) {
        this._extension = extension;
        this.pid = pid;
        this.windows = new Map();
        this._brain = new Brain();
        this._news = null;
        this._crashes = 0;
        this._startedAt = 0;
        this._goneAt = -Infinity;
        this._arrivedAt = -Infinity;
        this._timers = new Set();
        /** What is in his way, as [from, to] along the message box: what he keeps off, and what was seen last. */
        this._spots = this._seen = [];
        this._greeting = null;
        this._strokes = stroking();
        this._watch();
    }

    // ---- His windows ----

    add(window) {
        if (this.windows.has(window))
            return;
        this.windows.set(window, [
            window.connect('size-changed', () => this._resized(window)),
            window.connect('unmanaged', () => this.remove(window)),
        ]);
    }

    remove(window) {
        const ids = this.windows.get(window);
        if (!ids)
            return;
        ids.forEach(id => window.disconnect(id));
        this.windows.delete(window);
        if (this._window === window)
            this._leave();
        if (this.windows.size === 0)
            this._extension.dismiss(this.pid);
    }

    /** The window that was looked at, told by its size, and how what was seen fits onto it. */
    _match(size) {
        let best = null;
        for (const window of this.windows.keys()) {
            const [buffer, frame] = [window.get_buffer_rect(), window.get_frame_rect()];
            for (const rect of [buffer, frame]) {
                const scale = rect.width / size[0];
                const off = Math.abs(rect.width - size[0]) + Math.abs(rect.height - size[1]) + (window === this._window ? 0 : 1);
                // A window that is shown larger or smaller than the app thinks still has the same shape.
                const isSameShape = Math.abs(rect.height / size[1] - scale) < 0.02;
                if ((off < 40 || isSameShape) && (!best || off < best.off))
                    best = {window, off, scale: off < 40 ? 1 : scale, dx: rect.x - buffer.x, dy: rect.y - buffer.y};
            }
        }
        return best;
    }

    /**
     * What to count the page's places by. On a screen that is shown larger, the app gives them in the screen's own pixels.
     * The page ends where the window does, which tells which of the two it is.
     */
    _zoom({page}, {window, scale, dx}) {
        const monitor = window.get_monitor();
        const larger = monitor >= 0 ? global.display.get_monitor_scale(monitor) : 1;
        const end = window.get_frame_rect().width + dx + (dx === 0 ? window.get_frame_rect().x - window.get_buffer_rect().x : 0);
        const off = by => Math.abs((page[0] + page[2]) * by - end);
        return page[2] > 0 && off(1 / larger) < off(scale) ? 1 / larger : scale;
    }

    // ---- What Claude is doing ----

    _watch() {
        this._cancel = new Gio.Cancellable();
        try {
            this._process = Gio.Subprocess.new(['/usr/bin/python3', '-I', `${this._extension.path}/watch.py`],
                Gio.SubprocessFlags.STDIN_PIPE | Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_SILENCE);
        } catch (e) {
            console.warn(`Clawd: his watcher didn't start: ${e.message}`);
            this._hiccup();
            return;
        }
        this._startedAt = now();
        this._pace = this._fine = 0;
        this._topics = this._stands = this._arrows = undefined;
        this._tellWishes();
        this._say(`pid ${this.pid}`);
        this._setPace();
        this._lines = new Gio.DataInputStream({base_stream: this._process.get_stdout_pipe()});
        this._listen(this._lines, this._cancel);
    }

    _listen(lines, cancel) {
        lines.read_line_async(GLib.PRIORITY_DEFAULT, cancel, (_, result) => {
            let line = null;
            try {
                [line] = lines.read_line_finish_utf8(result);
            } catch {
                if (cancel.is_cancelled())
                    return;
            }
            if (cancel.is_cancelled())
                return;
            if (line === null) {
                this._hear({box: null});
                this._hiccup();
                return;
            }
            try {
                this._hear(JSON.parse(line));
            } catch (e) {
                console.warn(`Clawd: ${e.message}`);
            }
            this._listen(lines, cancel);
        });
    }

    /** The watcher ended by itself. That is put right by starting it again: soon at first, and when that keeps failing, now and then. */
    _hiccup() {
        if (now() - this._startedAt > GOOD)
            this._crashes = 0;
        this._crashes++;
        this._after(this._crashes <= 5 ? 3000 * this._crashes : GOOD, () => this._watch());
    }

    /** The chat's title and lines are only looked at for a subject while he may dress for one, and what is in his way goes by where he stands. */
    _tellWishes() {
        const {topics, stand} = this._extension.settings;
        if (topics !== this._topics) {
            this._topics = topics;
            this._say(`topics ${topics ? 1 : 0}`);
        }
        if (stand !== this._stands) {
            this._stands = stand;
            this._say(`stand ${stand}`);
        }
        this._watchArrow();
    }

    /** The round arrow in the middle is only looked for while he or his minis could stand on it. */
    _watchArrow() {
        const isNear = this._extension.settings.stand === 'centre' || (this._clawd?.live.helpers.length ?? 0) >= REACH.minis || (this._box?.w ?? Infinity) < REACH.narrow;
        if (isNear !== this._arrows) {
            this._arrows = isNear;
            this._say(`arrow ${isNear ? 1 : 0}`);
        }
    }

    _say(line) {
        try {
            this._process.get_stdin_pipe().write_all(`${line}\n`, null);
        } catch {
            // It is ending, which is dealt with where its lines are read.
        }
    }

    _setPace() {
        const isBusy = this._news?.turn === true;
        const isWatched = this.windows.has(global.display.focus_window);
        const isShown = [...this.windows.keys()].some(window => window.showing_on_its_workspace() && !window.minimized);
        const pace = !isShown ? PACE.away : isBusy ? (isWatched ? PACE.busy : PACE.busyBehind) : isWatched ? PACE.watched : PACE.behind;
        const fine = isShown && isWatched && this._news !== null ? FOLLOWS : 0;
        if (fine !== this._fine) {
            this._fine = fine;
            this._say(`fine ${fine}`);
        }
        if (pace === this._pace)
            return;
        this._pace = pace;
        this._say(`pace ${pace}`);
    }

    /** Claude's window came to the front, or went out of sight. */
    refocus() {
        this._setPace();
        if (this.windows.has(global.display.focus_window))
            this._say('look');
    }

    _hear(news) {
        if (news.at) {
            // Only the message box has moved or grown.
            if (this._window && this._news && this._fit({...this._news, ...news.at}) === this._window) {
                Object.assign(this._news, news.at);
                if (this._stage && this._clawd)
                    this._place(true);
            }
            return;
        }
        const isThere = news.box !== null && news.chat;
        if (!isThere) {
            this._hide();
            this._setPace();
            return;
        }
        this._news = news;
        this._brain.hear(news);
        this._setPace();
        const window = this._fit(news);
        if (window)
            this._greeting = news.greets && [news.greets[0], news.greets[0] + news.greets[1], news.greets[2]].map(n => n * this._box.zoom);
        if (window)
            this._keepOff(news.near.map(([from, wide]) => [from * this._box.zoom, (from + wide) * this._box.zoom]));
        if (!window) {
            // The window is just changing its size, or this is about one that isn't there yet.
            this._hide();
            if (!this._lookSoon)
                this._lookSoon = this._after(600, () => { this._lookSoon = 0; this._say('again'); });
            return;
        }
        if (window !== this._window) {
            this._leave();
            this._window = window;
        }
        if (news.moved)
            this._movedAt = now();
        if (isHidden(this._extension.settings))
            this._sendAway();
        else
            this._show(news.covered);
    }

    /** Works out where in which window the message box is. */
    _fit(news) {
        const match = this._match(news.size);
        if (!match)
            return null;
        const zoom = this._zoom(news, match);
        const [x, y, w, h] = news.box.map(n => n * zoom);
        // An X11 window has its title bar outside of what the app knows about, so there it is told by where the page ends.
        const [frame, buffer] = [match.window.get_frame_rect(), match.window.get_buffer_rect()];
        if (match.window.get_client_type() === Meta.WindowClientType.X11 && news.page[3] > 0) {
            match.dx = frame.x - buffer.x + frame.width - (news.page[0] + news.page[2]) * zoom;
            match.dy = frame.y - buffer.y + frame.height - (news.page[1] + news.page[3]) * zoom;
        }
        this._box = {x: x + match.dx, y: y + match.dy, w, h, zoom, wide: match.window.get_buffer_rect().width, high: match.window.get_buffer_rect().height};
        return match.window;
    }

    /** He was asked to stay away for a while. He is back by himself, and at once if that is taken back. */
    _sendAway() {
        this._hide();
        this._stop();
        // It may be over sooner than it was before.
        this._drop(this._backSoon);
        // Looked at now and then, since a timer stands still while the laptop sleeps.
        this._backSoon = this._after(Math.max(500, Math.min(30_000, this._extension.settings.hiddenUntil - Date.now() + 200)), () => {
            this._backSoon = 0;
            if (isHidden(this._extension.settings))
                this._sendAway();
            else
                this._say('again');
        });
    }

    // ---- Where he stands ----

    /** He makes way at once, for all there was lately, and goes back once nothing of that has been in his way for a while. */
    _keepOff(seen) {
        this._seen = seen;
        const isIn = ([a, b], spots) => spots.some(([from, to]) => a > from - 12 && b < to + 12);
        const news = seen.filter(spot => !isIn(spot, this._spots));
        if (news.length > 0)
            this._spots = [...this._spots, ...news].slice(-12);
        if (this._spots.every(spot => isIn(spot, seen))) {
            this._drop(this._backId);
            this._backId = 0;
        } else if (!this._backId)
            this._backId = this._after(BACK[this._extension.settings.stand], () => this._goBack());
    }

    _goBack() {
        this._backId = 0;
        // At the left end the buttons under the answer go while Claude writes the next, and come again after it.
        if (this._extension.settings.stand === 'left' && this._news?.turn) {
            this._backId = this._after(BACK.left, () => this._goBack());
            return;
        }
        this._spots = this._seen;
        if (this._stage && this._clawd && this._box)
            this._place(true);
    }

    _show(isCovered) {
        const parent = this._window?.get_compositor_private();
        if (!parent)
            return;
        const isBack = this._goneAt !== null;
        if (!this._stage) {
            this._stage = new Stage();
            this._stage.connect('destroy', () => {
                this._stage = null;
                this._stop();
            });
            this._stage.connect('notify::mapped', () => this._run());
            this._stage.connect('button-press-event', (_, event) => this._pressed(event));
            this._stage.connect('motion-event', (_, event) => this._pulled(event));
            this._stage.connect('button-release-event', (_, event) => this._released(event));
            // A menu, the lock screen or another window may take the pointer away.
            this._stage.connect('notify::mapped', () => !this._stage?.mapped && this._letGo(true));
            parent.add_child(this._stage);
        }
        this._place(!isBack && this._clawd !== undefined);
        if (isBack && !isCovered) {
            if (!this._clawd || now() - this._goneAt > LONG_AWAY)
                this._arrive();
            this._goneAt = null;
        }
        this._fade(!isCovered);
        this._run();
    }

    _place(isSmooth, duration = 100) {
        // On his way to another place he is only told where to once he is there.
        if (this._trip)
            return;
        const {settings} = this._extension;
        const {x, y} = this._box;
        // Never past the edge of the window, also when the message box is.
        const [buffer, frame] = [this._window.get_buffer_rect(), this._window.get_frame_rect()];
        const w = Math.min(this._box.w, frame.x - buffer.x + frame.width - x);
        const scale = this._window.get_monitor() >= 0 ? global.display.get_monitor_scale(this._window.get_monitor()) : 1;
        // Always a whole number of the screen's own pixels, so that each of his is as large as the next.
        const unitOf = size => Math.max(1, Math.round(size * scale)) / scale;
        const [unit, normal] = [unitOf(settings.size), unitOf(2)];
        this._isSitting = this._clawd?.isAtDesk === true;
        const plan = planFor({stand: settings.stand, width: w, unit, normal, isAtDesk: this._isSitting, spots: this._spots, greeting: this._greeting});
        const high = HEIGHT * unit;
        const snap = n => Math.round(n * scale) / scale;
        this._fits = w >= WIDTH * unit && y >= high * 0.6;
        this._stage.unit = unit;
        const to = {x: snap(x + plan.left), y: snap(y - high)};
        // A new chat has a greeting in the middle. He goes round it, and back once the chat has begun.
        if (isSmooth && this._canTravel && this._at?.y === to.y && this._plan?.stand === plan.stand && Math.abs(plan.shift - this._plan.shift) > 6) {
            this._moveOver();
            return;
        }
        const before = this._plan;
        this._plan = plan;
        this._stand = settings.stand;
        if (this._clawd) {
            const isOther = before?.base !== plan.base || before.stand !== plan.stand || this._clawd.room !== plan.room;
            this._clawd.settle(plan, !isSmooth || !this._isLively());
            if (isOther || !isSmooth) {
                this._clawd.redraw(false);
                this._stage.paintParts(this._clawd.parts);
            }
            if (isOther)
                isSmooth = false;
        }
        // Someone may still be on the way back from further out.
        const wide = this._clawd?.isOnTheMove ? Math.max(plan.wide, before?.wide ?? 0) : plan.wide;
        this._stage.set_size(Math.ceil(wide * unit), Math.ceil(high));
        this._stage.under = this._seen.map(spot => spot.map(n => n - plan.left));
        const hasMoved = this._at && (this._at.x !== to.x || this._at.y !== to.y);
        this._at = to;
        if (isSmooth && !hasMoved)
            return;
        this._stage.remove_transition('x');
        this._stage.remove_transition('y');
        if (isSmooth && this._isLively())
            this._stage.ease({...to, duration, mode: duration > 100 ? Clutter.AnimationMode.EASE_IN_OUT_QUAD : Clutter.AnimationMode.EASE_OUT_QUAD});
        else
            this._stage.set_position(to.x, to.y);
        this._stage.queue_repaint();
    }

    /**
     * Another place on the message box was picked. His minis duck, he hops over, and they come up around him there. When he
     * can't hop, since he is at his computer or asleep, he goes behind the message box as well.
     */
    get _canTravel() {
        return Boolean(this._clawd && this._opacity === 255 && this._frameId && this._isLively());
    }

    _moveOver() {
        this._clawd.duck(true, !this._clawd.canHop);
        this._trip = this._clawd.ducked.isHimToo ? 'behind' : 'hops';
    }

    /** One frame of that. */
    _goOn() {
        const {_clawd: clawd, _stage: stage} = this;
        if (this._trip === 'held')
            return this._carry();
        if (this._trip === 'back') {
            if (!clawd.trip) {
                clawd.duck(false, false);
                this._trip = null;
                this._place(true);
            }
            return;
        }
        if (clawd.isDucking)
            return;
        const him = () => stage.x + (clawd.plan.base + clawd.aside) * stage.unit;
        const [from, trip] = [him(), this._trip];
        this._trip = null;
        this._place(false);
        const by = from - him();
        if (trip === 'behind' || by === 0) {
            clawd.duck(false, trip === 'behind');
            return;
        }
        const hops = Math.max(1, Math.min(HOPS.most, Math.round(Math.abs(by) / stage.unit / HOPS.far)));
        clawd.travel(hops * HOPS.lasts, hops, by < 0 ? 1 : -1);
        stage.x += by;
        stage.ease({x: this._at.x, duration: hops * HOPS.lasts * FRAME_MS, mode: Clutter.AnimationMode.LINEAR});
        this._trip = 'back';
    }

    // ---- Picked up ----

    /** Where he hangs, from where his picture is at its place: under the pointer by as much as when he was taken, and never far off the message box. */
    _reach([x, y]) {
        const {unit} = this._stage;
        const {at, plan, box} = this._grip;
        const [left, right] = [box.x + 4 - 20 * unit, box.x + box.w - 4 - 52 * unit].map(n => n - (at.x + (plan.base + plan.aside) * unit));
        // Far up it gets harder and harder, and he stays inside the window.
        const [along, more] = [HELD.along * unit, HELD.more * unit];
        const want = Math.max(HELD.least * unit, this._grip.y - y);
        const up = want <= along ? want : along + more * (1 - 1 / ((want - along) / more + 1));
        return {x: Math.max(left, Math.min(Math.max(left, right), x - this._grip.x)), up: Math.max(0, Math.min(up, box.y - 32 * unit))};
    }

    _lift(coords) {
        const {_stage: stage, _clawd: clawd} = this;
        this._grip.isUp = true;
        Object.assign(this._grip, {at: {...this._at}, plan: this._plan, box: {...this._box}, x0: 0, was: 0, up: 0, speed: 0, rise: 0, coords});
        stage.remove_transition('x');
        stage.remove_transition('y');
        this._trip = 'held';
        clawd.lift();
        stage.set_cursor_type?.(Clutter.CursorType.GRABBING);
    }

    _pulled(event) {
        if (!this._grip)
            return this._stroked(event);
        if (this._grip.isOver)
            return Clutter.EVENT_PROPAGATE;
        const coords = event.get_coords();
        if (this._grip.isUp) {
            this._grip.coords = coords;
            this._hang();
            return Clutter.EVENT_STOP;
        }
        const far = Math.hypot(coords[0] - this._grip.x, coords[1] - this._grip.y);
        if (far >= St.Settings.get().drag_threshold && this._canLift)
            this._lift(coords);
        return Clutter.EVENT_STOP;
    }

    /** The pointer goes over him with no button down. To and fro, that strokes him. */
    _stroked(event) {
        const [isIn, x] = this._stage.transform_stage_point(...event.get_coords());
        if (isIn && this._canLift && this._clawd.isHim(x / this._stage.unit) && this._strokes.at(x / this._stage.unit, now()))
            this._clawd.pet();
        return Clutter.EVENT_PROPAGATE;
    }

    /** Not on his way in, or anywhere else, and only where he can be seen. */
    get _canLift() {
        return Boolean(this._clawd && this._opacity === 255 && this._frameId && !this._trip && !this._isArriving());
    }

    _released(event) {
        if (event.get_button() !== 1 || !this._grip)
            return Clutter.EVENT_PROPAGATE;
        this._letGo(false);
        return Clutter.EVENT_STOP;
    }

    /** He falls to the message box and stays at whichever of its three places is nearest. `isAtOnce` is when there is nobody left to see it. */
    _letGo(isAtOnce) {
        const grip = this._grip;
        if (!grip || grip.isOver)
            return;
        this._grab?.dismiss();
        this._grab = null;
        this._stage?.set_cursor_type?.(Clutter.CursorType.DEFAULT);
        if (!grip.isUp) {
            this._grip = null;
            return;
        }
        if (isAtOnce) {
            this._grip = null;
            this._trip = null;
            this._clawd?.dropAtOnce();
            this._clawd?.duck(false, false);
            if (this._stage && this._at)
                this._place(false);
            return;
        }
        Object.assign(grip, {isOver: true, falls: 0});
        this._clawd.letGo(false);
    }

    /** Right under the pointer, whenever that has moved. */
    _hang() {
        const {_stage: stage, _grip: grip} = this;
        if (!grip.isOver) {
            const {x, up} = this._reach(grip.coords);
            Object.assign(grip, {x0: x, up: up * grip.rise});
        }
        // The message box may have grown meanwhile.
        const floor = grip.at.y + this._box.y - grip.box.y;
        stage.set_position(Math.round(grip.at.x + grip.x0), Math.round(floor - grip.up));
    }

    /** One frame of him in the air. */
    _carry() {
        const {_stage: stage, _clawd: clawd, _grip: grip} = this;
        const {unit} = stage;
        if (!clawd.isHeld || !grip)
            return grip ? this._landed() : this._letGo(true);
        if (!grip.isOver)
            grip.rise += (1 - grip.rise) * HELD.rises;
        else if (grip.up > 0) {
            grip.falls += HELD.falls * unit;
            grip.up = this._isLively() ? Math.max(0, grip.up - grip.falls) : 0;
            grip.speed *= HELD.keeps;
            grip.x0 = this._reach([grip.x + grip.x0 + grip.speed, grip.y]).x;
            clawd.letGo(grip.up === 0);
        }
        this._hang();
        const by = grip.x0 - grip.was;
        grip.was = grip.x0;
        if (!grip.isOver)
            grip.speed = grip.speed * .5 + by * .5;
        clawd.carry(by / unit, (stage.x - grip.at.x) / unit, (stage.y - grip.at.y) / unit);
    }

    /** Back on his feet, he goes to where he belongs from here. */
    _landed() {
        const {_stage: stage, _clawd: clawd, _grip: grip} = this;
        const {box, at, plan} = grip;
        const middle = at.x + grip.x0 + (plan.base + plan.aside + 36) * stage.unit - box.x;
        const to = STANDS[Math.max(0, Math.min(2, Math.floor(middle / box.w * 3)))];
        this._grip = null;
        this._extension.stand(to);
        this._tellWishes();
        // As when another place was picked: in a few hops, or behind the message box if he has a computer to bring, where he is by now.
        this._trip = clawd.ducked.isHimToo ? 'behind' : 'hops';
    }

    /** The message box keeps its distance from the bottom, and stays in the middle, until it has been looked at again. */
    _resized(window) {
        if (window !== this._window || !this._box || !this._stage)
            return;
        const {width, height} = window.get_buffer_rect();
        this._box.x += (width - this._box.wide) / 2;
        this._box.y += height - this._box.high;
        Object.assign(this._box, {wide: width, high: height});
        this._letGo(true);
        this._place(false);
        if (!this._lookSoon)
            this._lookSoon = this._after(150, () => { this._lookSoon = 0; this._say('again'); });
    }

    _fade(isShown) {
        if (!this._stage)
            return;
        const opacity = isShown && this._fits ? 255 : 0;
        if (this._opacity === opacity)
            return;
        this._opacity = opacity;
        this._stage.remove_transition('opacity');
        this._stage.ease({opacity, duration: opacity === 0 ? 90 : this._isArriving() ? 0 : 160, mode: Clutter.AnimationMode.EASE_OUT_QUAD});
    }

    _hide() {
        this._letGo(true);
        if (this._goneAt === null)
            this._goneAt = now();
        this._fade(false);
    }

    _leave() {
        this._hide();
        this._letGo(true);
        this._stage?.destroy();
        this._stage = null;
        this._trip = null;
        this._opacity = undefined;
        this._window = null;
    }

    // ---- What he does ----

    _isLively() {
        return St.Settings.get().enable_animations;
    }

    _isArriving() {
        return this._clawd?.live.arriving !== undefined;
    }

    _think() {
        const {settings, isOnline} = this._extension;
        const hour = GLib.DateTime.new_now_local().get_hour();
        // While something is scheduled it takes the place of what was picked.
        const wishes = {...settings, outfit: outfitNow(settings.plan, settings.outfit, Date.now()), isRoom: (this._clawd?.room ?? 0) >= AT_THE_BAR, did: this._clawd?.takeDid()};
        return this._brain.now(now(), isOnline, wishes, hour >= 23 || hour < 5);
    }

    _arrive() {
        const {doing, everyone} = this._think();
        const {settings} = this._extension;
        const which = nextArrival(this._extension.lastArrival, settings.moves);
        this._extension.lastArrival = which;
        writeArrival(which ?? null);
        this._letGo(true);
        this._arrivedAt = now();
        this._trip = null;
        this._place(false);
        this._clawd = new Clawd(doing, everyone, this._plan, this._isLively() ? which : undefined, this._manner);
        this._told = '';
        this._place(false);
        this._stage.paintParts(this._clawd.parts);
        if (isFirstHello())
            Main.notify('Clawd is here', 'Click him and he waves. Right-click him for his wardrobe and his settings, or to hide him for a while.');
    }

    /** What he may do of all he can, and how often. */
    get _manner() {
        const {moves, dials, isTwelve} = this._extension.settings;
        return {chosen: moves, dials, isTwelve};
    }

    _run() {
        if (!this._stage?.mapped || isHidden(this._extension.settings))
            return this._stop();
        if (!this._frameId)
            this._frameId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, FRAME_MS, () => this._frame());
    }

    _stop() {
        this._letGo(true);
        if (this._frameId)
            GLib.source_remove(this._frameId);
        this._frameId = 0;
    }

    _frame() {
        if (!this._clawd || !this._stage) {
            this._frameId = 0;
            return GLib.SOURCE_REMOVE;
        }
        // Something else took the pointer, such as the lock screen, so that nobody said when the button came up.
        if (this._grip && !this._grip.isOver && !(global.get_pointer()[2] & Clutter.ModifierType.BUTTON1_MASK))
            this._letGo(false);
        this._count = ((this._count ?? 0) + 1) % THINKS;
        if (this._count === 0) {
            const {doing, everyone, isAsking} = this._think();
            const told = JSON.stringify([doing, everyone, isAsking]);
            if (told !== this._told) {
                this._told = told;
                this._clawd.hear(doing, everyone, isAsking);
            }
            this._watchArrow();
            // Another chat has opened, and Claude isn't answering in it: he turns up there anew.
            if (this._movedAt && now() - this._movedAt > 700) {
                this._movedAt = 0;
                this._brain.startOver();
                if (!this._news.turn && this._opacity === 255 && now() - this._arrivedAt > ARRIVES_AGAIN)
                    this._arrive();
            }
        }
        if (this._opacity === 0 && this._stage.opacity === 0)
            return GLib.SOURCE_CONTINUE;
        // To save the battery he does nothing just to pass the time.
        const isWatched = global.display.focus_window === this._window && !this._extension.power?.power_saver_enabled;
        if (this._clawd.step(isWatched, !this._isLively()))
            this._stage.paintParts(this._clawd.parts);
        if (this._trip)
            this._goOn();
        else if (this._clawd.isAtDesk !== this._isSitting)
            this._place(true, ASIDE);
        return GLib.SOURCE_CONTINUE;
    }

    _pressed(event) {
        const button = {1: 'left', 3: 'right'}[event.get_button()];
        const [isIn, x, y] = this._stage.transform_stage_point(...event.get_coords());
        if (this._grip)
            return Clutter.EVENT_STOP;
        if (button && isIn && this._clawd) {
            // He waves right away, and is only picked up once the pointer goes on.
            if (button === 'left' && this._clawd.isHim(x / this._stage.unit)) {
                const [px, py] = event.get_coords();
                this._grip = {x: px, y: py};
                // Or a quick pull would be over the page before he has noticed.
                this._grab = global.stage.grab(this._stage);
            }
            this._strokes.stop();
            const at = event.get_coords();
            this._clawd.press(x / this._stage.unit, y / this._stage.unit, button, !this._isLively(),
                () => this._extension.openMenu(this._window, at));
        }
        return Clutter.EVENT_STOP;
    }

    /** Something was picked in the wardrobe. */
    resettle(added) {
        this._tellWishes();
        this._clawd?.mind(this._manner);
        if (added)
            this._clawd?.showOff(added);
        if (isHidden(this._extension.settings))
            return this._sendAway();
        if (this._backSoon) {
            this._drop(this._backSoon);
            this._backSoon = 0;
            this._say('again');
        }
        if (!this._stage || !this._box || this._trip)
            return;
        if (this._stand !== this._extension.settings.stand && this._canTravel)
            this._moveOver();
        else
            this._place(false);
    }

    /** For looking into it when something is off: what he sees now, without a word of the chat. */
    describe() {
        return {news: this._news, scene: this._clawd?.scene, shown: this._opacity === 255, at: this._at, room: this._clawd?.room, plan: this._plan, spots: this._spots, trip: this._trip, held: this._clawd?.isHeld, helpers: this._clawd?.live.helpers.length, restarts: this._crashes};
    }

    _after(ms, work) {
        const id = GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => {
            this._timers.delete(id);
            work();
            return GLib.SOURCE_REMOVE;
        });
        this._timers.add(id);
        return id;
    }

    _drop(id) {
        if (this._timers.delete(id))
            GLib.source_remove(id);
    }

    destroy() {
        this._cancel?.cancel();
        this._process?.force_exit();
        this._timers.forEach(id => GLib.source_remove(id));
        this._timers.clear();
        this._stop();
        this._leave();
        this.windows.forEach((ids, window) => ids.forEach(id => window.disconnect(id)));
        this.windows.clear();
    }
}

/** All of him, for as long as the extension is on. */
export default class ClawdChat {
    constructor(path) {
        this.path = path;
    }

    enable() {
        this._companions = new Map();
        this._waiting = new Map();
        this._describeApps();
        const {class: name, program} = this._rules().window;
        this._isClaude = new RegExp(name, 'i');
        this._isClaudeProgram = new RegExp(program, 'i');
        this.lastArrival = readArrival();
        this.settings = readSettings();
        this._network = Gio.NetworkMonitor.get_default();
        this.isOnline = this._network.network_available;
        this.power = Gio.PowerProfileMonitor.dup_default();
        this._networkId = this._network.connect('network-changed', (_, isOnline) => (this.isOnline = isOnline));

        const dir = Gio.File.new_for_path(SETTINGS_DIR);
        // What somebody made is in two folders in it, which may only come to be there later.
        [COSTUMES_DIR, ANIMATIONS_DIR].forEach(path => GLib.mkdir_with_parents(path, 0o700));
        this._monitors = new Map();
        this._follow([dir.get_path(), COSTUMES_DIR, ANIMATIONS_DIR]);
        this._followSets();

        global.display.connectObject(
            'window-created', (_, window) => this._meet(window),
            'notify::focus-window', () => this._companions.forEach(one => one.refocus()), this);
        global.get_window_actors().forEach(actor => this._meet(actor.meta_window));
    }

    /** Something changed in one of these, and a moment after the last of it everything is read again. */
    _follow(paths) {
        for (const path of paths) {
            if (this._monitors.has(path))
                continue;
            const monitor = Gio.File.new_for_path(path).monitor_directory(Gio.FileMonitorFlags.WATCH_MOVES, null);
            monitor.connect('changed', () => {
                if (this._readId)
                    GLib.source_remove(this._readId);
                this._readId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 60, () => {
                    this._readId = 0;
                    this._followSets();
                    this.settings = readSettings();
                    const added = freshNow();
                    this._companions.forEach(one => one.resettle(added));
                    return GLib.SOURCE_REMOVE;
                });
            });
            this._monitors.set(path, monitor);
        }
    }

    /** Each set is a folder of its own, which comes and goes. */
    _followSets() {
        const sets = [COSTUMES_DIR, ANIMATIONS_DIR].flatMap(path => inFolder(Gio.File.new_for_path(path)).folders.slice(0, MOST_SETS).map(set => `${path}/${set}`));
        for (const [path, monitor] of this._monitors) {
            if (path.startsWith(`${SETTINGS_DIR}/`) && ![COSTUMES_DIR, ANIMATIONS_DIR, ...sets].includes(path)) {
                monitor.cancel();
                this._monitors.delete(path);
            }
        }
        this._follow(sets);
    }

    /**
     * Apps only describe their windows while this is on, and Claude looks once, when it starts. Up to GNOME 50 the switch in
     * the settings that install.sh turns on is enough. In GNOME 51 it no longer reaches the service that apps ask.
     */
    _describeApps() {
        if (parseInt(PACKAGE_VERSION) < 51 || !new Gio.Settings({schema_id: 'org.gnome.desktop.interface'}).get_boolean('toolkit-accessibility'))
            return;
        const on = new GLib.Variant('(ssv)', ['org.a11y.Status', 'IsEnabled', new GLib.Variant('b', true)]);
        Gio.DBus.session.call('org.a11y.Bus', '/org/a11y/bus', 'org.freedesktop.DBus.Properties', 'Set', on, null, Gio.DBusCallFlags.NONE, -1, null, (bus, result) => {
            try {
                bus.call_finish(result);
            } catch (e) {
                console.warn(`Clawd: ${e.message}`);
            }
        });
    }

    _rules() {
        const [, bytes] = GLib.file_get_contents(`${this.path}/rules.json`);
        return JSON.parse(new TextDecoder().decode(bytes));
    }

    _meet(window) {
        if (this._take(window))
            return;
        // On Wayland a window only says whose it is a moment after it was made.
        const ids = [
            window.connect('notify::wm-class', () => this._take(window) && this._forget(window)),
            window.connect('unmanaged', () => this._forget(window)),
        ];
        this._waiting.set(window, ids);
    }

    _forget(window) {
        this._waiting.get(window)?.forEach(id => window.disconnect(id));
        this._waiting.delete(window);
    }

    _take(window) {
        const name = window.get_wm_class() ?? '';
        if (name === WARDROBE && this._besides) {
            this._putBeside(window, this._besides);
            this._besides = null;
            return true;
        }
        const pid = window.get_pid();
        if (window.get_window_type() !== Meta.WindowType.NORMAL || !(this._isClaude.test(name) || this._runs(pid)))
            return false;
        if (!this._companions.has(pid))
            this._companions.set(pid, new Companion(this, pid));
        this._companions.get(pid).add(window);
        return true;
    }

    /** Whether this is the Claude app by the program it runs, whatever its window calls itself. */
    _runs(pid) {
        try {
            return this._isClaudeProgram.test(GLib.file_read_link(`/proc/${pid}/exe`));
        } catch {
            return false;
        }
    }

    /** He was put down at another place, which is kept as if it was picked in his settings. */
    stand(stand) {
        if (stand === this.settings.stand)
            return;
        // Whatever the wardrobe has changed in the meantime stays.
        this._keep({stand});
    }

    _keep(what) {
        this.settings = {...readSettings(), ...what};
        writeSettings(this.settings);
    }

    dismiss(pid) {
        this._companions.get(pid)?.destroy();
        this._companions.delete(pid);
    }

    /** What a right-click on him offers. */
    openMenu(window, [x, y]) {
        this._closeMenu();
        Main.layoutManager.setDummyCursorGeometry(x, y, 0, 0);
        const menu = new PopupMenu.PopupMenu(Main.layoutManager.dummyCursor, 0, St.Side.BOTTOM);
        menu.addAction('Wardrobe and settings', () => this.openWardrobe(window));
        menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        menu.addAction('Hide for 30 minutes', () => this.hideFor(HOUR / 2));
        menu.addAction('Hide for an hour', () => this.hideFor(HOUR));
        menu.actor.add_style_class_name('background-menu');
        menu.actor.hide();
        Main.uiGroup.add_child(menu.actor);
        this._menus = new PopupMenu.PopupMenuManager(Main.layoutManager.dummyCursor);
        this._menus.addMenu(menu);
        this._menu = menu;
        // He may go behind another window, or Claude may be closed meanwhile.
        menu.open(BoxPointer.PopupAnimation.FULL);
    }

    _closeMenu() {
        this._menu?.destroy();
        this._menu = this._menus = null;
    }

    /** He comes back by himself once that is over. */
    hideFor(ms) {
        this._keep({hiddenUntil: Date.now() + ms});
        this._companions.forEach(one => one.resettle());
    }

    openWardrobe(window) {
        this._besides = window;
        try {
            Gio.Subprocess.new(['gjs', '-m', `${this.path}/wardrobe.js`], Gio.SubprocessFlags.STDOUT_SILENCE | Gio.SubprocessFlags.STDERR_SILENCE);
        } catch (e) {
            Main.notifyError('Clawd', e.message);
        }
        // Open already, it only comes to the front.
        const open = global.get_window_actors().map(actor => actor.meta_window).find(one => one.get_wm_class() === WARDROBE);
        if (open)
            Main.activateWindow(open);
    }

    /** Next to Claude's window if there is room for it, or else over the side he isn't on. */
    _putBeside(wardrobe, window) {
        const actor = wardrobe.get_compositor_private();
        const settle = () => {
            const [mine, claude] = [wardrobe.get_frame_rect(), window.get_frame_rect()];
            const area = window.get_work_area_current_monitor();
            const gap = 12;
            const right = claude.x + claude.width + gap;
            const left = claude.x - gap - mine.width;
            const over = this.settings.stand === 'left' ? Math.min(area.x + area.width, claude.x + claude.width - gap * 2) - mine.width : Math.max(area.x, claude.x + gap * 2);
            const x = right + mine.width <= area.x + area.width ? right : left >= area.x ? left : over;
            const y = Math.max(area.y, Math.min(claude.y + (claude.height - mine.height) / 2, area.y + area.height - mine.height));
            wardrobe.move_frame(true, Math.round(x), Math.round(y));
            Main.activateWindow(wardrobe);
        };
        const id = actor.connect('first-frame', () => {
            actor.disconnect(id);
            if (this._companions)
                settle();
        });
    }

    /** gdbus … Eval can ask this while something is being looked into. */
    describe() {
        return [...this._companions.values()].map(one => one.describe());
    }

    disable() {
        global.display.disconnectObject(this);
        this._closeMenu();
        [...this._waiting.keys()].forEach(window => this._forget(window));
        this._companions.forEach(one => one.destroy());
        this._companions = this._waiting = null;
        if (this._readId)
            GLib.source_remove(this._readId);
        this._readId = 0;
        this._monitors.forEach(monitor => monitor.cancel());
        this._monitors = null;
        this._network.disconnect(this._networkId);
        this._network = this.power = this._besides = null;
    }
}
