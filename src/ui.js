// Small helpers shared by every game.
const app = document.querySelector("#app");

export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

export function show(...nodes) {
  app.replaceChildren(...nodes);
  window.scrollTo(0, 0);
}

export function loadSaved(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

export function store(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Private browsing: the game works, it just does not remember.
  }
}

export const LEVELS = ["B1", "B2", "C1"];

// Levels and topics ticked last time. The first time: B1, B2 and every topic.
export function loadSettings(saved, topics) {
  const keys = Object.keys(topics);
  return {
    levels: LEVELS.filter((l) => (saved.levels ?? ["B1", "B2"]).includes(l)),
    topics: keys.filter((t) => (saved.topics ?? keys).includes(t)),
  };
}

export function chosen(items, settings) {
  return items.filter((i) => settings.levels.includes(i.level) && settings.topics.includes(i.topic));
}

export function button(text, onClick, className = "") {
  const node = el("button", { textContent: text, className });
  node.addEventListener("click", onClick);
  return node;
}

export function pointsText(points) {
  return `${points} ${points === 1 ? "point" : "points"}`;
}

function chip(label, list, value, onChange) {
  const input = el("input", { type: "checkbox", checked: list.includes(value) });
  input.addEventListener("change", () => {
    if (input.checked) list.push(value);
    else list.splice(list.indexOf(value), 1);
    onChange();
  });
  return el("label", { className: "chip" }, input, el("span", { textContent: label }));
}

// The first screen of every game. `best` returns the text of the record, or nothing.
// `extra` is an optional part of the screen, and `describe` the line above the button.
export function startScreen({ title, lead, items, unit = "sentences", topics, settings, playLabel = "Play", describe = (total) => `${total} ${unit} to play with`, best, save, play, extra }) {
  const count = el("p", { className: "count" });
  const record = el("span", { className: "best" });
  const playButton = button(playLabel, () => play(chosen(items, settings)), "main");

  const refresh = () => {
    save();
    const total = chosen(items, settings).length;
    playButton.disabled = !total;
    count.textContent = total ? describe(total) : "Choose at least one level and one topic.";
    count.classList.toggle("warning", !total);
    record.textContent = best() || "";
  };

  const topicChips = el("div", { className: "chips" });
  const drawTopics = () =>
    topicChips.replaceChildren(...Object.entries(topics).map(([key, label]) => chip(label, settings.topics, key, refresh)));
  const toggleAll = button(
    "All / none",
    () => {
      const all = Object.keys(topics);
      settings.topics = settings.topics.length === all.length ? [] : all;
      drawTopics();
      refresh();
    },
    "small",
  );

  drawTopics();
  refresh();
  show(
    el("a", { className: "home", href: "#", textContent: "← All games" }),
    el("h1", { textContent: title }),
    el("p", { className: "lead", textContent: lead }),
    el("h2", { textContent: "Level" }),
    el("div", { className: "chips" }, ...LEVELS.map((l) => chip(l, settings.levels, l, refresh))),
    el("div", { className: "row" }, el("h2", { textContent: "Topics" }), ...(Object.keys(topics).length > 2 ? [toggleAll] : [])),
    topicChips,
    ...(extra ? [extra] : []),
    count,
    el("div", { className: "row" }, playButton, record),
  );
}

// The last screen of every game: result, buttons and the sentences missed.
// `missed` is a list of { topic, sentence, note }, where `sentence` is a list of nodes.
export function scoreScreen({ title, lead, again, againLabel = "Play again", menu, repeat, missed }) {
  show(
    el("h1", { textContent: title }),
    el("p", { className: "lead", textContent: lead }),
    el(
      "div",
      { className: "actions" },
      button(againLabel, again, "main"),
      ...(missed.length ? [button("Repeat my mistakes", repeat)] : []),
      button("Menu", menu),
    ),
    ...(missed.length ? [el("h2", { textContent: "To review" })] : []),
    el(
      "ul",
      { className: "review" },
      ...missed.map(({ topic, sentence, note }) =>
        el(
          "li",
          {},
          el("span", { className: "tag", textContent: topic }),
          ...sentence,
          el("p", { className: "note", textContent: note, lang: "es" }),
        ),
      ),
    ),
  );
}
