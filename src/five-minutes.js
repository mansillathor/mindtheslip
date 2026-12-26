import { afterPlaying, currentStreak, dayNumber } from "./days.js";
import { countPending, pickDaily } from "./daily-mix.js";
import { FULL_POINTS, playExercises, showResults } from "./exercise-round.js";
import { refreshReminder, reminderPicker } from "./reminder.js";
import { pending } from "./review.js";
import { rewriteSource } from "./say-it-another-way.js";
import { soundSource } from "./sharp-ears.js";
import { stop } from "./speech.js";
import { slipSource } from "./spot-the-slip.js";
import { gapSource } from "./the-a-or-nothing.js";
import { el, loadSaved, loadSettings, startScreen, store } from "./ui.js";
import { familySource } from "./word-families.js";

const SOURCES = [slipSource, gapSource, rewriteSource, soundSource, familySource];
const KINDS = {
  [slipSource.id]: "Find the slip",
  [gapSource.id]: "Articles and prepositions",
  [rewriteSource.id]: "Say it another way",
  [soundSource.id]: "Listening (with sound)",
  [familySource.id]: "Word families",
};
const STORAGE_KEY = "five-minutes";

const saved = loadSaved(STORAGE_KEY);
const settings = loadSettings(saved, KINDS);
let habit = { last: saved.last, streak: saved.streak };
// The day shown on the start screen, or nothing when another screen is open.
let startDay = null;

const allExercises = SOURCES.flatMap((source) => source.items.map(({ level }) => ({ level, topic: source.id })));

// Another tab may have played since this one was opened.
function refreshHabit() {
  const { last, streak } = loadSaved(STORAGE_KEY);
  if (last >= (habit.last ?? 0)) habit = { last, streak };
}

function save() {
  store(STORAGE_KEY, { ...settings, ...habit });
}

const inARow = (days) => (days === 1 ? "Day 1 of your streak" : `${days} days in a row`);

function plan() {
  const exercises = pickDaily(SOURCES, pending(), settings);
  const reviews = exercises.filter((e) => e.review).length;
  if (!exercises.length) return "Nothing left for today with these topics. Tick another one.";
  if (!reviews) return `${exercises.length} exercises, with no mistakes to review today.`;
  return `${exercises.length} exercises: ${reviews} ${reviews === 1 ? "mistake" : "mistakes"} to review and ${exercises.length - reviews} more.`;
}

export function showStart() {
  stop();
  refreshHabit();
  startDay = dayNumber();
  const doneToday = habit.last === startDay;
  const waiting = countPending(SOURCES, pending());
  startScreen({
    title: "Five Minutes a Day",
    lead: doneToday
      ? "You've done today's exercises. Come back tomorrow, or do an extra round now."
      : "Ten exercises from five of the games. What you get wrong, here or in those games, comes back another day, and again after 3, 7 and 21 days, until you know it.",
    items: allExercises,
    topics: KINDS,
    settings,
    playLabel: doneToday ? "Extra round" : "Start",
    describe: plan,
    best: () => currentStreak(habit) && inARow(currentStreak(habit)),
    save,
    play: newRound,
    extra: el("div", {}, ...reminderPicker(), ...(waiting ? [el("p", { className: "count", textContent: `Mistakes you are still learning: ${waiting}` })] : [])),
  });
}

function newRound() {
  const exercises = pickDaily(SOURCES, pending(), settings);
  if (exercises.length) startRound(exercises, true);
  else showStart();
}

// `daily` is false when repeating mistakes, which does not count as the day's round.
function startRound(exercises, daily = false) {
  startDay = null;
  playExercises({ exercises, menu: showStart, mixed: true, finish: (round) => finish(round, daily) });
}

function finish(round, daily) {
  stop();
  if (daily) {
    refreshHabit();
    habit = afterPlaying(habit);
    save();
    refreshReminder();
  }
  const missed = round.results.some((r) => r.points < FULL_POINTS);
  showResults({
    round,
    praise: ["Perfect!", "Very good!", "Well done.", "Good practice."],
    lead: `${daily ? `${inARow(habit.streak)}. ` : ""}${missed ? "Your mistakes will come back another day." : ""}`,
    again: newRound,
    againLabel: "Extra round",
    menu: showStart,
    repeat: (exercises) => startRound(exercises),
  });
}

// A phone can keep the page open for days: the start screen has to show today's plan.
document.addEventListener("visibilitychange", () => {
  const onScreen = location.hash === `#${STORAGE_KEY}` && startDay !== null;
  if (!document.hidden && onScreen && startDay !== dayNumber()) showStart();
});
