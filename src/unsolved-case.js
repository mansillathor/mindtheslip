import violin from "./cases/violin.js";
import island from "./cases/island.js";
import { rank, totalPoints } from "./cases.js";
import { fold, stepScreen } from "./steps.js";
import { button, el, loadSaved, pointsText, show, store } from "./ui.js";

const CASES = [violin, island];
const STORAGE_KEY = "unsolved-case";

// For each case: the chapter to continue from, the points so far and the best result.
const progress = loadSaved(STORAGE_KEY);

function save(id, data) {
  progress[id] = { ...progress[id], ...data };
  store(STORAGE_KEY, progress);
}

// ---------- Choosing a case ----------

export function showStart() {
  show(
    el("a", { className: "home", href: "#", textContent: "← All games" }),
    el("h1", { textContent: "The Unsolved Case" }),
    el("p", {
      className: "lead",
      textContent: "You are the detective. Read the story, follow the clues and find out what really happened. You can stop after any chapter and continue later.",
    }),
    ...CASES.map((story) => {
      const { chapter = 0, points = 0, best } = progress[story.id] ?? {};
      const status = [
        ...(chapter ? [`You are in chapter ${chapter + 1} of ${story.chapters.length}.`] : []),
        ...(best === undefined ? [] : [`Solved! Best result: ${best}/${totalPoints(story)}.`]),
      ].join(" ");
      const start = () => startChapter(story, 0, 0);
      return el(
        "section",
        { className: "case" },
        el("h2", { textContent: story.title }),
        el("p", {}, el("span", { className: "tag", textContent: story.level }), ` ${story.chapters.length} chapters`),
        el("p", { textContent: story.intro }),
        ...(status ? [el("p", { className: "best", textContent: status })] : []),
        el(
          "div",
          { className: "actions" },
          ...(chapter
            ? [button("Continue", () => startChapter(story, chapter, points), "main"), button("Start again", start)]
            : [button(best === undefined ? "Open the case" : "Play again", start, "main")]),
        ),
      );
    }),
  );
}

// ---------- Chapters ----------

function startChapter(story, chapter, points) {
  save(story.id, { chapter, points });
  showStep({ story, chapter, points }, 0);
}

function showStep(game, index) {
  const { story, chapter } = game;
  const { title, steps } = story.chapters[chapter];
  if (index === steps.length) return showChapterEnd(game);

  const step = steps[index];
  stepScreen({
    game,
    step,
    label: `Chapter ${chapter + 1} of ${story.chapters.length}`,
    title: index ? null : title,
    menu: showStart,
    next: () => showStep(game, index + 1),
    extra: notebook(story, chapter),
  });
}

function notebook(story, chapter) {
  const clues = story.chapters.slice(0, chapter).flatMap((c) => c.clues);
  return fold(
    "Your notebook",
    el("ul", {}, ...story.people.map(([name, about]) => el("li", {}, el("strong", { textContent: `${name}: ` }), about))),
    ...(clues.length ? [el("ul", {}, ...clues.map((clue) => el("li", { textContent: clue })))] : []),
  );
}

// ---------- End of a chapter and of the case ----------

function showChapterEnd({ story, chapter, points }) {
  const next = chapter + 1;
  if (next === story.chapters.length) return showCaseEnd(story, points);
  save(story.id, { chapter: next, points });
  show(
    el("h1", { textContent: `End of chapter ${next}` }),
    el("p", { className: "lead", textContent: `You have ${pointsText(points)}. New in your notebook:` }),
    el("ul", {}, ...story.chapters[chapter].clues.map((clue) => el("li", { textContent: clue }))),
    el(
      "div",
      { className: "actions" },
      button(`Chapter ${next + 1}: ${story.chapters[next].title}`, () => startChapter(story, next, points), "main"),
      button("Menu", showStart),
    ),
  );
}

function showCaseEnd(story, points) {
  const total = totalPoints(story);
  const { best = -1 } = progress[story.id] ?? {};
  save(story.id, { chapter: 0, points: 0, best: Math.max(best, points) });
  show(
    el("h1", { textContent: "Case closed!" }),
    el("p", { className: "lead", textContent: `${points}/${total} points. Your rank: ${rank(points, total)}.` }),
    el("div", { className: "actions" }, button("Choose another case", showStart, "main")),
  );
}
