#!/usr/bin/env python3
"""Validate a SKAI Space cfu-data.json against the countable CFU rules.

Usage:
    python validate_cfu.py cfu-data.json

Prints ERRORS (must fix before building cfu.html) and WARNINGS (review by
reading the question again; fix unless there is a clear reason not to).
Exit code 1 if any error. Judgement rules (one defensible answer, mission
relevance, skill alignment) cannot be checked by a script: re-read
references/cfu-rules.md section 5 yourself.
"""
import json, re, sys
from collections import Counter

SKILLS = {
    "Critical thinking", "Creative thinking", "Empathy & perspective-taking",
    "Communication", "Collaboration", "Making and iteration",
    "Agency and self-direction", "Responsible action",
    "Computational thinking", "Coding and algorithms",
}

# grade: (max q words, n options, max option words, max feedback words, exact mix or None)
GRADES = {
    "G3": (8, 3, 3, 15, {"Easy": 7, "Medium": 2, "Hard": 0}),
    "G4": (10, 3, 4, 15, {"Easy": 6, "Medium": 3, "Hard": 0}),
    "G5": (14, 4, 4, 15, {"Easy": 4, "Medium": 5, "Hard": 0}),
    "G6": (22, 4, 8, 25, {"Easy": 3, "Medium": 3, "Hard": 3}),
    "G7": (25, 4, 10, 25, {"Easy": 3, "Medium": 3, "Hard": 3}),
    "G8": (35, 4, 12, 25, None),  # mostly Medium and Hard
}
LEVEL = {"Easy": 0, "Medium": 1, "Hard": 2}
BANNED = [
    r"\ball of the above\b", r"\bnone of the above\b", r"\bboth [a-d] and [a-d]\b",
    r"\btrue or false\b", r"\bselect all\b", r"\bexplain in your own words\b",
    r"\blook at the (diagram|picture|image)\b",
]
NEGATIVES = re.compile(r"\b(not|never|except|n't)\b|n't\b", re.I)
STOP = set("""a an the is are was were be to of in on at for and or but with by from
it its this that these those you your we our they their he she his her what which who
whom why how when where do does did can could should would will shall may might must
has have had than then so if as up out into about now next first after before""".split())


def words(text):
    """Count words: tokens with a letter or digit (ignores →, ___, punctuation)."""
    return len([t for t in re.split(r"\s+", text.strip()) if re.search(r"[A-Za-z0-9ऀ-ॿ]", t)])


def content_words(text):
    return {w.lower() for w in re.findall(r"[A-Za-z']+", text) if len(w) > 3 and w.lower() not in STOP}


def main(path):
    data = json.load(open(path, encoding="utf-8"))
    E, W = [], []
    grade = data.get("grade")
    if grade not in GRADES:
        print(f"ERROR: grade must be one of {list(GRADES)}, got {grade!r}")
        return 1
    max_q, n_opt, max_opt, max_fb, mix = GRADES[grade]
    letters = "ABCD"[:n_opt]

    for k in ("mission", "skills", "questions"):
        if not data.get(k):
            E.append(f"missing '{k}'")
    if data.get("mode") not in ("self", "group"):
        E.append("mode must be 'self' or 'group'")
    skills = data.get("skills", [])
    if len(skills) != 3 or len(set(skills)) != 3:
        E.append(f"need exactly 3 different skills (focus first), got {skills}")
    for s in skills:
        if s not in SKILLS:
            E.append(f"skill {s!r} is not a framework skill name (check spelling/casing)")

    qs = data.get("questions", [])
    if len(qs) != 9:
        E.append(f"need exactly 9 questions, got {len(qs)}")

    seen_q = set()
    for i, q in enumerate(qs):
        tag = f"Q{q.get('q', i + 1)}"
        num = q.get("q")
        if num != i + 1:
            E.append(f"{tag}: questions must be numbered 1-9 in order (position {i + 1})")
        if len(skills) == 3 and i < 9 and q.get("skill") != skills[i // 3]:
            E.append(f"{tag}: skill should be {skills[i // 3]!r} (Q1-3 focus, Q4-6 second, Q7-9 third), got {q.get('skill')!r}")
        text = q.get("question", "")
        wc = words(text)
        if wc > max_q:
            E.append(f"{tag}: question has {wc} words, {grade} max is {max_q}")
        if text.lower() in seen_q:
            E.append(f"{tag}: duplicate question text")
        seen_q.add(text.lower())

        opts = q.get("options", [])
        if len(opts) != n_opt:
            E.append(f"{tag}: {grade} needs {n_opt} options, got {len(opts)}")
        for j, o in enumerate(opts):
            if re.match(r"^\s*[A-Da-d][).:]\s", o):
                E.append(f"{tag}: option {j + 1} starts with a letter prefix; store plain text, the page adds A)/B)")
            ow = words(o)
            if ow > max_opt:
                E.append(f"{tag}: option {letters[j] if j < len(letters) else j} has {ow} words, {grade} max is {max_opt}")
        if len({o.strip().lower() for o in opts}) != len(opts):
            E.append(f"{tag}: two options are the same")

        blob = " ".join([text] + opts).lower()
        for pat in BANNED:
            if re.search(pat, blob):
                E.append(f"{tag}: banned pattern '{pat.strip(chr(92) + 'b')}'")

        c = q.get("correct")
        if c not in letters:
            E.append(f"{tag}: correct must be one letter from {letters}, got {c!r}")
        elif len(opts) == n_opt:
            ci = letters.index(c)
            lens = [words(o) for o in opts]
            if lens[ci] == max(lens) and lens.count(max(lens)) == 1 and max(lens) - sorted(lens)[-2] >= 2:
                W.append(f"{tag}: correct option is clearly the longest (rule 22)")
            if re.search(r"\d", opts[ci]) and not any(re.search(r"\d", o) for k2, o in enumerate(opts) if k2 != ci):
                W.append(f"{tag}: only the correct option has a number (rule 22)")
            if re.search(r"\bbecause\b", opts[ci], re.I) and not any(re.search(r"\bbecause\b", o, re.I) for k2, o in enumerate(opts) if k2 != ci):
                W.append(f"{tag}: only the correct option gives a reason (rule 22)")
            shared = content_words(text) & content_words(opts[ci])
            others = set().union(*[content_words(o) for k2, o in enumerate(opts) if k2 != ci]) if n_opt > 1 else set()
            leak = shared - others
            if leak:
                W.append(f"{tag}: word(s) {sorted(leak)} appear in the question and only in the correct option (rule 19)")

        if NEGATIVES.search(text):
            neg = NEGATIVES.search(text).group(0)
            if grade in ("G3", "G4", "G5"):
                W.append(f"{tag}: negative word '{neg}' in question; avoid negatives (rule 12)")
            elif neg not in ("NOT", "NEVER", "EXCEPT"):
                W.append(f"{tag}: negative '{neg}' should be avoided, or written in CAPITALS at G6+ (rule 12)")

        if grade == "G3" and any(int(n) > 5 for n in re.findall(r"\d+", blob)):
            W.append(f"{tag}: G3 numbers should be counting up to 5 only")

        fb = q.get("feedback", "")
        if not fb.strip():
            E.append(f"{tag}: feedback is empty")
        elif words(fb) > max_fb:
            E.append(f"{tag}: feedback has {words(fb)} words, {grade} max is {max_fb}")
        if fb.strip().lower().rstrip("!.") in ("correct", "well done", "wrong, try again", "good job"):
            E.append(f"{tag}: feedback must explain WHY (rule 27)")
        if not q.get("skill_meaning", "").strip():
            W.append(f"{tag}: 'skill_meaning' is empty")
        d = q.get("difficulty")
        if d not in LEVEL:
            E.append(f"{tag}: difficulty must be Easy, Medium or Hard, got {d!r}")
        if d == "Hard" and grade in ("G3", "G4", "G5"):
            E.append(f"{tag}: no Hard questions at {grade}")
        if q.get("review_notes"):
            W.append(f"{tag}: review note -> {q['review_notes']}")

    # answer key spread
    key = [q.get("correct") for q in qs]
    run = 1
    for a, b in zip(key, key[1:]):
        run = run + 1 if a == b else 1
        if run > 2:
            E.append(f"answer key {''.join(map(str, key))}: same letter more than twice in a row (rule 25)")
            break
    cnt = Counter(key)
    ideal = len(qs) / n_opt if n_opt else 0
    for L in letters:
        if cnt.get(L, 0) == 0 and len(qs) == 9:
            W.append(f"answer key {''.join(map(str, key))}: letter {L} is never correct; spread letters evenly (rule 25)")
        elif cnt.get(L, 0) > ideal + 1.5:
            W.append(f"answer key {''.join(map(str, key))}: letter {L} used {cnt[L]} times; spread letters evenly (rule 25)")

    # difficulty mix and order
    diffs = [q.get("difficulty") for q in qs]
    dc = Counter(diffs)
    if mix and len(qs) == 9:
        got = {k: dc.get(k, 0) for k in mix}
        if got != mix:
            msg = f"difficulty mix {got} should be {mix} for {grade}"
            # G3-G5 bank examples vary slightly; G6/G7 is strict E-M-H per skill
            (E if grade in ("G6", "G7") else W).append(msg)
    if grade == "G8" and dc.get("Easy", 0) > 3:
        W.append(f"G8 should be mostly Medium and Hard (e.g. 2 Easy, 4 Medium, 3 Hard); got {dict(dc)}")
    for s in range(0, min(len(qs), 9), 3):
        block = [LEVEL.get(x, 0) for x in diffs[s:s + 3]]
        if block != sorted(block):
            E.append(f"Q{s + 1}-{s + 3}: within a skill order Easy -> Medium -> Hard, got {diffs[s:s + 3]} (rule 30)")
        if grade in ("G6", "G7") and diffs[s:s + 3] != ["Easy", "Medium", "Hard"]:
            E.append(f"Q{s + 1}-{s + 3}: {grade} needs Easy, Medium, Hard within each skill")

    print(f"{data.get('mission')} ({grade}, {data.get('mode')}): {len(E)} error(s), {len(W)} warning(s)")
    for e in E:
        print("  ERROR  ", e)
    for w in W:
        print("  WARNING", w)
    if not E:
        print("  OK: countable rules pass. Now re-read the judgement checks in references/cfu-rules.md section 5.")
    return 1 if E else 0


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print(__doc__)
        sys.exit(2)
    sys.exit(main(sys.argv[1]))
