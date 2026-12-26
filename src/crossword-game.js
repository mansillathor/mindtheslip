import { assignNumbers, generateCrossword, gridBounds, isPlayable, letterAt, selectRandomWords, wordsAtCell } from "./crossword.js";
import { button, chosen, el, loadSaved, loadSettings, show, startScreen, store } from "./ui.js";

const TOPICS = Object.fromEntries(
  [
    "People and personality",
    "Feelings",
    "Family and relationships",
    "Body and health",
    "Food and cooking",
    "Homes and buildings",
    "City life",
    "Travel",
    "Nature and the environment",
    "Work",
    "Business and money",
    "Shopping and clothes",
    "Learning",
    "Mind and decisions",
    "Science and technology",
    "News and media",
    "Books, films and art",
    "Sport and free time",
    "Society and politics",
    "Crime and conflict",
    "Speaking and communicating",
    "Time and change",
    "Word building",
    "Idioms and expressions",
    "Everyday verbs and phrases",
    "Useful words",
  ].map((topic) => [topic, topic]),
);
const COUNTS = [8, 10, 12, 15, 20];
const STORAGE_KEY = "crossword";

const saved = loadSaved(STORAGE_KEY);
const settings = loadSettings(saved, TOPICS);
let count = COUNTS.includes(saved.count) ? saved.count : COUNTS[0];
let finished = saved.finished ?? 0;
// The crossword on the table: { placed, letters: { "row_col": "A" }, solved }. It waits until the player comes back.
let puzzle = saved.puzzle ?? null;
let words = null;

function save() {
  store(STORAGE_KEY, { ...settings, count, finished, puzzle });
}

// ---------- Start screen ----------

// The word list is big, so it is only loaded when somebody opens this game.
export async function showStart() {
  const here = location.hash;
  if (!words) {
    show(el("p", { className: "lead", textContent: "Getting the words…" }));
    try {
      words = (await import("./data/words.json")).default.filter(isPlayable);
    } catch {
      if (location.hash === here) show(el("a", { className: "home", href: "#", textContent: "← All games" }), el("p", { className: "lead", textContent: "The words could not be loaded. Check your connection and try again." }));
      return;
    }
    if (location.hash !== here) return;
  }
  startScreen({
    title: "English Crossword!",
    lead: "Read the clues and fill in the grid. Choose your level and the topics you want to practise.",
    items: words,
    unit: "words",
    topics: TOPICS,
    settings,
    playLabel: "New crossword",
    best: () => finished && `Crosswords solved: ${finished}`,
    save,
    play: newPuzzle,
    extra: options(),
  });
}

function options() {
  const select = el("select", { className: "voices", id: "word-count" }, ...COUNTS.map((n) => el("option", { value: n, textContent: n, selected: n === count })));
  select.addEventListener("change", () => {
    count = Number(select.value);
    save();
  });
  return el(
    "div",
    {},
    el("h2", {}, el("label", { textContent: "Number of words", htmlFor: "word-count" })),
    select,
    ...(puzzle && !puzzle.solved ? [el("div", { className: "actions resume" }, button("Go on with my crossword", showPuzzle))] : []),
  );
}

function newPuzzle() {
  const { placed } = generateCrossword(selectRandomWords(chosen(words, settings), count));
  puzzle = { placed, letters: {}, solved: false };
  save();
  showPuzzle();
}

// ---------- Crossword ----------

const keyOf = (row, col) => `${row}_${col}`;
const cellsOf = (word) => [...word.word].map((letter, i) => ({ letter, row: word.direction === "H" ? word.row : word.row + i, col: word.direction === "H" ? word.col + i : word.col }));

function showPuzzle() {
  const { placed, letters } = puzzle;
  const bounds = gridBounds(placed);
  const numbers = assignNumbers(placed);
  const columns = bounds.maxCol - bounds.minCol + 1;
  const inputs = {};
  let direction = "H";
  // True while the code itself moves the focus, so the direction is kept.
  let moving = false;

  const result = el("p", { className: "result" });
  result.setAttribute("role", "status");
  const grid = el("div", { className: "grid" });

  function focusCell(row, col) {
    const input = inputs[keyOf(row, col)];
    if (!input) return;
    moving = true;
    input.focus();
    input.select();
    moving = false;
  }

  const clearHighlight = () => grid.querySelectorAll(".cell-word").forEach((cell) => cell.classList.remove("cell-word"));

  function highlight(row, col) {
    clearHighlight();
    const word = wordsAtCell(placed, row, col)[direction];
    if (word) cellsOf(word).forEach((c) => inputs[keyOf(c.row, c.col)].parentElement.classList.add("cell-word"));
  }

  function write(row, col, letter) {
    const input = inputs[keyOf(row, col)];
    input.value = letter;
    if (letter) letters[keyOf(row, col)] = letter;
    else delete letters[keyOf(row, col)];
    input.parentElement.classList.remove("cell-correct", "cell-incorrect");
    save();
  }

  // The cell before or after this one in the word being written, or nothing at its ends.
  function neighbour(row, col, step) {
    const word = wordsAtCell(placed, row, col)[direction];
    if (!word || word.index + step < 0 || word.index + step >= word.word.length) return null;
    return direction === "H" ? [row, col + step] : [row + step, col];
  }

  function letterCell(row, col) {
    const input = el("input", { autocomplete: "off", spellcheck: false, value: letters[keyOf(row, col)] ?? "" });
    input.setAttribute("autocapitalize", "characters");
    input.setAttribute("autocorrect", "off");
    const at = wordsAtCell(placed, row, col);
    input.setAttribute(
      "aria-label",
      ["H", "V"].filter((d) => at[d]).map((d) => `${numbers[keyOf(at[d].row, at[d].col)]} ${d === "H" ? "across" : "down"}, letter ${at[d].index + 1} of ${at[d].word.length}`).join("; "),
    );
    inputs[keyOf(row, col)] = input;

    input.addEventListener("focus", () => {
      input.select();
      // Landing on the first letter of a word sets the direction (across wins). Crossings keep it.
      if (!moving) {
        if (at.H?.index === 0) direction = "H";
        else if (at.V?.index === 0) direction = "V";
      }
      if (!at[direction]) direction = at.H ? "H" : "V";
      highlight(row, col);
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Backspace") return;
      event.preventDefault();
      if (input.value) return write(row, col, "");
      const previous = neighbour(row, col, -1);
      if (!previous) return;
      write(...previous, "");
      focusCell(...previous);
    });
    input.addEventListener("input", () => {
      write(row, col, input.value.replace(/[^a-z]/gi, "").slice(-1).toUpperCase());
      const next = input.value && neighbour(row, col, 1);
      if (next) focusCell(...next);
    });

    const number = numbers[keyOf(row, col)];
    return el("div", { className: "cell cell-active" }, ...(number ? [el("span", { className: "cell-number", textContent: number })] : []), input);
  }

  for (let row = bounds.minRow; row <= bounds.maxRow; row++) {
    for (let col = bounds.minCol; col <= bounds.maxCol; col++) {
      grid.append(letterAt(placed, row, col) ? letterCell(row, col) : el("div", { className: "cell" }));
    }
  }
  grid.addEventListener("focusout", (event) => {
    if (!grid.contains(event.relatedTarget)) clearHighlight();
  });

  function check() {
    const tally = { right: 0, wrong: 0, unfinished: 0 };
    placed.forEach((word) => {
      const cells = cellsOf(word).map((c) => ({ ...c, written: letters[keyOf(c.row, c.col)] }));
      const complete = cells.every((c) => c.written);
      const right = cells.every((c) => c.written === c.letter.toUpperCase());
      tally[!complete ? "unfinished" : right ? "right" : "wrong"] += 1;
      cells.forEach((c) => {
        const { classList } = inputs[keyOf(c.row, c.col)].parentElement;
        classList.toggle("cell-correct", complete && right);
        classList.toggle("cell-incorrect", complete && !right);
      });
    });
    if (tally.right === placed.length) {
      if (!puzzle.solved) finished += 1;
      puzzle.solved = true;
      save();
      result.textContent = `Solved! All ${placed.length} words are right.`;
      return;
    }
    result.textContent = `Right: ${tally.right} · Wrong: ${tally.wrong} · Unfinished: ${tally.unfinished}`;
  }

  const clue = (word) =>
    el(
      "li",
      {},
      el("span", { className: "clue-number", textContent: numbers[keyOf(word.row, word.col)] }),
      el(
        "span",
        {},
        el("span", { className: "clue-direction", textContent: word.direction === "H" ? "Across" : "Down" }),
        word.definition,
        ...(word.lengths ? [" ", el("span", { className: "clue-lengths", textContent: `(${word.lengths})` })] : []),
      ),
    );
  const inOrder = [...placed].sort((a, b) => numbers[keyOf(a.row, a.col)] - numbers[keyOf(b.row, b.col)] || (a.direction === "H" ? -1 : 1));

  const board = el("div", { className: "board" }, grid, el("ul", { className: "clues" }, ...inOrder.map(clue)));
  show(
    el("div", { className: "header" }, el("span", { textContent: `${placed.length} words` }), button("Menu", showStart, "small")),
    board,
    el("div", { className: "actions" }, button("Check answers", check, "main"), button("New crossword", newPuzzle)),
    result,
  );

  // The cells shrink so that the grid always fits the screen (rotation, window size).
  const resize = new ResizeObserver(() => {
    if (!board.isConnected) return resize.disconnect();
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const size = Math.max(16, Math.min(36, Math.floor((board.clientWidth - (columns - 1) * gap) / columns)));
    grid.style.setProperty("--cell-size", `${size}px`);
    grid.style.gridTemplateColumns = `repeat(${columns}, var(--cell-size))`;
  });
  resize.observe(board);
}
