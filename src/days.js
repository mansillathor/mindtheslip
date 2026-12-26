// Days as whole numbers, so they can be compared and added. A new day starts at midnight on the player's clock.
export function dayNumber(date = new Date()) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

// Days in a row up to now. It is not lost until a whole day goes by without playing.
export function currentStreak({ last, streak = 0 }, today = dayNumber()) {
  return last >= today - 1 ? streak : 0;
}

export function afterPlaying({ last, streak = 0 }, today = dayNumber()) {
  // `last` can be later than today if the clock was changed.
  if (last >= today && last <= today + 1) return { last, streak };
  return { last: today, streak: currentStreak({ last, streak }, today) + 1 };
}
