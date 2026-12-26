import data from "./data/families.json";
import { FULL_POINTS } from "./exercise-round.js";
import { GAP, judge } from "./families.js";
import { playRound } from "./quick-round.js";
import { freshFirst } from "./shuffle.js";
import { note } from "./steps.js";
import { button, chosen, el, loadSaved, loadSettings, pointsText, scoreScreen, startScreen, store } from "./ui.js";

const SECONDS = 120;
const TOPICS = {
  nouns: "Nouns: decide → decision",
  adjectives: "Adjectives: danger → dangerous",
  negatives: "Negatives: legal → illegal",
  others: "Verbs and adverbs: wide → widen",
};
const KINDS = { noun: "Nouns", adjective: "Adjectives", verb: "Verbs", adverb: "Adverbs" };
const STORAGE_KEY = "word-families";

const saved = loadSaved(STORAGE_KEY);
const settings = loadSettings(saved, TOPICS);
const seen = new Set(saved.seen ?? []);
// One record for each choice of levels and topics, because some are harder than others.
const records = saved.records ?? {};

const recordKey = () => [...settings.levels, ...settings.topics].sort().join(" ");

function save() {
  store(STORAGE_KEY, { ...settings, seen: [...seen], records });
}

export const familySource = {
  id: STORAGE_KEY,
  items: data.items,
  seen,
  save,
  intro: "Change the word in capitals so that it fits.",
  question: (item, done) =>
    questions()(item, {
      right: (word) => done(FULL_POINTS, "That's right!", [filled(item, word), familyList(item)]),
      wrong: (verdict) => done(0, verdict, [filled(item), familyList(item)]),
    }),
  topicOf: (item) => item.base,
  solution: (item) => [filled(item), familyList(item)],
};

export function showStart() {
  startScreen({
    title: "Word Families",
    lead: `Change the word in capitals so that it fits the sentence. You have ${SECONDS / 60} minutes. From the fifth right answer in a row, each one is worth double. If you miss, the clock stops while you look at the whole family.`,
    items: data.items,
    topics: TOPICS,
    settings,
    playLabel: "Start the clock",
    best: () => records[recordKey()] && `Your record: ${pointsText(records[recordKey()])}`,
    save,
    play: newRound,
  });
}

// Missed sentences are never marked as seen, so they come back soon.
function newRound() {
  startRound(freshFirst(chosen(data.items, settings), seen), true);
}

// `timed` is false when repeating mistakes: there is no clock and no record.
function startRound(items, timed) {
  playRound({ source: familySource, items, seconds: timed ? SECONDS : 0, question: questions(), menu: showStart, finish: (round) => showScore(round, timed) });
}

function filled(item, word = item.right[0]) {
  const [before, after] = item.text.split(GAP);
  return el("p", { className: "corrected" }, before, el("mark", { textContent: word }), after);
}

function familyList(item) {
  const rows = Object.entries(KINDS).filter(([kind]) => data.families[item.base][kind].length);
  return el(
    "dl",
    { className: "family" },
    ...rows.flatMap(([kind, label]) => [el("dt", { textContent: label }), el("dd", { textContent: data.families[item.base][kind].join(", ") })]),
  );
}

// One text box for the whole round, so the phone's keyboard stays open between questions.
function questions() {
  const base = el("p", { className: "base" });
  const sentence = el("p", { className: "sentence quick" });
  const input = el("input", { className: "fix", type: "text", autocomplete: "off", spellcheck: false, enterKeyHint: "go" });
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocorrect", "off");
  const hint = el("p", { className: "hint" });
  hint.setAttribute("role", "status");
  const form = el("form", {}, input, hint);
  const node = el("div", {}, base, sentence, form);
  let current;

  form.append(
    el("div", { className: "actions" }, el("button", { type: "submit", className: "main", textContent: "Check" }), skipButton()),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    current?.check(input.value);
  });

  function skipButton() {
    const skip = button("I don't know", () => current?.miss("Now you know it."));
    skip.type = "button";
    return skip;
  }

  return (item, { right, wrong }) => {
    const [before, after] = item.text.split(GAP);
    const gap = el("span", { className: "gap", textContent: "\u00a0" });
    let retried = false;

    base.textContent = item.base.toUpperCase();
    sentence.replaceChildren(before, gap, after);
    input.value = "";
    input.setAttribute("aria-label", `The word that fits, made from ${item.base}`);
    hint.textContent = "";

    function miss(verdict) {
      current = null;
      wrong(verdict, filled(item), note(item.note), familyList(item));
    }

    function check(answer) {
      const written = answer.trim();
      if (!written) return;
      const result = judge(item, data.families[item.base], written);
      if (result === "right") {
        current = null;
        const word = item.right.find((r) => r.toLowerCase() === written.toLowerCase()) ?? item.right[0];
        gap.textContent = word;
        gap.classList.add("right");
        return right(word);
      }
      if (result === "spelling" && !retried) {
        retried = true;
        hint.textContent = "So close! Check the spelling.";
        return;
      }
      miss(result === "family" ? `“${written}” belongs to the family, but it doesn't fit here.` : `Not “${written}”.`);
    }

    current = { check, miss };
    return { nodes: [node], start: () => input.focus() };
  };
}

// ---------- Score ----------

function showScore(round, timed) {
  const isRecord = timed && round.points > (records[recordKey()] ?? 0);
  if (isRecord) records[recordKey()] = round.points;
  save();

  const total = round.right + round.missed.length;
  scoreScreen({
    title: timed ? pointsText(round.points) : `${round.right}/${total}`,
    lead: `${isRecord ? "That's your new record! " : ""}${round.right} right out of ${total}. Longest streak: ${round.longest}.`,
    again: newRound,
    menu: showStart,
    repeat: () => startRound(round.missed, false),
    missed: round.missed.map((item) => ({ topic: item.base, sentence: familySource.solution(item), note: item.note })),
  });
}
