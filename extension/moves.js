/** The page with everything he can do: each has a little picture that plays under the pointer, and a tick. */
import Adw from 'gi://Adw?version=1';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';

import {asTheyCame, DIALS_HERE, isMove, SHELVES, tickMove, tickNoMoves} from './clawd.js';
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
        const all = box({orientation: COLUMN, spacing: 26, margin_top: 18, margin_bottom: 28, margin_start: 16, margin_end: 16}, often);
        this.shelves = SHELVES.map(shelf => {
            const made = this.shelf(shelf);
            all.append(made.widget);
            return made;
        });
        this.widget = new Gtk.ScrolledWindow({hscrollbar_policy: Gtk.PolicyType.NEVER, child: new Adw.Clamp({maximum_size: 860, child: all})});
        // Nothing plays where nobody sees it.
        this.widget.connect('unmap', () => this.stop());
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
        const cards = shelf.moves.map(move => {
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
            flow.append(made);
            return {move, made, tick, area};
        });
        flow.get_first_child() && [...flow].forEach(child => { child.focusable = false; });
        const widget = box({orientation: COLUMN, spacing: 10}, box({spacing: 6}, words, count, none, reset), flow);
        return {
            widget,
            show: () => {
                const {moves} = owner.kept;
                const on = cards.filter(({move}) => isMove(shelf.id, move.id, moves)).length;
                cards.forEach(({move, made, tick, area}) => {
                    const isOn = isMove(shelf.id, move.id, moves);
                    made.active = isOn;
                    turnOn(made, isOn);
                    tick.visible = isOn;
                    area.opacity = isOn ? 1 : .45;
                    name(made, move.name);
                });
                count.label = `${on} of ${cards.length}`;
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
        this.shelves.forEach(one => one.show());
    }
}
