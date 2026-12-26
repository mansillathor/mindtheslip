// A round without a clock: question, correction card and score.
//
// Every game that can be played like this describes itself with a `source`:
//   id, items            name in the memory of mistakes, and its exercises
//   seen, save()         texts already answered well, and how to store them
//   intro                what to do, for rounds that mix games
//   question(item, done) returns { nodes, start }; `start` runs when the nodes are in the page.
//                        The game then calls done(points, verdict, content, extra).
//   topicOf(item), solution(item)   for the list of mistakes at the end
//   usable(item)         optional: false if it cannot be played now
import * as review from "./review.js";
import { stop } from "./speech.js";
import { note } from "./steps.js";
import { button, el, pointsText, scoreScreen, show } from "./ui.js";

export const FULL_POINTS = 2;

// `exercises` is a list of { source, item, review }. `mixed` adds what to do in each one.
export function playExercises({ exercises, menu, finish, mixed = false }) {
  const round = { score: 0, results: [] };

  function ask(index) {
    // The voice may still be repeating the last exercise.
    stop();
    const { source, item, review: isReview } = exercises[index];
    const last = index === exercises.length - 1;

    const header = () =>
      el(
        "div",
        { className: "header" },
        el("span", { textContent: `${index + 1} of ${exercises.length}` }),
        el("span", { className: "tag", textContent: item.level }),
        ...(isReview ? [el("span", { className: "tag again", textContent: "Review" })] : []),
        el("span", { className: "score", textContent: pointsText(round.score) }),
        button("Menu", menu, "small"),
      );

    function done(points, verdict, content, extra = []) {
      round.score += points;
      round.results.push({ source, item, points });
      if (points === FULL_POINTS) {
        source.seen.add(item.text);
        review.passed(source, item);
      } else review.missed(source, item);
      source.save();

      const next = button(last ? "See your score" : "Next", () => (last ? finish(round) : ask(index + 1)), "main");
      const card = el(
        "section",
        { className: `card ${points === FULL_POINTS ? "good" : points ? "half" : "bad"}` },
        el("p", { className: "verdict", textContent: `${verdict} +${points}` }),
        ...content,
        note(item.note),
      );
      card.setAttribute("role", "status");
      show(header(), card, ...extra, el("div", { className: "actions" }, next));
      next.focus();
    }

    const { nodes, start } = source.question(item, done);
    show(header(), ...(mixed && source.intro ? [el("p", { className: "message", textContent: source.intro })] : []), ...nodes);
    start?.();
  }

  ask(0);
}

// `praise` has four texts, from a perfect round to a poor one. `lead` is added after it.
export function showResults({ round, praise, lead = "", again, againLabel, menu, repeat }) {
  const max = round.results.length * FULL_POINTS;
  const share = round.score / max;
  const missed = round.results.filter((r) => r.points < FULL_POINTS);
  scoreScreen({
    title: `${round.score}/${max}`,
    lead: `${praise[share === 1 ? 0 : share >= 0.75 ? 1 : share >= 0.5 ? 2 : 3]} ${lead}`.trim(),
    again,
    againLabel,
    menu,
    repeat: () => repeat(missed.map(({ source, item }) => ({ source, item }))),
    missed: missed.map(({ source, item }) => ({ topic: source.topicOf(item), sentence: source.solution(item), note: item.note })),
  });
}
