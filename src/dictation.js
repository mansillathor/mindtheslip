// Compares a dictation with what the player wrote, word by word.
import { readings } from "./text.js";

// For each word of the sentence: { text, right }. Contractions and full forms count as the same.
export function compare(sentence, answer) {
  const target = sentence.split(" ");
  const forms = target.map((word) => readings(word).map((form) => form.split(" ")));
  const marks = readings(answer).map((form) => align(forms, form.split(" ").filter(Boolean)));
  const best = marks.reduce((a, b) => (count(b) > count(a) ? b : a));
  return target.map((text, i) => ({ text, right: best[i] }));
}

const count = (list) => list.filter(Boolean).length;

// The longest list of words that appear in both texts in the same order.
function align(forms, words) {
  const memo = new Map();
  const solve = (i, j) => {
    if (i === forms.length) return [];
    const key = i * 1000 + j;
    if (memo.has(key)) return memo.get(key);
    let best = [false, ...solve(i + 1, j)];
    for (let start = j; start < words.length; start++) {
      const form = forms[i].find((f) => f.every((word, k) => words[start + k] === word));
      if (!form) continue;
      const option = [true, ...solve(i + 1, start + form.length)];
      if (count(option) > count(best)) best = option;
      break;
    }
    memo.set(key, best);
    return best;
  };
  return solve(0, 0);
}
