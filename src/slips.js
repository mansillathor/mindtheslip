// Game rules: choosing sentences, finding the tapped word and checking the correction.
import { freshFirst, shuffle } from "./shuffle.js";
import { sameText } from "./text.js";

// Splits "I [listen music] a lot." into words, marking the ones inside the mistake.
export function parseSlip(item) {
  const start = item.text.indexOf("[");
  if (start < 0) {
    return { words: item.text.split(" ").map((text) => ({ text, wrong: false })), before: item.text, slip: "", after: "" };
  }
  const end = item.text.indexOf("]");
  const before = item.text.slice(0, start);
  const slip = item.text.slice(start + 1, end);
  const after = item.text.slice(end + 1);
  const plain = before + slip + after;
  const words = [...plain.matchAll(/\S+/g)].map((match) => ({
    text: match[0],
    wrong: match.index < start + slip.length && match.index + match[0].length > start,
  }));
  return { words, before, slip, after };
}

export function isAccepted(item, answer) {
  return item.fixes.some((fix) => sameText(fix, answer));
}

const CORRECT_SHARE = 0.25;

// Picks a round. Sentences not seen yet go first; about a quarter are correct ones.
export function pickRound(items, size, seen = new Set()) {
  const wrong = freshFirst(items.filter((i) => i.fixes.length), seen);
  const right = freshFirst(items.filter((i) => !i.fixes.length), seen);
  const total = Math.min(size, items.length);
  // The share varies a little, so the number of correct ones cannot be guessed.
  const wanted = Math.round(total * CORRECT_SHARE + Math.random() * 3 - 1.5);
  const rightCount = Math.min(right.length, Math.max(wanted, total - wrong.length, 0));
  return shuffle([...right.slice(0, rightCount), ...wrong.slice(0, total - rightCount)]);
}
