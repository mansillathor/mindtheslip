import workshops from "./workshops.js";
import { parseStory, questionsIn } from "./cases.js";
import { countWords, proofread } from "./proofread.js";
import { fold, note, stepScreen, text } from "./steps.js";
import { button, el, loadSaved, show, store } from "./ui.js";

const STORAGE_KEY = "writing-workshop";

// For each workshop: the best result in the exercises and the text the player is writing.
const progress = loadSaved(STORAGE_KEY);

function save(id, data) {
  progress[id] = { ...progress[id], ...data };
  store(STORAGE_KEY, progress);
}

function stepsOf(workshop) {
  return [
    {
      order: workshop.plan,
      text: [workshop.task],
      note: workshop.planNote,
      start: "Plan your text. What comes first?",
      retry: "Something else should come before that.",
    },
    { story: workshop.model },
    ...workshop.register.map((question) => ({ ...question, retry: "Not that one. Think about the grammar and the tone." })),
  ];
}

const total = (workshop) => stepsOf(workshop).reduce((sum, step) => sum + questionsIn(step), 0);

function finishedModel(workshop) {
  return workshop.model.map((paragraph) =>
    parseStory(paragraph)
      .map((piece) => piece.right ?? piece)
      .join(""),
  );
}

// ---------- Choosing a workshop ----------

export function showStart() {
  show(
    el("a", { className: "home", href: "#", textContent: "← All games" }),
    el("h1", { textContent: "Writing Workshop" }),
    el("p", {
      className: "lead",
      textContent: "Choose a kind of text. First you plan it, choose the linkers and find the right tone. Then you write your own.",
    }),
    ...workshops.map((workshop) => {
      const { best, draft } = progress[workshop.id] ?? {};
      const words = countWords(draft ?? "");
      const status = [
        ...(best === undefined ? [] : [`Practice: ${best}/${total(workshop)}.`]),
        ...(words ? [`Your text: ${words} words.`] : []),
      ].join(" ");
      return el(
        "section",
        { className: "case" },
        el("h2", { textContent: workshop.title }),
        el("p", {}, el("span", { className: "tag", textContent: workshop.level }), ` ${workshop.words.join("–")} words`),
        ...(status ? [el("p", { className: "best", textContent: status })] : []),
        el(
          "div",
          { className: "actions" },
          button("Practise", () => showStep(workshop, { points: 0 }, 0), words ? "" : "main"),
          button(words ? "Go on writing" : "Write", () => showWriting(workshop), words ? "main" : ""),
        ),
      );
    }),
  );
}

// ---------- Exercises ----------

function showStep(workshop, game, index) {
  const steps = stepsOf(workshop);
  if (index === steps.length) {
    const { best = -1 } = progress[workshop.id] ?? {};
    save(workshop.id, { best: Math.max(best, game.points) });
    return showWriting(workshop, `You got ${game.points} out of ${total(workshop)} in the exercises. Now it's your turn.`);
  }
  const step = steps[index];
  stepScreen({
    game,
    step,
    label: `${index + 1} of ${steps.length}`,
    title: step.order ? workshop.title : step.story ? "Choose the right words" : "Which sentence is best here?",
    menu: showStart,
    next: () => showStep(workshop, game, index + 1),
  });
}

// ---------- Writing ----------

function showWriting(workshop, intro) {
  const [min, max] = workshop.words;
  const draft = el("textarea", { className: "draft", value: progress[workshop.id]?.draft ?? "", placeholder: "Write here..." });
  draft.setAttribute("aria-label", "Your text");
  // The browser must not mark the mistakes: finding them is part of the exercise.
  draft.spellcheck = false;

  const count = el("p", { className: "count" });
  const refresh = () => {
    const words = countWords(draft.value);
    count.textContent = `${words} words. ${words < min ? `Write at least ${min}.` : words > max ? `Try to stay under ${max}.` : "Just the right length!"}`;
  };
  draft.addEventListener("input", () => {
    save(workshop.id, { draft: draft.value });
    refresh();
  });
  refresh();

  const findings = el("div", { className: "findings" });
  findings.setAttribute("role", "status");
  const check = button("Quick check", () => {
    const list = proofread(draft.value, workshop.formal);
    findings.replaceChildren(
      el("p", {
        textContent: !countWords(draft.value)
          ? "Write something first."
          : list.length
            ? "Have another look at this:"
            : "I haven't found any of the typical mistakes I know.",
      }),
      el("ul", {}, ...list.map(({ found, hint }) => el("li", {}, el("strong", { textContent: `“${found}” ` }), el("span", { textContent: hint, lang: "es" })))),
      note("Esta comprobación solo reconoce algunos errores típicos. No corrige el texto entero, así que puede haber otros."),
    );
    findings.scrollIntoView({ block: "nearest" });
  }, "main");

  const copy = button("Copy my text", async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      copy.textContent = "Copied!";
    } catch {
      draft.select();
      copy.textContent = "Selected: now copy it";
    }
    setTimeout(() => (copy.textContent = "Copy my text"), 2000);
  });

  show(
    el(
      "div",
      { className: "header" },
      el("span", { textContent: workshop.title }),
      el("span", { className: "tag score", textContent: workshop.level }),
      button("Menu", showStart, "small"),
    ),
    ...(intro ? [el("p", { className: "message", textContent: intro })] : []),
    text([workshop.task]),
    draft,
    count,
    el("div", { className: "actions" }, check, copy),
    findings,
    fold(
      "Useful phrases",
      ...Object.entries(workshop.phrases).flatMap(([use, phrases]) => [
        el("p", { className: "best", textContent: use }),
        el("ul", {}, ...phrases.map((phrase) => el("li", { textContent: phrase }))),
      ]),
    ),
    fold(
      "Checklist: before you finish",
      el(
        "div",
        { className: "checks" },
        ...workshop.checklist.map((item) => el("label", {}, el("input", { type: "checkbox" }), el("span", { textContent: item }))),
      ),
    ),
    fold("A model text (write yours first!)", text(finishedModel(workshop))),
  );
}
