"""Turns src/data/families.txt (easy to edit) into src/data/families.json, checking every line."""
import collections, json, pathlib, re, sys

DATA = pathlib.Path(__file__).parent.parent / "src" / "data"
LEVELS = ["B1", "B2", "C1"]
TOPICS = {"nouns": ["noun"], "adjectives": ["adjective"], "others": ["verb", "adverb"], "negatives": ["noun", "adjective", "verb", "adverb"]}
KINDS = ["noun", "adjective", "verb", "adverb"]
# Answers that are not written in the family exactly as they appear in the sentence.
FORMS = {"disappeared": "disappear", "disobeyed": "disobey", "overslept": "oversleep", "expectations": "expectation"}

families, items, errors, seen = {}, [], [], set()
for number, line in enumerate((DATA / "families.txt").read_text(encoding="utf-8").splitlines(), 1):
    if not line.strip() or line.startswith("#"):
        continue
    parts = [p.strip() for p in line.split("|")]
    if line.startswith("@"):
        base = parts[0][1:]
        if len(parts) != 5: errors.append(f"{number}: a family needs four parts")
        if base in families: errors.append(f"{number}: repeated family")
        families[base] = {k: [w.strip() for w in p.split(",") if w.strip()] for k, p in zip(KINDS, parts[1:])}
        if not any(base in words for words in families[base].values()): errors.append(f"{number}: {base} is not in its family")
        continue
    if len(parts) != 5:
        errors.append(f"{number}: {len(parts)} fields")
        continue
    level, topic, sentence, base, note = parts
    gaps = re.findall(r"\{([^}]+)\}", sentence)
    if level not in LEVELS: errors.append(f"{number}: level {level}")
    if topic not in TOPICS: errors.append(f"{number}: topic {topic}")
    if len(gaps) != 1:
        errors.append(f"{number}: it needs exactly one gap")
        continue
    if base not in families:
        errors.append(f"{number}: no family for {base}")
        continue
    right = gaps[0].split("/")
    text = re.sub(r"\{[^}]+\}", "___", sentence)
    for answer in right:
        word = FORMS.get(answer.lower(), answer.lower())
        kinds = [k for k in KINDS if word in families[base][k]]
        if not kinds: errors.append(f"{number}: {answer} is not in the family of {base}")
        if topic in TOPICS and not set(kinds) & set(TOPICS[topic]): errors.append(f"{number}: {answer} is not one of the {topic}")
        if word == base: errors.append(f"{number}: the answer is the base word")
    before, after = text.split("___")
    if (not before or before.endswith((". ", "! ", "? "))) != right[0][0].isupper(): errors.append(f"{number}: capital letter")
    article = re.search(r"\b(an?) $", before)
    if article and (article[1] == "an") != (right[0][0] in "aeiou" and right[0] not in ("useful", "useless", "used")) and right[0] != "honest":
        errors.append(f"{number}: a or an before {right[0]}")
    if text in seen: errors.append(f"{number}: repeated sentence")
    seen.add(text)
    items.append({"level": level, "topic": topic, "text": text, "right": right, "base": base,
                  # An invisible joiner keeps "-ous" on one line.
                  "note": re.sub(r"(?<!\w)-(?=\w)", "-\u2060", note)})

unused = set(families) - {i["base"] for i in items}
if unused: errors.append(f"families with no sentence: {unused}")
if errors:
    sys.exit("\n".join(errors))
(DATA / "families.json").write_text(json.dumps({"families": families, "items": items}, indent=1, ensure_ascii=False), encoding="utf-8")
count = collections.Counter((i["topic"], i["level"]) for i in items)
print(len(items), "sentences,", len(families), "families,", sum(len(w) for f in families.values() for w in f.values()), "words")
for t in TOPICS:
    print(f"{t:12}", *[f"{l} {count[t, l]:2}" for l in LEVELS])
