// The exercises that The Unsolved Case and the Writing Workshop share: a text to read, a story with
// gaps, a question, an accusation and a list to put in order. Each one is a "step" of a "game".
import { parseStory } from "./cases.js";
import { shuffle } from "./shuffle.js";
import { button, el, pointsText, show } from "./ui.js";

// Shows one step with its header. `game` keeps the points and the last text read,
// so the player can look at it again during the questions.
export function stepScreen({ game, step, label, title, menu, next, extra }) {
  const points = el("span", { className: "score", textContent: pointsText(game.points) });
  const body = el("div");
  const page = {
    body,
    game,
    // Every question is worth one point, only at the first try.
    score(first) {
      if (first) game.points += 1;
      points.textContent = pointsText(game.points);
    },
    // Adds the button that leads to the next step.
    done() {
      const go = button("Next", next, "main");
      body.append(el("div", { className: "actions" }, go));
      go.focus({ preventScroll: true });
      go.scrollIntoView({ block: "nearest" });
    },
  };

  show(
    el("div", { className: "header" }, el("span", { textContent: label }), points, button("Menu", menu, "small")),
    ...(title ? [el("h2", { textContent: title })] : []),
    body,
    ...(game.reading && !step.read && !step.story && !step.order ? [fold("Read the text again", text(game.reading))] : []),
    ...(extra ? [extra] : []),
  );
  if (step.read) showReading(page, step);
  else if (step.story) showStory(page, step);
  else if (step.order) showOrder(page, step);
  else if (step.accuse) showAccusation(page, step);
  else showQuestion(page, step);
}

export function text(paragraphs) {
  return el("div", { className: "story" }, ...paragraphs.map((p) => el("p", { textContent: p })));
}

export function fold(title, ...content) {
  return el("details", { className: "notebook" }, el("summary", { textContent: title }), ...content);
}

export function note(words) {
  return el("p", { className: "note", textContent: words, lang: "es" });
}

function showReading(page, step) {
  page.game.reading = step.read;
  const words = Object.entries(step.words ?? {}).map(([word, meaning]) => `${word}: ${meaning}`);
  page.body.append(
    text(step.read),
    ...(words.length ? [el("p", { className: "words", textContent: words.join(" · ") })] : []),
  );
  page.done();
  window.scrollTo(0, 0);
}

// The story appears little by little: each right verb uncovers the text up to the next gap.
function showStory(page, step) {
  const pieces = step.story.flatMap((paragraph) => [null, ...parseStory(paragraph)]);
  const story = el("div", { className: "story" });
  const message = el("div");
  message.setAttribute("role", "status");
  const choices = el("div", { className: "options" });
  page.body.append(story, message, choices);
  let paragraph;

  function advance() {
    while (pieces.length) {
      const piece = pieces.shift();
      if (piece === null) story.append((paragraph = el("p")));
      else if (typeof piece === "string") paragraph.append(piece);
      else return ask(piece);
    }
    choices.remove();
    page.game.reading = [...story.children].map((p) => p.textContent);
    page.done();
  }

  function ask(gap) {
    const blank = el("span", { className: "gap", textContent: "\u00a0" });
    paragraph.append(blank);
    let first = true;
    choices.replaceChildren(
      ...shuffle(gap.options).map((option) => {
        const choice = button(option, () => {
          if (option !== gap.right) {
            first = false;
            choice.disabled = true;
            message.replaceChildren(note(gap.note));
            return;
          }
          page.score(first);
          message.replaceChildren(...(first ? [] : [note(gap.note)]));
          blank.replaceWith(el("mark", { textContent: option }));
          advance();
        });
        return choice;
      }),
    );
    choices.scrollIntoView({ block: "nearest" });
  }

  advance();
}

// Buttons with one right answer. `reply` gives the message for a wrong one.
function choose(page, options, right, reply, explanation) {
  const message = el("div");
  message.setAttribute("role", "status");
  let first = true;
  const buttons = shuffle(options).map((option) => {
    const choice = button(option, () => {
      choice.disabled = true;
      if (option !== right) {
        first = false;
        choice.classList.add("wrong");
        message.replaceChildren(el("p", { textContent: reply(option) }));
        return;
      }
      choice.classList.add("right");
      buttons.forEach((b) => (b.disabled = true));
      page.score(first);
      message.replaceChildren(el("p", { className: "verdict", textContent: first ? "Good thinking! +1" : "That's it." }), note(explanation));
      page.done();
    });
    return choice;
  });
  page.body.append(el("div", { className: "answers" }, ...buttons), message);
}

function showQuestion(page, step) {
  page.body.append(el("p", { className: "question", textContent: step.ask }));
  choose(page, step.options, step.options[0], () => step.retry ?? "That doesn't fit. Look at the clues again.", step.note);
}

function showAccusation(page, step) {
  page.body.append(el("p", { className: "question", textContent: step.accuse }));
  choose(page, [step.culprit, ...Object.keys(step.replies)], step.culprit, (name) => step.replies[name], step.note);
}

function showOrder(page, step) {
  const left = [...step.order];
  const timeline = el("ol", { className: "timeline" });
  const message = el("p", { className: "message", textContent: step.start ?? "What happened first? Tap the events in order." });
  message.setAttribute("role", "status");
  let first = true;
  const buttons = shuffle(step.order).map((event) => {
    const choice = button(event, () => {
      if (event !== left[0]) {
        first = false;
        message.textContent = step.retry ?? "Something else happened before that.";
        return;
      }
      left.shift();
      choice.remove();
      timeline.append(el("li", { textContent: event }));
      message.textContent = left.length ? "And then?" : first ? "Perfect order! +1" : "Now everything is in order.";
      if (left.length) return;
      page.score(first);
      page.body.append(note(step.note));
      page.done();
    });
    return choice;
  });
  page.game.reading = step.text;
  page.body.append(text(step.text), timeline, message, el("div", { className: "answers" }, ...buttons));
}
