import rewrites from "./data/rewrites.json";
import { FULL_POINTS, playExercises, showResults } from "./exercise-round.js";
import { accepted, countWords, GAP, mark, usesKey, wordLimit } from "./rewrites.js";
import { freshFirst } from "./shuffle.js";
import { button, chosen, el, loadSaved, loadSettings, startScreen, store } from "./ui.js";

const ROUND_SIZE = 8;
const TOPICS = {
  tenses: "Tenses",
  passive: "Passive",
  reported: "Reported speech",
  conditionals: "Conditionals and wishes",
  modals: "Modals",
  comparisons: "Comparisons",
  patterns: "Gerunds and infinitives",
  linkers: "Linkers",
  phrasal: "Phrasal verbs and idioms",
};
const STORAGE_KEY = "say-it-another-way";

const saved = loadSaved(STORAGE_KEY);
const settings = loadSettings(saved, TOPICS);
const seen = new Set(saved.seen ?? []);
let best = saved.best ?? 0;

function save() {
  store(STORAGE_KEY, { ...settings, seen: [...seen], best });
}

export const rewriteSource = {
  id: STORAGE_KEY,
  items: rewrites,
  seen,
  save,
  intro: "Complete the second sentence so that it means the same as the first.",
  question,
  topicOf: (item) => TOPICS[item.topic],
  solution: (item) => [el("p", { className: "original", textContent: item.text }), finished(item)],
};

export function showStart() {
  startScreen({
    title: "Say It Another Way",
    lead: "Complete the second sentence so that it means the same as the first. Use the key word, without changing it.",
    items: rewrites,
    topics: TOPICS,
    settings,
    best: () => best && `Best round: ${best}/${ROUND_SIZE * FULL_POINTS}`,
    save,
    play: newRound,
  });
}

function newRound() {
  startRound(freshFirst(chosen(rewrites, settings), seen).slice(0, ROUND_SIZE).map((item) => ({ source: rewriteSource, item })));
}

function startRound(exercises) {
  playExercises({ exercises, menu: showStart, finish });
}

function finished(item, answer = accepted(item)[0]) {
  const [before, after] = item.second.split(GAP);
  const text = before ? answer : answer.charAt(0).toUpperCase() + answer.slice(1);
  return el("p", { className: "corrected" }, before, el("mark", { textContent: text }), after);
}

function hint({ start, end }) {
  if (start && end) return "Nearly! Check the middle.";
  if (start) return "The beginning is right. Check the rest.";
  if (end) return "The end is right. Check the beginning.";
  return "Not quite. One more try!";
}

// ---------- Round ----------

function question(item, done) {
  const [before, after] = item.second.split(GAP);
  const limit = wordLimit(item);
  let tries = 0;
  let halfRight = false;

  const input = el("input", { type: "text", className: "fix", autocomplete: "off", spellcheck: false });
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocorrect", "off");
  input.setAttribute("aria-label", "The missing words");
  const fit = () => (input.style.width = `${Math.max(input.value.length + 3, 14)}ch`);
  input.addEventListener("input", fit);
  fit();

  const message = el("p", {
    className: "message rule",
    textContent: `Write 2 to ${limit} words, including ${item.key}. Contractions count as two.`,
  });
  message.setAttribute("role", "status");

  const giveUp = button("Show me", () => finish(halfRight ? 1 : 0, "Here it is."));
  giveUp.type = "button";
  const form = el(
    "form",
    {},
    el("p", { className: "sentence rewrite" }, before, input, after),
    message,
    el("div", { className: "actions" }, el("button", { className: "main", textContent: "Check" }), giveUp),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    check(input.value.trim());
  });

  function check(answer) {
    input.focus();
    if (!answer) return;
    const result = mark(item, answer);
    // Breaking the rules of the exercise does not use up a try.
    if (!usesKey(item, answer)) return (message.textContent = `Use the word ${item.key} exactly as it is.`);
    if (countWords(answer) > limit) {
      return (message.textContent = result.match
        ? `Good English, but the limit is ${limit} words. Can you say it with fewer?`
        : `Too many words: the limit is ${limit}, and contractions count as two.`);
    }
    // The player's own wording is shown: any accepted answer is as good as the model.
    if (result.match) return finish(tries ? 1 : FULL_POINTS, tries ? "That's it!" : "Perfect!", answer);
    halfRight ||= result.start || result.end;
    tries += 1;
    if (tries === 1) return (message.textContent = hint(result));
    finish(halfRight ? 1 : 0, halfRight ? "Half right." : "Not quite.", null, answer);
  }

  function finish(points, text, right, wrong) {
    done(points, text, [
      el("p", { className: "original", textContent: item.text }),
      ...(wrong ? [el("p", { className: "original" }, "You wrote: ", el("s", { textContent: wrong }))] : []),
      finished(item, right ?? undefined),
    ]);
  }

  return {
    nodes: [el("p", { className: "first", textContent: item.text }), el("p", { className: "key", textContent: item.key }), form],
    start: () => input.focus(),
  };
}

// ---------- Score ----------

function finish(round) {
  const isRecord = round.results.length === ROUND_SIZE && round.score > best;
  if (isRecord) {
    best = round.score;
    save();
  }
  showResults({
    round,
    praise: ["Perfect round!", "Very good!", "Not bad at all.", "These are hard. Have another go!"],
    lead: isRecord ? "That's your best round." : "",
    again: newRound,
    menu: showStart,
    repeat: startRound,
  });
}
