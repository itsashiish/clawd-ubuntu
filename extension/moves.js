/** The page with everything he can do: each has a little picture that plays under the pointer, and a tick. */
import Adw from 'gi://Adw?version=1';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';

import {asTheyCame, DIALS_HERE, isMove, shelvesNow, tickMove, tickNoMoves} from './clawd.js';
import {box, button, CENTER, COLUMN, END, name, picker, START, turnOn} from './parts.js';
import {paint, repaint} from './stage.js';

/** How large each of his pixels is here. */
const SIZE = 2;
const pictureOf = ({draw, view: [x, y, w, h]}, which, t) => ({
    parts: draw(which, t).map(([left, top, wide, high, hex]) => [(left - x) * SIZE, (top - y) * SIZE, wide * SIZE, high * SIZE, hex]),
    width: w * SIZE,
    height: h * SIZE,
});

export class Moves {
    constructor(owner) {
        this.owner = owner;
        this.dials = DIALS_HERE.map(({id, title, steps, is}) => {
            const row = picker(title, steps, value => owner.change({dials: {...owner.kept.dials, [id]: value}}));
            return {row, show: () => row.tell(is(owner.kept.dials))};
        });
        const often = new Adw.PreferencesGroup({title: 'How often'});
        this.dials.forEach(({row}) => often.add(row));
        // Animations of somebody's own stand with the others, and are added here.
        this.wrong = box({orientation: COLUMN, spacing: 4, visible: false});
        const ownOnes = box({orientation: COLUMN, spacing: 10},
            new Gtk.Label({label: 'Your own', css_classes: ['heading'], xalign: 0, accessible_role: Gtk.AccessibleRole.HEADING}),
            new Gtk.Label({label: 'Ask Claude for something like “he flies a kite”: copy what to tell Claude, paste it into a new chat and add what he should do. Copy what Claude writes, and press Paste here. He shows it to you once, and from then on it comes now and then with his idles, or after an answer.', css_classes: ['dim-label', 'caption'], xalign: 0, wrap: true}),
            owner.own.buttons('animation'), this.wrong);
        this.all = box({orientation: COLUMN, spacing: 26, margin_top: 18, margin_bottom: 28, margin_start: 16, margin_end: 16}, often, ownOnes);
        this.before = ownOnes;
        this.shelves = new Map();
        this.hangUp();
        this.widget = new Gtk.ScrolledWindow({hscrollbar_policy: Gtk.PolicyType.NEVER, child: new Adw.Clamp({maximum_size: 860, child: this.all})});
        // Nothing plays where nobody sees it.
        this.widget.connect('unmap', () => this.stop());
    }

    /** One shelf for each kind. Only one on which something else hangs by now is made anew. */
    hangUp() {
        let before = this.before;
        for (const shelf of shelvesNow()) {
            const as = JSON.stringify(shelf.moves);
            let made = this.shelves.get(shelf.id);
            if (made?.as !== as) {
                this.stop();
                if (made)
                    this.all.remove(made.widget);
                made = {...this.shelf(shelf), as};
                this.shelves.set(shelf.id, made);
                this.all.insert_child_after(made.widget, before);
            }
            before = made.widget;
        }
    }

    shelf(shelf) {
        const {owner} = this;
        const count = new Gtk.Label({css_classes: ['dim-label', 'caption'], valign: CENTER});
        const none = button('None', () => owner.change({moves: tickNoMoves(shelf.id, owner.kept.moves)}), {css_classes: ['flat'], visible: shelf.mayBeNone, tooltip_text: `None of “${shelf.title}”${shelf.without ? `. ${shelf.without}` : ''}`});
        const reset = button('Reset', () => owner.change({moves: asTheyCame(shelf.id, owner.kept.moves)}), {css_classes: ['flat'], tooltip_text: `“${shelf.title}” as he comes`});
        const words = box({orientation: COLUMN, hexpand: true, valign: CENTER, spacing: 2},
            new Gtk.Label({label: shelf.title, css_classes: ['heading'], xalign: 0, wrap: true, accessible_role: Gtk.AccessibleRole.HEADING}),
            new Gtk.Label({label: shelf.when, css_classes: ['dim-label', 'caption'], xalign: 0, wrap: true}));
        const flow = new Gtk.FlowBox({selection_mode: Gtk.SelectionMode.NONE, homogeneous: true, column_spacing: 10, row_spacing: 10, min_children_per_line: shelf.view[2] * SIZE > 120 ? 1 : 2, max_children_per_line: 8, valign: START});
        const card = move => {
            const still = () => pictureOf(shelf, move.which, shelf.reel(move.which).still);
            const area = paint(still());
            const tick = new Gtk.Image({icon_name: 'object-select-symbolic', css_classes: ['clawd-tick'], halign: END, valign: START, can_target: false});
            const over = new Gtk.Overlay({child: box({orientation: COLUMN, spacing: 6}, area, new Gtk.Label({label: move.name, wrap: true, justify: Gtk.Justification.CENTER, max_width_chars: 16, natural_wrap_mode: Gtk.NaturalWrapMode.WORD}))});
            over.add_overlay(tick);
            const made = new Gtk.ToggleButton({child: over, css_classes: ['clawd-card', 'clawd-move']});
            made.connect('toggled', () => {
                if (made.active === isMove(shelf.id, move.id, owner.kept.moves))
                    return;
                owner.change({moves: tickMove(shelf.id, move.id, owner.kept.moves)});
                // There has to be one of some kinds, so the last of them stays.
                made.active = isMove(shelf.id, move.id, owner.kept.moves);
            });
            const play = () => this.play(area, shelf, move.which, still);
            const motion = new Gtk.EventControllerMotion();
            motion.connect('enter', play);
            motion.connect('leave', () => this.stop(area));
            made.add_controller(motion);
            made.connect('notify::has-focus', () => (made.has_focus ? play() : this.stop(area)));
            let hangs = made;
            if (move.file) {
                // Beside the card and not in it, which would take the click for itself.
                const remove = button(null, () => owner.own.remove(move.file, {kind: 'animation', set: move.set}), {icon_name: 'user-trash-symbolic', css_classes: ['flat', 'circular', 'clawd-remove', 'dim-label'], halign: START, valign: START, margin_start: 8, margin_top: 12, tooltip_text: `Remove ${move.name}`});
                name(remove, `Remove ${move.name}`);
                hangs = new Gtk.Overlay({child: made});
                hangs.add_overlay(remove);
            }
            flow.append(hangs);
            hangs.get_parent().focusable = false;
            if (move.set)
                made.tooltip_text = `From ${move.set}`;
            return {move, made, tick, area};
        };
        let cards = [];
        const fill = () => { cards = shelf.moves.map(card); };
        const widget = box({orientation: COLUMN, spacing: 10}, box({spacing: 6}, words, count, none, reset));
        if (shelf.isMany) {
            // So many are only made once somebody wants to see them.
            const more = button(`Show all ${shelf.moves.length}`, () => {
                flow.visible = !flow.visible;
                more.label = flow.visible ? 'Show fewer' : `Show all ${shelf.moves.length}`;
                if (cards.length === 0)
                    fill();
                this.show();
            }, {css_classes: ['pill'], halign: START});
            flow.visible = false;
            widget.append(more);
        } else
            fill();
        widget.append(flow);
        return {
            widget,
            show: () => {
                const {moves} = owner.kept;
                const on = shelf.moves.filter(({id}) => isMove(shelf.id, id, moves)).length;
                cards.forEach(({move, made, tick, area}) => {
                    const isOn = isMove(shelf.id, move.id, moves);
                    made.active = isOn;
                    turnOn(made, isOn);
                    tick.visible = isOn;
                    area.opacity = isOn ? 1 : .45;
                    name(made, move.name);
                });
                count.label = `${on} of ${shelf.moves.length}`;
                none.sensitive = on > 0;
                reset.sensitive = JSON.stringify(asTheyCame(shelf.id, moves)) !== JSON.stringify(moves);
            },
        };
    }

    /** Shows it from its beginning, over and over, until the pointer has gone somewhere else. */
    play(area, shelf, which, still) {
        this.stop();
        if (!area.get_settings().gtk_enable_animations)
            return;
        const {moments, pace, rests} = shelf.reel(which);
        let i = 0;
        this.playing = {area, still, id: GLib.timeout_add(GLib.PRIORITY_DEFAULT, Math.round(1000 / pace), () => {
            repaint(area, pictureOf(shelf, which, moments[Math.min(i, moments.length - 1)]));
            area.queue_draw();
            i = (i + 1) % (moments.length + rests);
            return GLib.SOURCE_CONTINUE;
        })};
    }

    stop(area) {
        if (!this.playing || (area && area !== this.playing.area))
            return;
        const {area: was, still, id} = this.playing;
        GLib.source_remove(id);
        this.playing = null;
        repaint(was, still());
        was.queue_draw();
    }

    show() {
        this.dials.forEach(one => one.show());
        this.owner.own.tellFaults(this.wrong, this.owner.own.faults('animation'));
        this.hangUp();
        this.shelves.forEach(one => one.show());
    }
}
