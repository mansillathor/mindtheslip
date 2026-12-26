// Turns src/data/rewrites.txt (easy to edit) into src/data/rewrites.json, checking every line with the game's own rules.
import fs from "node:fs";
import { accepted, countWords, GAP, usesKey, wordLimit } from "../src/rewrites.js";

const DATA = new URL("../src/data/", import.meta.url);
const LEVELS = ["B1", "B2", "C1"];
const TOPICS = ["tenses", "passive", "reported", "conditionals", "modals", "comparisons", "patterns", "linkers", "phrasal"];

const items = [];
const errors = [];
const seen = new Set();
fs.readFileSync(new URL("rewrites.txt", DATA), "utf8").split("\n").forEach((line, index) => {
  if (!line.trim() || line.startsWith("#")) return;
  const fail = (text) => errors.push(`${index + 1}: ${text}`);
  const parts = line.split("|").map((p) => p.trim());
  if (parts.length !== 7) return fail(`${parts.length} fields`);
  const [level, topic, text, key, second, answers, note] = parts;
  const item = { level, topic, text, key, second, answers, note };
  if (!LEVELS.includes(level)) fail(`level ${level}`);
  if (!TOPICS.includes(topic)) fail(`topic ${topic}`);
  if (key !== key.toUpperCase() || key.includes(" ")) fail(`key word ${key}`);
  if (second.split(GAP).length !== 2) fail("it needs exactly one gap");
  if (answers.split(";").some((a) => a.split("+").length !== 2)) return fail("every answer needs two halves");
  const all = accepted(item);
  for (const answer of all) {
    if (!usesKey(item, answer)) fail(`"${answer}" does not use the key word`);
    if (/['()[\]/]/.test(answer)) fail(`"${answer}" has a contraction or a loose bracket`);
  }
  const words = countWords(all[0]);
  if (words < 2 || words > wordLimit(item)) fail(`the model answer has ${words} words`);
  if (seen.has(text)) fail("repeated sentence");
  if (!note) fail("no explanation");
  seen.add(text);
  items.push(item);
});

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
fs.writeFileSync(new URL("rewrites.json", DATA), JSON.stringify(items, null, 1));
console.log(items.length, "sentences,", items.reduce((sum, i) => sum + accepted(i).length, 0), "accepted answers");
for (const topic of TOPICS) {
  console.log(topic.padEnd(14), LEVELS.map((l) => `${l} ${items.filter((i) => i.topic === topic && i.level === l).length}`).join("  "));
}
