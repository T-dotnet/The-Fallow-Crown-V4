// The battles this company could be preparing for, by their address name.
// The Kiln Steps and the Act IV village contract share one, so the book the
// room belongs to decides.
import {chapters} from '/shrine/chronicle.mjs';
import {northernChapters} from '/shrine/winter-story.mjs';
import {chapters as city} from '/varda/story.mjs';
import {chapters as works,contracts} from '/lantern/story.mjs';
export const all=nav=>Object.fromEntries((nav.early?[...chapters,...northernChapters]:nav.late?[...works,...contracts]:city).map(c=>[c.id,c]));
