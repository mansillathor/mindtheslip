// Rules of the rewriting game: reading the answer patterns and marking what the player writes.
import { readings } from "./text.js";

export const GAP = "___";

// Splits on a separator, but not inside brackets.
function split(text, separator) {
  const parts = [""];
  let depth = 0;
  for (const char of text) {
    if ("([".includes(char)) depth += 1;
    if (")]".includes(char)) depth -= 1;
    if (char === separator && !depth) parts.push("");
    else parts[parts.length - 1] += char;
  }
  return parts;
}

// "have (worked/been working) [here]" → every phrase it stands for. (a/b) is a choice, [x] is optional.
export function expand(pattern) {
  const open = pattern.search(/[([]/);
  if (open < 0) return [pattern.replace(/\s+/g, " ").trim()];
  let close = open;
  for (let depth = 0; close < pattern.length; close++) {
    if ("([".includes(pattern[close])) depth += 1;
    if (")]".includes(pattern[close]) && --depth === 0) break;
  }
  const choices = split(pattern.slice(open + 1, close), "/");
  if (pattern[open] === "[") choices.unshift("");
  return choices.flatMap((choice) => expand(pattern.slice(0, open) + choice + pattern.slice(close + 1)));
}

const halves = (answers) => answers.split(";").map((answer) => answer.split("+").map(expand));

export function accepted(item) {
  return halves(item.answers).flatMap(([start, end]) => start.flatMap((a) => end.map((b) => `${a} ${b}`)));
}

export function wordLimit(item) {
  return item.level === "C1" ? 6 : 5;
}

// As in the exam, a contraction counts as two words.
export function countWords(text) {
  return Math.min(...readings(text).map((form) => form.split(" ").filter(Boolean).length));
}

// "shouldn't" does contain SHOULD, but "he'd" does not contain WOULD: the word has to be written.
export function usesKey(item, answer) {
  const words = answer.toLowerCase().replace(/[‘’´`]/g, "'").replace(/[.,;:!?"-]/g, " ").split(/\s+/);
  return words.some((word) => word.replace(/n't$|'.*$/, "") === item.key.toLowerCase());
}

// Which halves of the answer are right. `match` is the accepted wording, if there is one.
export function mark(item, answer) {
  const forms = readings(answer);
  const all = accepted(item).find((text) => readings(text).some((form) => forms.includes(form)));
  if (all) return { match: all, start: true, end: true };
  const some = (phrases, test) => phrases.some((p) => readings(p).some((r) => forms.some((form) => test(` ${form} `, ` ${r} `))));
  const options = halves(item.answers);
  return {
    match: null,
    start: options.some(([start]) => some(start, (form, r) => form.startsWith(r))),
    end: options.some(([, end]) => some(end, (form, r) => form.endsWith(r))),
  };
}
