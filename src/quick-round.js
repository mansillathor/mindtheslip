// A round of quick questions with streaks and double points, against the clock or without it.
import * as review from "./review.js";
import { button, el, pointsText, show } from "./ui.js";

const HOT_STREAK = 5;
const NEXT_DELAY = 350;

// From the fifth right answer in a row, each one is worth double.
export function pointsFor(streak) {
  return streak >= HOT_STREAK ? 2 : 1;
}

// `seconds` is 0 when repeating mistakes: there is no clock and no record.
// `source` is described in exercise-round.js. Here `question(item, { right, wrong })` returns { nodes, start },
// and the game calls right() or wrong(verdict, ...content of the correction card).
// `finish(round)` receives { points, right, longest, missed }.
export function playRound({ source, items, seconds, question, menu, finish }) {
  const timed = seconds > 0;
  const round = { points: 0, right: 0, streak: 0, longest: 0, missed: [] };
  let index = 0;
  let left = seconds * 1000;
  let running = false;
  let last = 0;

  const points = el("span", { className: "score" });
  const streak = el("span");
  const header = el("div", { className: "header" }, streak, points, button("Menu", menu, "small"));

  const bar = el("div");
  const clock = el("div", { className: "clock" }, bar);
  const board = el("div");

  function refreshHeader() {
    points.textContent = timed ? pointsText(round.points) : `${index + 1} of ${items.length}`;
    streak.textContent = round.streak > 1 ? `${round.streak} in a row${pointsFor(round.streak + 1) > 1 ? " ×2" : ""}` : "";
  }

  function tick(now) {
    // Leaving the game removes the clock from the page, and that ends the loop.
    if (!clock.isConnected) return;
    // A long gap means the page was in the background: that time does not count.
    if (running) left -= Math.min(now - last, 1000);
    last = now;
    bar.style.width = `${Math.max(0, (left / (seconds * 1000)) * 100)}%`;
    clock.classList.toggle("ending", left < 10000);
    if (left <= 0) return finish(round);
    requestAnimationFrame(tick);
  }

  function next() {
    if (!board.isConnected) return;
    if (index === items.length) return finish(round);
    const item = items[index];
    refreshHeader();
    running = timed;
    const { nodes, start } = question(item, { right: () => right(item), wrong: (...correction) => wrong(item, ...correction) });
    // A question that stays in the page keeps the phone's keyboard open.
    if (board.firstChild !== nodes[0]) board.replaceChildren(...nodes);
    start?.();
  }

  function right(item) {
    source.seen.add(item.text);
    review.passed(source, item);
    index += 1;
    round.streak += 1;
    round.longest = Math.max(round.longest, round.streak);
    round.points += pointsFor(round.streak);
    round.right += 1;
    setTimeout(next, NEXT_DELAY);
  }

  function wrong(item, verdict, ...content) {
    review.missed(source, item);
    index += 1;
    running = false;
    round.streak = 0;
    round.missed.push(item);
    points.textContent = timed ? pointsText(round.points) : points.textContent;
    streak.textContent = "";
    const go = button(timed ? "Go on" : "Next", next, "main");
    const card = el("section", { className: "card bad" }, el("p", { className: "verdict", textContent: verdict }), ...content);
    card.setAttribute("role", "status");
    board.replaceChildren(card, el("div", { className: "actions" }, go));
    go.focus();
  }

  show(header, ...(timed ? [clock] : []), board);
  next();
  if (timed) {
    last = performance.now();
    requestAnimationFrame(tick);
  }
}
