// Rules of the gap game: the options and the finished sentence.
import { shuffle } from "./shuffle.js";

export const GAP = "___";
export const NOTHING = "–";

// Articles keep a fixed order, because the player learns where each button is.
export function buttonsFor(item) {
  return item.topic === "articles" ? item.options : shuffle(item.options);
}

// The three pieces of the finished sentence, with its capital letter and no double spaces.
export function fill(item, word = item.right[0]) {
  let [before, after] = item.text.split(GAP);
  const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  if (word !== NOTHING) return { before, word: before ? word : capital(word), after };
  after = after.trimStart();
  if (!before) after = capital(after);
  if (/^[?.,!]/.test(after)) before = before.trimEnd();
  return { before, word: "", after };
}
