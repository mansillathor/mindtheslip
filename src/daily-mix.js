// Chooses the exercises of the day: first the mistakes to review, then new ones of every kind.
import { dayNumber } from "./days.js";
import { idOf } from "./review.js";
import { freshFirst, shuffle } from "./shuffle.js";

export const SIZE = 10;
// There is always something new, even with many mistakes waiting.
const MAX_REVIEWS = 6;

const usable = (source, item) => !source.usable || source.usable(item);

// How many mistakes of these games are not learnt yet.
export function countPending(sources, pending) {
  return sources.reduce((sum, source) => sum + source.items.filter((item) => pending[idOf(source, item)]).length, 0);
}

// Mistakes come back whatever their level, because the player has already met them.
export function dueToday(sources, pending, settings, today = dayNumber()) {
  return sources
    .filter((source) => settings.topics.includes(source.id))
    .flatMap((source) => source.items.filter((item) => usable(source, item)).map((item) => ({ source, item, review: true })))
    .filter(({ source, item }) => pending[idOf(source, item)]?.due <= today)
    .sort((a, b) => pending[idOf(a.source, a.item)].due - pending[idOf(b.source, b.item)].due)
    .slice(0, MAX_REVIEWS);
}

export function pickDaily(sources, pending, settings, today = dayNumber()) {
  const picked = dueToday(sources, pending, settings, today);
  const decks = shuffle(sources.filter((source) => settings.topics.includes(source.id))).map((source) => ({
    source,
    count: picked.filter((p) => p.source === source).length,
    items: freshFirst(
      source.items.filter((item) => settings.levels.includes(item.level) && usable(source, item) && !pending[idOf(source, item)]),
      source.seen,
    ),
  }));
  while (picked.length < SIZE) {
    const open = decks.filter((deck) => deck.items.length);
    if (!open.length) break;
    const deck = open.reduce((a, b) => (b.count < a.count ? b : a));
    picked.push({ source: deck.source, item: deck.items.shift() });
    deck.count += 1;
  }
  return spread(shuffle(picked));
}

// Reorders the list so that the same kind does not come twice in a row, if possible.
function spread(list) {
  const left = [...list];
  const result = [];
  const howMany = (source) => left.filter((e) => e.source === source).length;
  while (left.length) {
    const last = result.at(-1)?.source;
    const options = left.filter((e) => e.source !== last);
    const next = (options.length ? options : left).reduce((a, b) => (howMany(b.source) > howMany(a.source) ? b : a));
    left.splice(left.indexOf(next), 1);
    result.push(next);
  }
  return result;
}
