// The mistakes of every game, and the day each one has to be asked again.
import { dayNumber } from "./days.js";
import { loadSaved, store } from "./ui.js";

const STORAGE_KEY = "review";
// Days to wait after a mistake, and after each right answer. After the last one, it is learnt.
const WAITS = [1, 3, 7, 21];

export const idOf = (source, item) => `${source.id}|${item.text}`;

export function missed(source, item, today = dayNumber()) {
  const list = loadSaved(STORAGE_KEY);
  list[idOf(source, item)] = { step: 0, due: today + WAITS[0] };
  store(STORAGE_KEY, list);
}

// Answering well before the day does not count: remembering it later is what matters.
export function passed(source, item, today = dayNumber()) {
  const list = loadSaved(STORAGE_KEY);
  const id = idOf(source, item);
  if (!list[id] || list[id].due > today) return;
  const step = list[id].step + 1;
  if (step === WAITS.length) delete list[id];
  else list[id] = { step, due: today + WAITS[step] };
  store(STORAGE_KEY, list);
}

// Every mistake that is not learnt yet: { id: { step, due } }.
export function pending() {
  return loadSaved(STORAGE_KEY);
}
