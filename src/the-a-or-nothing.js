import gaps from "./data/gaps.json";
import { buttonsFor, fill, GAP, NOTHING } from "./gaps.js";
import { FULL_POINTS } from "./exercise-round.js";
import { playRound } from "./quick-round.js";
import { freshFirst } from "./shuffle.js";
import { note } from "./steps.js";
import { button, chosen, el, loadSaved, loadSettings, pointsText, scoreScreen, show, startScreen, store } from "./ui.js";

const SECONDS = 60;
const TOPICS = { articles: "Articles", prepositions: "Prepositions" };
const STORAGE_KEY = "the-a-or-nothing";

const saved = loadSaved(STORAGE_KEY);
const settings = loadSettings(saved, TOPICS);
const seen = new Set(saved.seen ?? []);
// One record for each choice of levels and topics, because some are harder than others.
const records = saved.records ?? {};

const recordKey = () => [...settings.levels, ...settings.topics].sort().join(" ");

function save() {
  store(STORAGE_KEY, { ...settings, seen: [...seen], records });
}

const correction = (item) => [filled(item), note(item.note)];

export const gapSource = {
  id: STORAGE_KEY,
  items: gaps,
  seen,
  save,
  intro: "Which one fits?",
  question: (item, done) =>
    question(item, {
      right: () => done(FULL_POINTS, "That's right!", [filled(item)]),
      wrong: (verdict) => done(0, verdict, [filled(item)]),
    }),
  topicOf: (item) => TOPICS[item.topic],
  solution: (item) => [filled(item)],
};

export function showStart() {
  startScreen({
    title: "The, A or Nothing",
    lead: `Fill as many gaps as you can in ${SECONDS} seconds. From the fifth right answer in a row, each one is worth double. If you miss, the clock stops while you read why.`,
    items: gaps,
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
  startRound(freshFirst(chosen(gaps, settings), seen), true);
}

// ---------- Round ----------

function filled(item) {
  const { before, word, after } = fill(item);
  return el("p", { className: "corrected" }, before, ...(word ? [el("mark", { textContent: word })] : []), after);
}

// `timed` is false when repeating mistakes: there is no clock and no record.
function startRound(items, timed) {
  playRound({ source: gapSource, items, seconds: timed ? SECONDS : 0, question, menu: showStart, finish: (round) => showScore(round, timed) });
}

function question(item, { right, wrong }) {
  const [before, after] = item.text.split(GAP);
  const gap = el("span", { className: "gap", textContent: "\u00a0" });
  const buttons = buttonsFor(item).map((option) =>
    option === NOTHING ? button("nothing", () => answer(option), "nothing") : button(option, () => answer(option)),
  );

  function answer(option) {
    buttons.forEach((b) => (b.disabled = true));
    if (!item.right.includes(option)) {
      return wrong(`Not “${option === NOTHING ? "nothing" : option}” here.`, ...correction(item));
    }
    gap.textContent = option === NOTHING ? NOTHING : fill(item, option).word;
    gap.classList.add("right");
    right();
  }

  return { nodes: [el("p", { className: "sentence quick" }, before, gap, after), el("div", { className: "options" }, ...buttons)] };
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
    missed: round.missed.map((item) => ({ topic: TOPICS[item.topic], sentence: [filled(item)], note: item.note })),
  });
}
