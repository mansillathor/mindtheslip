"""Turns src/data/sounds.txt (easy to edit) into src/data/sounds.json, checking every line."""
import collections, json, pathlib, re, sys

DATA = pathlib.Path(__file__).parent.parent / "src" / "data"
LEVELS = ["B1", "B2", "C1"]
PAIRS = ["vowels", "consonants", "grammar"]

items, errors, seen, notes = [], [], set(), {}
for number, line in enumerate((DATA / "sounds.txt").read_text(encoding="utf-8").splitlines(), 1):
    if not line.strip() or line.startswith("#"):
        continue
    parts = [p.strip() for p in line.split("|")]
    if line.startswith("@"):
        notes[parts[0][1:]] = parts[1]
        continue
    level, topic = parts[:2]
    if level not in LEVELS: errors.append(f"{number}: level {level}")
    if topic == "dictation" and len(parts) == 4:
        text, note = parts[2:]
        item = {"level": level, "topic": topic, "text": text, "note": note}
        if re.search(r"\d", text): errors.append(f"{number}: write the numbers in words")
    elif topic in PAIRS and len(parts) == 5:
        sound, a, b = parts[2:]
        text = f"{a} / {b}"
        if sound not in notes:
            errors.append(f"{number}: no explanation for {sound}")
            continue
        if a.lower() == b.lower(): errors.append(f"{number}: the two options are the same")
        item = {"level": level, "topic": topic, "text": text, "sound": sound, "pair": [a, b],
                "note": notes[sound].replace("{A}", a).replace("{B}", b)}
    else:
        errors.append(f"{number}: topic {topic} with {len(parts)} fields")
        continue
    if text in seen: errors.append(f"{number}: repeated")
    seen.add(text)
    items.append(item)

if errors:
    sys.exit("\n".join(errors))
(DATA / "sounds.json").write_text(json.dumps(items, indent=1, ensure_ascii=False), encoding="utf-8")
count = collections.Counter((i["topic"], i["level"]) for i in items)
print(len(items), "exercises")
for t in PAIRS + ["dictation"]:
    print(f"{t:12}", *[f"{l} {count[t, l]:2}" for l in LEVELS])
