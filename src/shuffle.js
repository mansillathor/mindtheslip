export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Shuffled, with the sentences not seen yet at the front.
export function freshFirst(items, seen) {
  const mixed = shuffle(items);
  return [...mixed.filter((i) => !seen.has(i.text)), ...mixed.filter((i) => seen.has(i.text))];
}
