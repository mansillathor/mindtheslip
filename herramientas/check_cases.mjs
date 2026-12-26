// Checks the stories of The Unsolved Case and the texts of the Writing Workshop after editing them.
import { parseStory, totalPoints } from "../src/cases.js";
import { countWords, proofread } from "../src/proofread.js";
import workshops from "../src/workshops.js";

const errors = [];

function checkGaps(paragraphs, fail) {
  for (const piece of paragraphs.flatMap(parseStory)) {
    if (typeof piece === "string") {
      if (/[{}|]|::/.test(piece)) fail(`loose mark in "${piece}"`);
    } else if (piece.options.length !== 3 || new Set(piece.options).size !== 3 || !piece.note) fail(`gap ${piece.options}`);
  }
}

for (const name of ["violin", "island"]) {
  const { default: story } = await import(`../src/cases/${name}.js`);
  const people = story.people.map(([person]) => person);
  story.chapters.forEach((chapter, c) =>
    chapter.steps.forEach((step, s) => {
      const fail = (text) => errors.push(`${name}, chapter ${c + 1}, step ${s + 1}: ${text}`);
      const kinds = ["read", "story", "ask", "order", "accuse"].filter((kind) => step[kind]);
      if (kinds.length !== 1) fail(`kinds: ${kinds}`);
      checkGaps(step.story ?? [], fail);
      if (step.ask && (new Set(step.options).size !== 3 || !step.note)) fail("it needs three options and an explanation");
      if (step.order && (new Set(step.order).size !== step.order.length || !step.text || !step.note)) fail("order");
      if (step.accuse) {
        for (const person of [step.culprit, ...Object.keys(step.replies)]) if (!people.includes(person)) fail(`who is ${person}?`);
        if (step.replies[step.culprit]) fail("the culprit has an alibi");
      }
    }),
  );
  const words = JSON.stringify(story.chapters.map((c) => c.steps.map((s) => [s.read, s.story, s.text]))).split(/\s+/).length;
  console.log(`${story.title}: ${story.chapters.length} chapters, ${totalPoints(story)} points, about ${words} words of story`);
}
for (const { id, model, register, plan, words, formal } of workshops) {
  const fail = (text) => errors.push(`${id}: ${text}`);
  checkGaps(model, fail);
  if (new Set(plan).size !== plan.length) fail("repeated step in the plan");
  for (const { ask, options, note } of register) if (new Set(options).size !== 3 || !note) fail(ask);
  const text = model.map((p) => parseStory(p).map((piece) => piece.right ?? piece).join("")).join("\n\n");
  const count = countWords(text);
  if (count < words[0] || count > words[1]) fail(`the model has ${count} words, and the task asks for ${words.join("–")}`);
  for (const { found, hint } of proofread(text, formal)) fail(`the quick check stops at "${found}" in the model: ${hint}`);
  console.log(`${id}: model of ${count} words`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
