// Rules of the word families game: is the answer right, nearly right or another word?
export const GAP = "___";

const clean = (text) => text.toLowerCase().replace(/[^a-z-]/g, "");

// Letters to add, remove, change or swap to go from one word to the other.
export function distance(a, b) {
  const rows = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) rows[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length];
}

// "right", "spelling" (almost the right word), "family" (a real word of the family, but not this one) or "wrong".
export function judge(item, family, answer) {
  const word = clean(answer);
  const right = item.right.map(clean);
  if (right.includes(word)) return "right";
  if (word === item.base || Object.values(family).flat().map(clean).includes(word)) return "family";
  return right.some((r) => distance(r, word) <= (r.length > 7 ? 2 : 1)) ? "spelling" : "wrong";
}
