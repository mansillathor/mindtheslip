// Rules of the mystery game: reading the stories and counting the questions.

// "It {was raining|rains::why} hard" → ["It ", { options, right, note }, " hard"]
export function parseStory(paragraph) {
  return paragraph.split(/(\{[^}]*\})/).filter(Boolean).map((piece) => {
    if (!piece.startsWith("{")) return piece;
    const [options, note] = piece.slice(1, -1).split("::");
    const list = options.split("|");
    return { options: list, right: list[0], note };
  });
}

export function questionsIn(step) {
  if (step.story) return step.story.flatMap(parseStory).filter((piece) => typeof piece !== "string").length;
  return step.read ? 0 : 1;
}

export function totalPoints(story) {
  return story.chapters.flatMap((chapter) => chapter.steps).reduce((sum, step) => sum + questionsIn(step), 0);
}

export function rank(points, total) {
  const share = points / total;
  if (share === 1) return "Sherlock Holmes would be jealous";
  if (share >= 0.8) return "Chief Inspector";
  if (share >= 0.55) return "Detective";
  return "Trainee detective";
}
