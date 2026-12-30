/** Small things that the pages of Clawd's window are made of. */
import Adw from 'gi://Adw?version=1';
import Gtk from 'gi://Gtk?version=4.0';

export const COLUMN = Gtk.Orientation.VERTICAL;
export const ROW = Gtk.Orientation.HORIZONTAL;
export const {CENTER, END, FILL, START} = Gtk.Align;
export const box = (props, ...children) => {
    const made = new Gtk.Box(props);
    children.forEach(child => made.append(child));
    return made;
};
/** What a screen reader calls it. */
export const name = (widget, label) => widget.update_property([Gtk.AccessibleProperty.LABEL], [label]);
export const turnOn = (widget, isOn, style = 'clawd-on') => (isOn ? widget.add_css_class(style) : widget.remove_css_class(style));
/** Two or more to choose one from. */
export const choice = (label, options, isNow, choose, props = {}) => {
    const made = new Adw.ToggleGroup({valign: CENTER, homogeneous: true, can_shrink: false, css_classes: ['round'], ...props});
    options.forEach(([id, title]) => made.add(new Adw.Toggle({name: String(id), label: title})));
    made.active_name = String(isNow());
    made.connect('notify::active-name', () => made.active_name !== String(isNow()) && choose(made.active_name));
    name(made, label);
    return made;
};
/** A row that opens a list to pick one from. `options` are [value, words], and `is` compares two values. */
export const picker = (title, options, choose, props = {}) => {
    const made = new Adw.ComboRow({title, model: Gtk.StringList.new(options.map(([, words]) => words)), ...props});
    let isTelling = true;
    made.tell = value => {
        isTelling = false;
        made.selected = Math.max(0, options.findIndex(([one]) => JSON.stringify(one) === JSON.stringify(value)));
        isTelling = true;
    };
    made.connect('notify::selected', () => isTelling && options[made.selected] && choose(options[made.selected][0]));
    return made;
};
export const button = (label, press, props = {}) => {
    const made = new Gtk.Button({label, valign: CENTER, ...props});
    made.connect('clicked', press);
    return made;
};
