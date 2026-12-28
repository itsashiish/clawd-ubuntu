/** What is kept between sessions: outfits, favourites and switches, in one small file in the home folder. */
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

import {everyoneFrom, favouritesFrom, isStand, NOBODY} from './clawd.js';

export const SETTINGS_DIR = GLib.build_filenamev([GLib.get_user_config_dir(), 'clawd-chat']);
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

/** Only what makes sense, whatever is in the file. */
export function readSettings() {
    GLib.mkdir_with_parents(SETTINGS_DIR, 0o700);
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
    };
}
/** Never longer than that, whatever the clock or the file says. */
export const HOUR = 3600_000;
export const isHidden = ({hiddenUntil}, at = Date.now()) => at < hiddenUntil && hiddenUntil - at <= HOUR;

export function writeSettings(settings) {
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
