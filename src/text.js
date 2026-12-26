// Compares what the player writes with the accepted answers.

const CONTRACTIONS = [
  [/\bwon't\b/g, ["will not"]],
  [/\bcan't\b/g, ["can not"]],
  [/\bcannot\b/g, ["can not"]],
  [/n't\b/g, [" not"]],
  [/'m\b/g, [" am"]],
  [/'re\b/g, [" are"]],
  [/'ve\b/g, [" have"]],
  [/'ll\b/g, [" will"]],
  // 's and 'd have two readings: "it's" is "it is" or "it has".
  [/'s\b/g, [" is", " has", "'s"]],
  [/'d\b/g, [" had", " would"]],
];

// Every full form a text can stand for, so "I'll" and "I will" count as the same answer.
export function readings(text) {
  let forms = [
    text
      .toLowerCase()
      .replace(/[‘’´`]/g, "'")
      .replace(/[.,;:!?"-]/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  ];
  for (const [pattern, expansions] of CONTRACTIONS) {
    forms = forms.flatMap((form) => (form.search(pattern) < 0 ? [form] : expansions.map((e) => form.replace(pattern, e))));
  }
  return forms.map((form) => form.trim());
}

export function sameText(a, b) {
  const forms = new Set(readings(a));
  return readings(b).some((form) => forms.has(form));
}
