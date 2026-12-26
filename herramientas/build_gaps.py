"""Turns src/data/gaps.txt (easy to edit) into src/data/gaps.json, checking every line."""
import collections, json, pathlib, sys

DATA = pathlib.Path(__file__).parent.parent / "src" / "data"
LEVELS = ["B1", "B2", "C1"]
TOPICS = ["articles", "prepositions"]
ARTICLES = ["a", "an", "the", "–"]

items, errors, seen = [], [], set()
for number, line in enumerate((DATA / "gaps.txt").read_text(encoding="utf-8").splitlines(), 1):
    if not line.strip() or line.startswith("#"):
        continue
    parts = [p.strip() for p in line.split("|")]
    if len(parts) != 6:
        errors.append(f"{number}: {len(parts)} fields")
        continue
    level, topic, text, right, wrong, note = parts
    right = [r for r in right.split("/") if r]
    options = ARTICLES if topic == "articles" else right + [w for w in wrong.split("/") if w]
    if level not in LEVELS: errors.append(f"{number}: level {level}")
    if topic not in TOPICS: errors.append(f"{number}: topic {topic}")
    if text.count("___") != 1: errors.append(f"{number}: it needs exactly one gap")
    if topic == "articles" and wrong: errors.append(f"{number}: articles need no wrong options")
    if not right or not set(right) <= set(options): errors.append(f"{number}: bad answer")
    if len(options) != 4 or len(set(options)) != 4: errors.append(f"{number}: it needs four different options")
    if text in seen: errors.append(f"{number}: repeated sentence")
    if not note: errors.append(f"{number}: no explanation")
    seen.add(text)
    items.append({"level": level, "topic": topic, "text": text, "right": right, "options": options, "note": note})

if errors:
    sys.exit("\n".join(errors))
(DATA / "gaps.json").write_text(json.dumps(items, indent=1, ensure_ascii=False), encoding="utf-8")
count = collections.Counter((i["topic"], i["level"]) for i in items)
print(len(items), "sentences")
for t in TOPICS:
    print(f"{t:14}", *[f"{l} {count[t, l]:2}" for l in LEVELS])
    print("   answers:", dict(collections.Counter(r for i in items if i["topic"] == t for r in i["right"]).most_common()))
