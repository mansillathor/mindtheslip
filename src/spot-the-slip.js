import slips from "./data/slips.json";
import { FULL_POINTS, playExercises, showResults } from "./exercise-round.js";
import { parseSlip, isAccepted, pickRound } from "./slips.js";
import { sameText } from "./text.js";
import { chosen, el, loadSaved, loadSettings, startScreen, store } from "./ui.js";

const ROUND_SIZE = 10;
const TOPICS = {
  articles: "Articles",
  prepositions: "Prepositions",
  order: "Subject and word order",
  tenses: "Tenses",
  patterns: "Gerunds and infinitives",
  words: "Word choice and false friends",
  nouns: "Nouns, quantity and agreement",
  conditionals: "Conditionals and modals",
  clauses: "Passive, reported speech and relatives",
};
const STORAGE_KEY = "spot-the-slip";

const saved = loadSaved(STORAGE_KEY);
const settings = loadSettings(saved, TOPICS);
const seen = new Set(saved.seen ?? []);
let best = saved.best ?? 0;

function save() {
  store(STORAGE_KEY, { ...settings, seen: [...seen], best });
}

export const slipSource = {
  id: STORAGE_KEY,
  items: slips,
  seen,
  save,
  question,
  topicOf: (item) => TOPICS[item.topic],
  solution: (item) => [correctedSentence(item)],
};

export function showStart() {
  startScreen({
    title: "Spot the Slip!",
    lead: "Tap the words that are wrong, then fix them. Careful: some sentences are perfectly correct.",
    items: slips,
    topics: TOPICS,
    settings,
    best: () => best && `Best round: ${best}/${ROUND_SIZE * FULL_POINTS}`,
    save,
    play: newRound,
  });
}

function newRound() {
  startRound(pickRound(chosen(slips, settings), ROUND_SIZE, seen).map((item) => ({ source: slipSource, item })));
}

// ---------- Round ----------

function startRound(exercises) {
  playExercises({ exercises, menu: showStart, finish });
}

function correctedSentence(item, fix = item.fixes[0]) {
  const { before, after } = parseSlip(item);
  return el("p", { className: "corrected" }, before, ...(fix ? [el("mark", { textContent: fix })] : []), after);
}

function question(item, done) {
  const { words, before, slip, after } = parseSlip(item);
  const hasSlip = item.fixes.length > 0;
  let points = 0;
  let missedOnce = false;

  const message = el("p", { className: "message", textContent: "Is there a slip in this sentence?" });
  message.setAttribute("role", "status");
  const sentence = el("p", { className: "sentence" });
  const actions = el("div", { className: "actions" });

  const wordButtons = words.map((word) => {
    const button = el("button", { className: "word", textContent: word.text });
    button.addEventListener("click", () => tapWord(word, button));
    return button;
  });
  wordButtons.forEach((button) => sentence.append(button, " "));

  const correctButton = el("button", { textContent: "It's correct" });
  correctButton.addEventListener("click", sayCorrect);
  actions.append(correctButton);

  function tapWord(word, button) {
    if (!hasSlip) return finish(false, "No slip this time: the sentence was correct.");
    if (word.wrong) {
      if (!missedOnce) points += 1;
      return askForFix();
    }
    button.classList.add("miss");
    button.disabled = true;
    secondChance("That part is fine. One more try!");
  }

  function sayCorrect() {
    if (!hasSlip) {
      points = FULL_POINTS;
      return finish(true, "Yes, it's correct!");
    }
    correctButton.disabled = true;
    secondChance("There is a slip here. One more try!");
  }

  function secondChance(text) {
    if (missedOnce) return askForFix("Here is the slip. Can you fix it?");
    missedOnce = true;
    message.textContent = text;
  }

  function askForFix(text = missedOnce ? "Found it! Now fix it." : "Well spotted! Now fix it.") {
    message.textContent = text;
    let retried = false;

    const input = el("input", { type: "text", value: slip, className: "fix", autocomplete: "off", spellcheck: false });
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("aria-label", "Your correction");
    input.style.width = `${Math.max(slip.length + 4, 10)}ch`;
    input.addEventListener("input", () => {
      input.style.width = `${Math.max(input.value.length + 2, slip.length + 4, 10)}ch`;
    });

    const form = el("form", { className: "actions" });
    form.append(el("button", { className: "main", textContent: "Check" }));
    form.id = "fix-form";
    input.setAttribute("form", form.id);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (isAccepted(item, input.value)) {
        if (!retried) points += 1;
        return finish(points === FULL_POINTS, retried ? "That's it!" : "Fixed!", input.value.trim());
      }
      if (retried) return finish(false, "Not quite.");
      if (sameText(input.value, slip)) {
        message.textContent = "Change something first.";
        return;
      }
      retried = true;
      message.textContent = "Not quite. One more try!";
      input.focus();
    });

    sentence.replaceChildren(before, input, after);
    actions.replaceWith(form);
    input.focus();
    input.setSelectionRange(slip.length, slip.length);
  }

  function finish(perfect, text, answer) {
    // Shows the player's own wording when it was right, and the model answer otherwise.
    const typed = answer && item.fixes.find((fix) => sameText(fix, answer));
    done(perfect ? FULL_POINTS : points, text, [
      ...(hasSlip ? [el("p", { className: "original" }, before, el("s", { textContent: slip }), after)] : []),
      correctedSentence(item, typed),
    ]);
  }

  return { nodes: [message, sentence, actions] };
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
    praise: ["Perfect round!", "Great eye!", "Not bad at all.", "Good practice. Have another go!"],
    lead: isRecord ? "That's your best round." : "",
    again: newRound,
    menu: showStart,
    repeat: startRound,
  });
}
