"""Turns src/data/slips.txt (easy to edit) into src/data/slips.json, checking every line."""
import collections, json, pathlib, re, sys

DATA = pathlib.Path(__file__).parent.parent / "src" / "data"
LEVELS = ["B1", "B2", "C1"]
TOPICS = ["articles", "prepositions", "order", "tenses", "patterns", "words", "nouns", "conditionals", "clauses"]

items, errors, seen = [], [], set()
for number, line in enumerate((DATA / "slips.txt").read_text(encoding="utf-8").splitlines(), 1):
    if not line.strip() or line.startswith("#"):
        continue
    parts = line.split("|")
    if len(parts) != 5:
        errors.append(f"{number}: {len(parts)} fields")
        continue
    level, topic, text, fixes, note = (p.strip() for p in parts)
    fixes = [f.strip() for f in fixes.split("/") if f.strip()]
    spans = re.findall(r"\[([^\]]+)\]", text)
    plain = re.sub(r"[\[\]]", "", text)
    if level not in LEVELS: errors.append(f"{number}: level {level}")
    if topic not in TOPICS: errors.append(f"{number}: topic {topic}")
    if len(spans) != (1 if fixes else 0): errors.append(f"{number}: brackets and corrections do not match")
    if spans and spans[0].lower() in [f.lower() for f in fixes]: errors.append(f"{number}: the correction is the mistake")
    if spans and not re.search(r"(^|\s)\[", text): errors.append(f"{number}: bracket inside a word")
    if plain in seen: errors.append(f"{number}: repeated sentence")
    if not note: errors.append(f"{number}: no explanation")
    seen.add(plain)
    items.append({"level": level, "topic": topic, "text": text, "fixes": fixes, "note": note})

if errors:
    sys.exit("\n".join(errors))
(DATA / "slips.json").write_text(json.dumps(items, indent=1, ensure_ascii=False), encoding="utf-8")
count = collections.Counter((i["topic"], i["level"]) for i in items)
print(len(items), "sentences,", sum(not i["fixes"] for i in items), "correct")
for t in TOPICS:
    print(f"{t:14}", *[f"{l} {count[t, l]:2}" for l in LEVELS])
