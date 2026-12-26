import "./style.css";
import { el, show } from "./ui.js";
import { showStart as crossword } from "./crossword-game.js";
import { installOption, startOffline } from "./install.js";
import { isApp } from "./native.js";
import { showStart as spotTheSlip } from "./spot-the-slip.js";
import { showStart as theAOrNothing } from "./the-a-or-nothing.js";
import { showStart as sayItAnotherWay } from "./say-it-another-way.js";
import { showStart as unsolvedCase } from "./unsolved-case.js";
import { showStart as writingWorkshop } from "./writing-workshop.js";
import { showStart as sharpEars } from "./sharp-ears.js";
import { showStart as wordFamilies } from "./word-families.js";
import { showStart as fiveMinutes } from "./five-minutes.js";

const GAMES = [
  {
    id: "five-minutes",
    title: "Five Minutes a Day",
    text: "Ten quick exercises from five of the games. Your mistakes come back until you know them.",
    level: "B1–C1",
    play: fiveMinutes,
  },
  {
    id: "crossword",
    title: "English Crossword!",
    text: "Thousands of words from B1 to C1, sorted by topic.",
    level: "B1–C1",
    play: crossword,
  },
  {
    id: "spot-the-slip",
    title: "Spot the Slip!",
    text: "Find the mistake in the sentence and fix it.",
    level: "B1–C1",
    play: spotTheSlip,
  },
  {
    id: "the-a-or-nothing",
    title: "The, A or Nothing",
    text: "60 seconds of articles and prepositions. How many can you get?",
    level: "B1–C1",
    play: theAOrNothing,
  },
  {
    id: "say-it-another-way",
    title: "Say It Another Way",
    text: "Rewrite the sentence with the key word, as in many English exams.",
    level: "B1–C1",
    play: sayItAnotherWay,
  },
  {
    id: "unsolved-case",
    title: "The Unsolved Case",
    text: "Read the story, follow the clues and find out who did it.",
    level: "B1–C1",
    play: unsolvedCase,
  },
  {
    id: "writing-workshop",
    title: "Writing Workshop",
    text: "Plan, improve and write emails, essays and reviews, step by step.",
    level: "B1–C1",
    play: writingWorkshop,
  },
  {
    id: "sharp-ears",
    title: "Sharp Ears",
    text: "Ship or sheep? Listen, choose and write what you hear.",
    level: "B1–C1",
    play: sharpEars,
  },
  {
    id: "word-families",
    title: "Word Families",
    text: "Decide, decision, indecisive… Make the right word before time runs out.",
    level: "B1–C1",
    play: wordFamilies,
  },
];

function showHome() {
  document.title = "Mind the Slip";
  show(
    el("h1", { textContent: "Mind the Slip" }),
    el("p", { className: "lead", textContent: "Short games to practise your English. Pick one and play!" }),
    el(
      "nav",
      { className: "games" },
      ...GAMES.map((game) =>
        el(
          "a",
          { className: `game ${game.id}`, href: `#${game.id}` },
          el("span", { className: "game-title", textContent: game.title }),
          el("span", { textContent: game.text }),
          el("span", { className: "tag", textContent: game.level }),
        ),
      ),
    ),
    installOption(),
  );
}

// The address decides the screen, so the phone's back button returns to the menu.
function route() {
  const game = GAMES.find((g) => `#${g.id}` === location.hash);
  if (!game) return showHome();
  document.title = game.title;
  game.play();
}

window.addEventListener("hashchange", route);
route();
startOffline();
if (isApp) import("./app.js").then(({ startApp }) => startApp());
