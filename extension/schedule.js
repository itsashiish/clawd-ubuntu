/** The page with costumes by the clock: what is on now, what comes next, everything there is, and which of it counts. */
import Adw from 'gi://Adw?version=1';
import GLib from 'gi://GLib';
import Gtk from 'gi://Gtk?version=4.0';

import {CREWS, isDressed, nameOf, nextAt, photoOf, PLANS, said, stepped, TIMES, wearsAt} from './clawd.js';
import {box, button, CENTER, COLUMN, END, FILL, name, picker} from './parts.js';
import {paint, repaint} from './stage.js';

const {clockOf, DAYS, daysIn, HOURS, MONTHS, MOST_ENTRIES, WEEK, WEEKDAYS} = PLANS;
/** What it is called: the team, or what he has on. */
const called = ({crew, everyone}) => (crew && CREWS[crew]?.name) || nameOf(everyone);
/** Something to begin with. */
const IDEAS = [
    {crew: 'business', from: 18, to: 36, days: DAYS.week},
    {crew: 'sleepover', from: 44, to: 14, days: DAYS.every},
    {crew: 'newYear', from: 0, to: 48, days: DAYS.every, dates: [[12, 31], [1, 1]]},
];
const lookOfCrew = crew => ({him: CREWS[crew].him, minis: CREWS[crew].minis});

export class Schedule {
    constructor(owner) {
        this.owner = owner;
        this.now = new Adw.ActionRow({title_lines: 0, subtitle_lines: 0});
        this.photo = paint(photoOf(owner.worn, 1), {valign: CENTER, margin_top: 8, margin_bottom: 8});
        this.now.add_prefix(this.photo);
        const top = new Adw.PreferencesGroup();
        top.add(this.now);

        this.list = new Gtk.ListBox({selection_mode: Gtk.SelectionMode.NONE, css_classes: ['boxed-list']});
        this.group = new Adw.PreferencesGroup({title: 'Your schedule'});
        this.add = button('Add…', () => this.edit(), {css_classes: ['suggested-action', 'pill'], halign: CENTER, margin_top: 14});
        this.group.add(this.list);
        this.group.add(this.add);
        this.ideas = new Adw.PreferencesGroup({title: 'Ideas'});

        const order = new Adw.PreferencesGroup({title: 'What counts', description: 'He goes down this list and puts on the first thing that applies.'});
        [
            ['The subject of the chat', 'Only while “Even over what you picked” is on in Settings'],
            ['What you put on him during a scheduled time', 'It stays until that time is over'],
            ['What is scheduled', 'Dates come before times of day, and one higher up in the list before one below it'],
            ['What you picked in the wardrobe', 'Whenever nothing is scheduled'],
            ['The subject of the chat, or pyjamas late at night', 'When he has nothing on'],
        ].forEach(([title, subtitle], i) => {
            const row = new Adw.ActionRow({title, subtitle, title_lines: 0, subtitle_lines: 0});
            row.add_prefix(new Gtk.Label({label: `${i + 1}`, css_classes: ['heading', 'dim-label'], width_chars: 2}));
            order.add(row);
        });
        this.widget = new Adw.PreferencesPage();
        [top, this.group, this.ideas, order].forEach(one => this.widget.add(one));
    }

    step(...steps) {
        this.owner.change({schedule: steps.reduce((kept, step) => stepped(kept, step), this.owner.kept.schedule)});
    }

    /** Whether something is on at this moment, so that it takes the place of what they were dressed in by hand. */
    isNow(entry) {
        return wearsAt({entries: [entry], skipped: []}, Date.now()).span !== undefined;
    }

    put(entry) {
        this.step({is: 'put', entry, isNow: this.isNow(entry)});
    }

    show() {
        const {owner: {kept: {plan}, worn}} = this;
        const now = Date.now();
        const [is, next] = [wearsAt(plan, now), nextAt(plan, now)];
        const until = next ? TIMES.until(next.at, now) : null;
        repaint(this.photo, photoOf(worn, 1));
        this.photo.queue_draw();
        this.now.title = GLib.markup_escape_text(is.span === undefined ? 'Nothing is on now' : is.isByHand ? 'You dressed them yourself' : `${called(is.span.entry)} is on`, -1);
        const then = next && (next.then.span === undefined ? 'then what you picked is back' : `then ${called(next.then.span.entry)}`);
        this.now.subtitle = GLib.markup_escape_text(is.span === undefined
            ? `They wear what you picked.${next ? ` ${called(next.then.span.entry)} comes ${TIMES.from(next.at, now)}.` : ''}`
            : until ? `Until ${until}, ${then}.` : 'For good, as nothing else is scheduled.', -1);

        const as = JSON.stringify([plan.entries, is.span?.entry.id, is.isByHand, said('13:00')]);
        if (as === this.as)
            return;
        this.as = as;
        this.list.remove_all();
        plan.entries.forEach((entry, i) => this.list.append(this.row(entry, i, !is.isByHand && entry.id === is.span?.entry.id)));
        this.list.visible = plan.entries.length > 0;
        this.group.description = plan.entries.length > 0 ? '' : 'Suits for work, pyjamas at night, or a costume for one day of the year. What you picked in the wardrobe is back once its time is over.';
        this.add.visible = plan.entries.length < MOST_ENTRIES;
        this.hints?.forEach(row => this.ideas.remove(row));
        this.hints = IDEAS.filter(({crew}) => !plan.entries.some(one => one.crew === crew)).map(idea => {
            const row = new Adw.ActionRow({title: CREWS[idea.crew].name, subtitle: TIMES.when(idea)});
            row.add_prefix(paint(photoOf(CREWS[idea.crew], 1), {valign: CENTER, margin_top: 6, margin_bottom: 6}));
            row.add_suffix(button('Add', () => this.put({...idea, id: GLib.uuid_string_random(), isOn: true, everyone: lookOfCrew(idea.crew)}), {css_classes: ['flat'], tooltip_text: `Add ${CREWS[idea.crew].name}`}));
            this.ideas.add(row);
            return row;
        });
        this.ideas.visible = this.hints.length > 0 && this.add.visible;
    }

    row(entry, i, isOn) {
        const row = new Adw.ActionRow({title: GLib.markup_escape_text(called(entry), -1), subtitle: TIMES.when(entry), subtitle_lines: 0, activatable: true, tooltip_text: 'Change it'});
        const photo = paint(photoOf(entry.everyone, 1), {valign: CENTER, margin_top: 6, margin_bottom: 6});
        photo.opacity = entry.isOn ? 1 : .45;
        row.add_prefix(photo);
        if (isOn)
            row.add_suffix(new Gtk.Label({label: 'Now', css_classes: ['clawd-badge'], valign: CENTER}));
        if (i > 0) {
            const up = button(null, () => this.step({is: 'first', id: entry.id}), {icon_name: 'go-top-symbolic', css_classes: ['flat'], tooltip_text: 'Move to the top of the list'});
            name(up, `Move ${called(entry)} to the top`);
            row.add_suffix(up);
        }
        const onOff = new Gtk.Switch({active: entry.isOn, valign: CENTER});
        name(onOff, called(entry));
        onOff.connect('notify::active', () => onOff.active !== entry.isOn && this.step({is: 'switched', id: entry.id, isOn: onOff.active, isNow: onOff.active && this.isNow({...entry, isOn: true})}));
        row.add_suffix(onOff);
        row.connect('activated', () => this.edit(entry));
        return row;
    }

    /** Something new, or a change to something that is there already. */
    edit(entry) {
        const {owner} = this;
        const looks = [
            ...(entry && !entry.crew ? [['is', called(entry), entry]] : []),
            ...(isDressed(owner.worn) && !entry ? [['now', 'What they wear now', {everyone: owner.worn}]] : []),
            ...owner.kept.favourites.map((everyone, i) => [`saved-${i}`, `★ ${nameOf(everyone)}`, {everyone}]),
            ...Object.entries(CREWS).map(([crew, {name: label}]) => [crew, label, {crew, everyone: lookOfCrew(crew)}]),
        ];
        const isSet = (days, set) => days.length === set.length && set.every(day => days.includes(day));
        const draft = {from: 0, to: 48, days: [...DAYS.every], ...entry};
        const kinds = [['every', 'Every day'], ['week', 'Weekdays'], ['weekend', 'Weekends'], ['some', 'Some days'], ['dates', 'Dates in the year']];
        const part = HOURS.findIndex(([, from, to]) => from === draft.from && to === draft.to);
        const picked = {
            look: entry ? (entry.crew ?? 'is') : looks[0][0],
            kind: draft.dates ? 'dates' : isSet(draft.days, DAYS.every) ? 'every' : isSet(draft.days, DAYS.week) ? 'week' : isSet(draft.days, DAYS.weekend) ? 'weekend' : 'some',
            part: part === -1 ? 'other' : part,
            days: [...draft.days],
            dates: (draft.dates ?? [[12, 31], [1, 1]]).map(date => [...date]),
            from: draft.from, to: draft.to,
        };
        if (!looks.some(([id]) => id === picked.look))
            picked.look = looks[0][0];
        const theirs = () => looks.find(([id]) => id === picked.look)[2];

        const photo = paint(photoOf(theirs().everyone, 2), {margin_top: 6, margin_bottom: 14});
        const wear = picker('They wear', looks.map(([id, label]) => [id, label]), id => { picked.look = id; repaint(photo, photoOf(theirs().everyone, 2)); photo.queue_draw(); }, {enable_search: true, expression: Gtk.PropertyExpression.new(Gtk.StringObject.$gtype, null, 'string')});
        const when = picker('On', kinds, kind => { picked.kind = kind; fit(); });
        const some = new Adw.PreferencesRow({activatable: false, focusable: false});
        const days = box({spacing: 6, halign: CENTER, margin_top: 10, margin_bottom: 10}, ...WEEK.map(day => {
            const made = new Gtk.ToggleButton({label: WEEKDAYS[day].slice(0, 2), css_classes: ['circular', 'clawd-day'], active: picked.days.includes(day), tooltip_text: WEEKDAYS[day]});
            name(made, WEEKDAYS[day]);
            made.connect('toggled', () => { picked.days = made.active ? [...picked.days, day] : picked.days.filter(one => one !== day); fit(); });
            return made;
        }));
        some.child = days;
        const dates = ['From', 'To'].map((title, i) => {
            const row = new Adw.ActionRow({title});
            const month = Gtk.DropDown.new_from_strings([...MONTHS]);
            const date = Gtk.DropDown.new_from_strings(Array.from({length: 31}, (_, n) => `${n + 1}`));
            [month, date].forEach(one => { one.valign = CENTER; row.add_suffix(one); });
            [month.selected, date.selected] = picked.dates[i].map(n => n - 1);
            name(month, `${title}, month`);
            name(date, `${title}, day`);
            const read = () => {
                const m = month.selected + 1;
                picked.dates[i] = [m, Math.min(date.selected + 1, daysIn(m))];
                if (date.selected + 1 > daysIn(m))
                    date.selected = daysIn(m) - 1;
                fit();
            };
            month.connect('notify::selected', read);
            date.connect('notify::selected', read);
            return row;
        });
        const words = half => (half === 48 ? 'midnight' : said(clockOf(half)));
        const time = picker('Time', [...HOURS.map(([label], i) => [i, label]), ['other', 'Another time']], id => {
            picked.part = id;
            if (id !== 'other')
                [, picked.from, picked.to] = HOURS[id];
            else if (picked.from === 0 && picked.to === 48)
                [picked.from, picked.to] = [18, 34];
            from.tell(picked.from);
            to.tell(picked.to);
            fit();
        });
        const from = picker('From', Array.from({length: 48}, (_, half) => [half, half === 0 ? 'Midnight' : said(clockOf(half))]), half => { picked.from = half; fit(); });
        const to = picker('Until', Array.from({length: 48}, (_, half) => [half + 1, half === 47 ? 'Midnight' : words(half + 1)]), half => { picked.to = half; fit(); });

        const what = new Adw.PreferencesGroup();
        [wear, when, some, ...dates, time, from, to].forEach(row => what.add(row));
        const says = new Gtk.Label({css_classes: ['dim-label', 'caption'], wrap: true, justify: Gtk.Justification.CENTER, margin_top: 12});
        const body = box({orientation: COLUMN, margin_start: 18, margin_end: 18, margin_top: 6, margin_bottom: 22}, photo, what, says);
        const dialog = new Adw.Dialog({title: entry ? called(entry) : 'Add to the schedule', content_width: 440, content_height: 620});
        if (entry)
            body.append(button('Remove from the schedule', () => { dialog.close(); this.remove(entry); }, {css_classes: ['destructive-action', 'pill'], halign: CENTER, margin_top: 18}));
        const done = button(entry ? 'Save' : 'Add', () => { dialog.close(); this.put(made()); }, {css_classes: ['suggested-action']});
        const bar = new Adw.HeaderBar({show_end_title_buttons: false, show_start_title_buttons: false});
        bar.pack_start(button('Cancel', () => dialog.close()));
        bar.pack_end(done);
        const page = new Adw.ToolbarView({content: new Gtk.ScrolledWindow({hscrollbar_policy: Gtk.PolicyType.NEVER, child: body})});
        page.add_top_bar(bar);
        dialog.child = page;

        const made = () => {
            const {everyone, crew} = theirs();
            const isDates = picked.kind === 'dates';
            return {
                id: entry?.id ?? GLib.uuid_string_random(), isOn: entry?.isOn ?? true, everyone, ...(crew && {crew}), from: picked.from, to: picked.to,
                days: isDates ? [...DAYS.every] : picked.kind === 'some' ? [...picked.days].sort() : [...DAYS[picked.kind]], ...(isDates && {dates: picked.dates}),
            };
        };
        const fit = () => {
            some.visible = picked.kind === 'some';
            dates.forEach(row => { row.visible = picked.kind === 'dates'; });
            from.visible = to.visible = picked.part === 'other';
            const isRight = picked.kind !== 'some' || picked.days.length > 0;
            done.sensitive = isRight;
            const {from: a, to: b} = picked;
            says.label = isRight ? `${TIMES.when(made())}${b <= a ? ', into the next day' : ''}` : 'Pick at least one day';
        };
        wear.tell(picked.look);
        when.tell(picked.kind);
        time.tell(picked.part);
        from.tell(picked.from);
        to.tell(picked.to);
        fit();
        dialog.present(owner.window);
        this.dialog = dialog;
    }

    /** Away, with a way back. */
    remove(entry) {
        const {owner} = this;
        const before = owner.kept.schedule;
        this.step({is: 'gone', id: entry.id});
        owner.say(`${called(entry)} is off the schedule`, () => owner.change({schedule: before}));
    }
}
