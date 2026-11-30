#!/usr/bin/env python3
"""Build cfu.html (and an optional review CSV) from cfu-data.json.

Usage:
    python build_cfu_html.py cfu-data.json --out path/to/game/cfu.html
        [--theme theme.json]        # {"--cfu-bg": "#0b2545", "--cfu-font": "'Fredoka', sans-serif", ...}
        [--font-link URL]           # e.g. a Google Fonts css2 URL the game already uses
        [--report-js snippet.js]    # JS run with `result` when the quiz ends (e.g. the game's own save call)
        [--csv cfu-review.csv]      # same columns as the SKAI CFU Bank, for teacher/reviewer sign-off
        [--force]                   # build even if the validator reports errors (not recommended)

Runs validate_cfu.py first and stops on errors.
"""
import argparse, csv, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(HERE, "..", "assets", "cfu-template.html")
THEME_KEYS = {"--cfu-bg", "--cfu-surface", "--cfu-surface-2", "--cfu-text", "--cfu-muted",
              "--cfu-accent", "--cfu-accent-text", "--cfu-correct", "--cfu-wrong",
              "--cfu-radius", "--cfu-font"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("data")
    ap.add_argument("--out", required=True)
    ap.add_argument("--theme")
    ap.add_argument("--font-link")
    ap.add_argument("--report-js")
    ap.add_argument("--csv")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()

    rc = subprocess.call([sys.executable, os.path.join(HERE, "validate_cfu.py"), a.data])
    if rc != 0 and not a.force:
        print("\nStopped: fix the errors above, then build again.")
        sys.exit(1)

    data = json.load(open(a.data, encoding="utf-8"))
    html = open(TEMPLATE, encoding="utf-8").read()

    payload = json.dumps(data, ensure_ascii=False).replace("</", "<\\/")
    html = html.replace("__CFU_DATA_JSON__", payload)

    if a.theme:
        theme = json.load(open(a.theme, encoding="utf-8"))
        bad = [k for k in theme if k not in THEME_KEYS]
        if bad:
            print(f"Unknown theme keys {bad}; allowed: {sorted(THEME_KEYS)}")
            sys.exit(1)
        css = " ".join(f"{k}: {v};" for k, v in theme.items())
        html = html.replace("/*__THEME_OVERRIDES__*/", css)

    if a.font_link:
        html = html.replace("<!--__FONT_LINK__-->",
                            f'<link rel="preconnect" href="https://fonts.googleapis.com">\n'
                            f'<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
                            f'<link rel="stylesheet" href="{a.font_link}">')

    if a.report_js:
        snippet = open(a.report_js, encoding="utf-8").read()
        html = html.replace("/*__REPORT_HOOK__*/", "try {\n" + snippet + "\n} catch (e) { console.error(e); }")

    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    open(a.out, "w", encoding="utf-8").write(html)
    print(f"Wrote {a.out}")

    if a.csv:
        L = "ABCD"
        with open(a.csv, "w", newline="", encoding="utf-8-sig") as f:
            w = csv.writer(f)
            w.writerow(["Grade", "Mission", "Skill", "Q#", "Question", "Options", "Correct",
                        "Feedback (why)", "What this skill means here", "Difficulty", "Review notes"])
            for q in data["questions"]:
                opts = "\n".join(f"{L[k]}) {o}" for k, o in enumerate(q["options"]))
                w.writerow([data["grade"], data["mission"], q["skill"], q["q"], q["question"], opts,
                            q["correct"], q["feedback"], q.get("skill_meaning", ""), q["difficulty"],
                            q.get("review_notes", "")])
        print(f"Wrote {a.csv}")


if __name__ == "__main__":
    main()
