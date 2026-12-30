/** What is kept between sessions: outfits, favourites, switches and what is scheduled, in one small file in the home folder, and costumes of one's own in a folder beside it. */
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {dialsFrom, everyoneFrom, favouritesFrom, hang, isStand, isTwelve, MOST_TEXT, movesFrom, NOBODY, PLANS} from './clawd.js';

export const SETTINGS_DIR = GLib.build_filenamev([GLib.get_user_config_dir(), 'clawd-chat']);
/** One file for each costume or team that somebody made, or had Claude make. */
export const COSTUMES_DIR = GLib.build_filenamev([SETTINGS_DIR, 'costumes']);
const FILE = GLib.build_filenamev([SETTINGS_DIR, 'wardrobe.json']);
// Apart from the wardrobe's file, so that neither writes over the other.
const ARRIVAL = GLib.build_filenamev([GLib.get_user_cache_dir(), 'clawd-chat-arrival']);
const HELLO = GLib.build_filenamev([GLib.get_user_cache_dir(), 'clawd-chat-hello']);
export const SIZES = [1, 2, 3];

const read = path => {
    try {
        return JSON.parse(new TextDecoder().decode(GLib.file_get_contents(path)[1]));
    } catch {
        return null;
    }
};

// ---- Costumes of one's own ----

/** So many files are looked at, by their names. */
const MOST_FILES = 100;
/** What is in one of them, if it is a file of a size that makes sense. Nobody has to have a link followed to somewhere else. */
export const textIn = file => {
    try {
        const info = file.query_info('standard::type,standard::size', Gio.FileQueryInfoFlags.NOFOLLOW_SYMLINKS, null);
        if (info.get_file_type() !== Gio.FileType.REGULAR || info.get_size() > MOST_TEXT * 4)
            return null;
        return new TextDecoder().decode(file.load_contents(null)[1]);
    } catch {
        return null;
    }
};
let hungAs = null;
/** Hangs up what is in the folder, if anything there has changed. They are only read, and nothing in them is ever run. */
export function readCostumes() {
    const found = [];
    try {
        const files = Gio.File.new_for_path(COSTUMES_DIR).enumerate_children('standard::name,standard::size,standard::type,time::modified,time::modified-usec', Gio.FileQueryInfoFlags.NOFOLLOW_SYMLINKS, null);
        for (let info = files.next_file(null); info !== null; info = files.next_file(null)) {
            if (/^[^.].*\.json$/i.test(info.get_name()) && info.get_file_type() !== Gio.FileType.DIRECTORY)
                found.push({name: info.get_name(), as: `${info.get_size()}.${info.get_attribute_uint64('time::modified')}.${info.get_attribute_uint32('time::modified-usec')}`});
        }
        files.close(null);
    } catch {
        // Nobody has to have any.
    }
    found.sort((a, b) => (a.name < b.name ? -1 : 1)).splice(MOST_FILES);
    const as = JSON.stringify(found);
    if (as === hungAs)
        return false;
    hungAs = as;
    hang(found.map(({name}) => ({name, text: textIn(Gio.File.new_for_path(`${COSTUMES_DIR}/${name}`))})));
    return true;
}

// ---- Everything else ----

const look = Gio.Settings.new('org.gnome.desktop.interface');
/** Only what makes sense, whatever is in the file. */
export function readSettings() {
    GLib.mkdir_with_parents(SETTINGS_DIR, 0o700);
    // First of all, since an outfit or something scheduled may be made of them.
    readCostumes();
    isTwelve.is = look.get_string('clock-format') === '12h';
    const kept = Object(read(FILE));
    const flag = (name, usual) => (typeof kept[name] === 'boolean' ? kept[name] : usual);
    return {
        outfit: kept.outfit ? everyoneFrom(kept.outfit) : NOBODY,
        favourites: favouritesFrom(kept.favourites),
        topics: flag('topics', true),
        topicsOver: flag('topicsOver', false),
        minis: flag('minis', true),
        company: flag('company', false),
        size: SIZES.includes(kept.size) ? kept.size : 2,
        /** At which end of the message box he stands, or in its centre. */
        stand: isStand(kept.stand) ? kept.stand : 'right',
        /** When he may show himself again, in milliseconds, after he was asked to stay away for a while. */
        hiddenUntil: Number.isFinite(kept.hiddenUntil) ? kept.hiddenUntil : 0,
        /** What he may do of all he can, and how often. */
        moves: movesFrom(kept.moves),
        dials: dialsFrom(kept.dials),
        /** What is scheduled, as it is kept, and what is made of that. */
        schedule: Object(kept.schedule),
        plan: PLANS.timetableFrom(kept.schedule),
        isTwelve: isTwelve.is,
    };
}
/** Never longer than that, whatever the clock or the file says. */
export const HOUR = 3600_000;
export const isHidden = ({hiddenUntil}, at = Date.now()) => at < hiddenUntil && hiddenUntil - at <= HOUR;

export function writeSettings({plan, isTwelve: _, ...settings}) {
    GLib.mkdir_with_parents(SETTINGS_DIR, 0o700);
    // Written beside it and then put in its place, so that it is never half there.
    Gio.File.new_for_path(FILE).replace_contents(JSON.stringify(settings, null, 2), null, false, Gio.FileCreateFlags.REPLACE_DESTINATION, null);
}

export const readArrival = () => read(ARRIVAL);
export function writeArrival(which) {
    try {
        GLib.file_set_contents(ARRIVAL, String(which));
    } catch {
        // He may then turn up the same way twice.
    }
}

/** Whether someone who has never been in the wardrobe is still to be told how to get there. Says yes only once. */
export function isFirstHello() {
    if (GLib.file_test(FILE, GLib.FileTest.EXISTS) || GLib.file_test(HELLO, GLib.FileTest.EXISTS))
        return false;
    try {
        return GLib.file_set_contents(HELLO, '');
    } catch {
        // It could not be written down, and saying it each time would be worse than not at all.
        return false;
    }
}
