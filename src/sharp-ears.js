import sounds from "./data/sounds.json";
import { compare } from "./dictation.js";
import { FULL_POINTS, playExercises, showResults } from "./exercise-round.js";
import { freshFirst, shuffle } from "./shuffle.js";
import { canSpeak, isIrish, speak, stop, voiceLabel, voices, whenVoicesChange } from "./speech.js";
import { sameText } from "./text.js";
import { button, chosen, el, loadSaved, loadSettings, startScreen, store } from "./ui.js";

const ROUND_SIZE = 10;
const TOPICS = {
  vowels: "Vowels: ship or sheep?",
  consonants: "Consonants: berry or very?",
  grammar: "Little words: I live or I lived?",
  dictation: "Dictation",
};
const STORAGE_KEY = "sharp-ears";

const saved = loadSaved(STORAGE_KEY);
const settings = loadSettings(saved, TOPICS);
const seen = new Set(saved.seen ?? []);
let best = saved.best ?? 0;
let voice = saved.voice;

function save() {
  store(STORAGE_KEY, { ...settings, seen: [...seen], best, voice });
}

// ---------- Start screen ----------

export const soundSource = {
  id: STORAGE_KEY,
  items: sounds,
  seen,
  save,
  question,
  topicOf: (item) => TOPICS[item.topic].split(":")[0],
  solution: (item) => [
    el("p", { className: "corrected", textContent: item.text }),
    el(
      "div",
      { className: "actions" },
      ...(item.pair ?? [item.text]).map((text) => button(`▶ ${item.pair ? text : "Listen"}`, () => speak(text, { uri: voice, failed: () => {} }), "small")),
    ),
  ],
  usable: (item) => canSpeak && soundsClear(item),
};

// An Irish voice may say "three" and "tree" the same.
function soundsClear(item) {
  return !(["th-t", "dh-d"].includes(item.sound) && isIrish(voice));
}

export function showStart() {
  stop();
  startScreen({
    title: "Sharp Ears",
    lead: "Listen and choose what you hear, or write the whole sentence. Use headphones if you can.",
    items: sounds,
    unit: "exercises",
    topics: TOPICS,
    settings,
    best: () => best && `Best round: ${best}/${ROUND_SIZE * FULL_POINTS}`,
    save,
    play: newRound,
    extra: voicePicker(),
  });
}

function voicePicker() {
  const select = el("select", { className: "voices", id: "voice" });
  const message = el("p", { className: "note" });
  message.setAttribute("role", "status");
  const fill = () => {
    const list = voices();
    select.replaceChildren(...list.map((v) => el("option", { value: v.voiceURI, textContent: voiceLabel(v) })));
    if (list.some((v) => v.voiceURI === voice)) select.value = voice;
    select.hidden = !list.length;
    message.textContent = list.length ? "" : "I can't see any English voice on this device yet. Press “Test the voice” and check that it speaks English.";
  };
  select.addEventListener("change", () => {
    voice = select.value;
    save();
    test();
  });
  const test = () =>
    speak("Hello! Can you hear me? This is a ship, and that is a sheep.", {
      uri: voice,
      failed: (why) => (message.textContent = why),
    });
  fill();
  whenVoicesChange(() => select.isConnected && fill());
  const label = el("label", { textContent: "Voice", htmlFor: "voice" });
  return el("div", {}, el("h2", {}, label), el("div", { className: "actions" }, select, button("Test the voice", test)), message);
}

// ---------- Round ----------

function newRound() {
  const items = chosen(sounds, settings).filter(soundsClear);
  startRound(freshFirst(items, seen).slice(0, ROUND_SIZE).map((item) => ({ source: soundSource, item })));
}

function startRound(exercises) {
  playExercises({ exercises, menu: showStart, finish });
}

function question(item, done) {
  const said = item.pair ? shuffle(item.pair)[0] : item.text;
  const message = el("p", { className: "message", textContent: item.pair ? "Which one do you hear?" : "Write what you hear." });
  message.setAttribute("role", "status");
  const say = (text, slow = false) => speak(text, { uri: voice, slow, failed: (why) => (message.textContent = why) });
  const player = el("div", { className: "actions player" }, button("▶ Listen", () => say(said), "main"), button("▶ Slowly", () => say(said, true)));

  function finish(points, verdict, ...content) {
    // Hearing it again, now that you know what it says, is where most of the learning happens.
    const again = item.pair
      ? item.pair.map((option) => button(`▶ ${option}`, () => say(option)))
      : [button("▶ Listen again", () => say(said)), button("▶ Slowly", () => say(said, true))];
    done(points, verdict, content, [el("div", { className: "actions player" }, ...again)]);
  }

  const options = () =>
    item.pair.map((option) =>
      button(option, () => {
        const right = option === said;
        finish(right ? FULL_POINTS : 0, right ? "Sharp ears!" : `Not “${option}”.`, el("p", { className: "corrected" }, "It was ", el("mark", { textContent: said })));
      }),
    );
  const answer = item.pair
    ? el("div", { className: `options ${said.includes(" ") ? "long" : ""}` }, ...options())
    : dictation(item, message, finish);
  return { nodes: [message, player, answer], start: () => say(said) };
}

function dictation(item, message, finish) {
  const input = el("textarea", { className: "draft short", rows: 2, spellcheck: false });
  input.setAttribute("aria-label", "The sentence you hear");
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("autocorrect", "off");
  const clue = el("p", { className: "sentence clue" });
  let tries = 0;

  const marked = (words) => el("p", { className: "corrected" }, ...words.flatMap(({ text, right }) => [right ? text : el("mark", { textContent: text }), " "]));

  function check() {
    const answer = input.value.trim();
    input.focus();
    if (!answer) return;
    if (sameText(answer, item.text)) return finish(tries ? 1 : FULL_POINTS, tries ? "That's it!" : "Every word right!", el("p", { className: "corrected", textContent: item.text }));
    const words = compare(item.text, answer);
    const right = words.filter((w) => w.right).length;
    tries += 1;
    if (tries === 1) {
      message.textContent = right === words.length ? "All the words are there, but there is something extra." : `${right} of ${words.length} words. Listen again and complete the sentence.`;
      clue.textContent = words.map((w) => (w.right ? w.text : "___")).join(" ");
      return;
    }
    finish(right / words.length >= 0.75 ? 1 : 0, `${right} of ${words.length} words.`, marked(words));
  }

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    check();
  });
  return el(
    "div",
    {},
    clue,
    input,
    el(
      "div",
      { className: "actions" },
      button("Check", check, "main"),
      button("Show me", () => finish(0, "Here it is.", el("p", { className: "corrected", textContent: item.text }))),
    ),
  );
}

// ---------- Score ----------

function finish(round) {
  stop();
  const isRecord = round.results.length === ROUND_SIZE && round.score > best;
  if (isRecord) {
    best = round.score;
    save();
  }
  showResults({
    round,
    praise: ["Perfect hearing!", "Very sharp ears!", "Not bad at all.", "Your ears are warming up. Have another go!"],
    lead: isRecord ? "That's your best round." : "",
    again: newRound,
    menu: showStart,
    repeat: startRound,
  });
}
