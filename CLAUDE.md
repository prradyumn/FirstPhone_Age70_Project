# First Phone, Age 70 — project context

Read this first. It carries the full context of the project so far: the brief, the design decisions, how the code is laid out, and how to build and test it. (Named CLAUDE.md so Claude Code picks it up automatically in VS Code; it is plain Markdown for everyone else.)

## 1. What this is

An 8-stage, ~25-minute learning game for **SKAI Space · Design & Innovation · Grade 6**. The original brief is in `docs/First_Phone_Age_70_Mission_Brief.pdf`.

**Problem statement shown to the player:** Dadi (70) is getting her first smartphone for Diwali. She runs the farm and keeps the accounts but has never used a touchscreen, and once the phone reaches her village nobody can help her. The player sets the phone up, then plays *as Dadi* (her eyes, hands, language, sunny courtyard) until she can call them on her own. You win when Dadi calls you.

**Learning objectives the game must convey**

1. Empathy: designing for someone else means using it through *their* context (eyes, hands, language, place), not your own taste.
2. Prototyping as thinking: a first prototype exists to show you what is wrong.
3. One question per prototype: each build loop answers one question with one change, then you test and log.
4. Fixes can regress: a change for one task can break an earlier one (Dadi's Day re-checks all tasks).
5. Set a "good enough" standard before shipping.
6. Ideas vs features: a design principle should transfer to a new user (Raghu Kaka) whose needs differ.
7. Looks (wallpapers) score 0 — they don't help Dadi call you.

## 2. Stage flow (scene functions in `game/src` + `game/world/`)

The **world version is the game** (merged into `main`; the old slide-style entry page was removed and lives only in git history).
Stage 3 runs in a three.js courtyard; every other stage uses the clean 2D screens in `src/`. Without WebGL, Stage 3 falls back to the 2D screens.

| # | Stage | Scenes |
|---|-------|--------|
| 0 | Title + problem statement | `sTitle` → `sProblem` (in 08_guide.js) |
| 1 | The Gift | `sGift` (Dadi's voice note + YOUR MISSION card) → `sGuess` (pinned guess, unscored) |
| 2 | Your Setup | `sSetup` (STEP 1 apps → NEXT → STEP 2 size + wallpaper → DONE, 60 s clock) |
| 3 | Be Dadi (3D world, `world/stage3.js`) | `wBeDadiIntro` (fly-in, her 4 needs shown on real things) → `wFindPhone` (walk to the gift) → `openGift` → `wPlay` (play as Dadi via `playArena`, ≥3 Discovery Cards) → lanterns → `sUnlock` (guess vs reality) |
| 4 | Fix It (prototype sprint) ×3 rounds | `sAsk` (pick ONE question) → `sBuild` (only the matching tool) → `sTest` → `sLog` (what changed: before/after phone + numbers) → `sLogAsk` (did it help?) |
| 5 | Dadi's Day (4 jobs) | `sDayIntro` → `sDayPrep` (job + Dadi's line; START JOB / CHANGE PHONE FIRST via `quickBuild` with ★ suggested tools) → `sDayPlay` → `sDayAfter` (4-panel replay grid, regressions flagged) |
| 6 | Ready to Ship? | `sStandard` (pick standard tiles) → `sCheck` |
| 7 | Raghu Kaka (no hints, 2 rounds) | `sRaghuIntro` → `sRaghuBuild` (tag each change with one of his 4 needs) → `sRaghuTest` (call Mohan, then answer in pocket) → `sRaghuResult` → `sPrinciple` |
| 8 | Phone Ships | `sCall` (Dadi calls you) → `sResults` (badge, skill line, design log) → **Next** opens `cfu.html` (SKAI CFU) |

`gate(n, fn)` in 07_motion.js shows the full-screen stage card once before a stage's first scene; every stage card repeats the mission line.

## 3. Code layout

Plain HTML/CSS/JS, no framework, no bundler. Fixed **1920×1080 logical stage**, scaled to fit the window (`fit()`); the 3D world canvas sits behind it.

```
game/
  index.html        THE GAME: fonts, game.css, world.css, GSAP 3.13, three.js 0.170 (importmap), world-core.js, world/main.js
  game.css          all 2D styles (SKAI Design & Innovation tokens at top)
  world.css         world-mode styles (stage goes see-through, world titles/callouts)
  world-core.js     BUILT FILE — never edit; run build.sh (concatenation of src/)
  build.sh          src/ → world-core.js, then syntax-checks world/*.js
  src/01_core.js    helpers, APPS/CONTACTS, state S + evidence log S.ev, SFX, voice-over speak(), comic speech bubbles say()
                    (queued, read-along, whenQuiet()), points, chrome, cta(), modal, scene(), nudge()
  src/02_phone.js   Phone(parent, opts) simulator with Dadi/Raghu simulation layers; awards Discovery Cards
  src/03_rules.js   CARDS, DLINES/RLINES, toolkit TK, QTILES, TASKS + evaluate(), toolkitPanel()
  src/04_stages_a.js Stages 1–4, choiceScreen(), personaStrip(), hero(), playArena() (+ phoneSteps() how-to list)
  src/05_stages_b.js Stages 5–8, quickBuild(), taskStrip()
  src/07_motion.js  GSAP wrappers (Motion.*), stage cards + gate(), shrinkOut()
  src/08_guide.js   hand pointer + soft glow (point/next), the NEVER-STUCK idle system, objective bar, coach() tutorials, sProblem()
  world/main.js     boots the game; swaps in the 3D Stage 3; exposes window.__G / window.__W for tests; ?at=3 jumps to Stage 3
  world/engine.js   three.js renderer, toon look, paper cut-out characters, tap-to-walk, quest markers, camera shots/fly
  world/courtyard.js Dadi's courtyard level (+ Blender props in world/models/*.glb)
  world/stage3.js   Stage 3 flow in the world
  cfu.html          BUILT FILE — the end-of-mission check (see "End-of-mission check" below)
  cfu-data.json     the 9 CFU questions (edit this, then rebuild cfu.html)
  cfu-review.csv    the same questions in SKAI CFU Bank columns, for reviewer sign-off
  assets/           webp art (CHR-*, ICN-*, WP-*, STG-*, FX-*, KEY-*) and assets/vo/*.mp3 voice-over
```

**Build order matters:** `01 02 03 04 05 07 08` (see build.sh).

### Key conventions
- Every screen calls `scene(name)`, which clears the old scene, tours, the dialogue queue, the idle hook, the build clock and live phones.
- Every screen sets `HINTS[name]`, calls `nudge(...)` with the next action, and has one primary `cta()`. Gated CTAs use `{ off: true }` (hidden) then `btn.setOff(false)` (pops in with the hand).
- Coach tours: `coach(key, steps, onDone, delay)`, once each. Steps `{ el, t, d }` (QUICK LOOK) or `{ el, t, d, doIt: true, until? }` (YOUR TURN).
- Evidence for the design log goes in `S.ev`. Points: Discovery Card +50, task +100, build inside the clock +20, looks +0.

## 4. Run, build, test

```bash
cd game && ./build.sh                 # after editing anything in src/ or world/
python3 -m http.server 8777           # from game/, then open http://localhost:8777  (index.html?at=3 jumps to Stage 3)
```
The game needs http (ES modules); file:// will not load the 3D world.

Automated checks (Playwright, software WebGL), from `tools/`:
```bash
npm install && npx playwright install chromium
PORT=8777 node play.js        # full playthrough: all 8 stages incl. the 3D Stage 3, then cfu.html (answers all 9); prints POINTS, CFU, ERRORS []
PORT=8777 node world.js       # Stage 3 only, screenshots world_*.png
NOCOACH=1 PORT=8777 node shots.js sGuess sAsk sBuild sDayPrep:0   # jump to 2D scenes & screenshot → ../shots/
PORT=8777 node tutorial.js    # the YOUR TURN tutorials (+ checks taps outside the target are blocked)
python3 mont.py out sGuess sAsk   # 2-up montage (needs Pillow; /usr/bin/python3 has it)
```

## 5. Design system & UX decisions (keep these)
- **Skin:** SKAI Figma design system, *Design & Innovation* skin. Fonts: Chakra Petch (headings/buttons), Inter (body), Noto Sans Devanagari. Colours: purple #5B2E85, cyan #22D3EE, teal #20C4DD, yellow #FEE714 (see `:root` in game.css). The structure of the source Figma page is in `design/`.
- Big, bold text and big targets; one primary action per screen; yellow nudge bubble from the hint bulb always says what to do next.
- Problem statement is stated clearly up front (`sProblem`), with a mission banner and four step chips.
- Tutorials use a **soft spotlight**: blurred, dimmed background, feathered rounded cut-out around the target, and a white tip card with an arrow. No hard square outlines.
- **Declutter pass (latest):** play screens = persona card | phone | task + cards. Setup = one tabbed panel + phone. Sprint build shows only the one unlocked tool. Full toolkits are grouped into tabs. The pinned guess shows only until the guess-vs-reality reveal (stage ≤ 3).
- **Realistic phone (latest):** metal frame with side buttons, punch-hole camera, SVG status icons, 3-button Android nav, glass reflection, clock widget (small icon size only), frosted dock with Phone/Messages/Chat/Camera (only when > 6 apps, not large icons, not high contrast), white status bar inside apps.
- English-only UI; Dadi's simulated view shows squiggles for text she can't read (numbers stay readable).
- **Voice-over (ElevenLabs):** every spoken line has a recorded clip in `game/assets/vo/<who>_<key>.mp3` (39 clips: all `DLINES` incl. the `gift` voice note, all `RLINES`). `speak()` plays the clip; if it is missing or can't play, the browser's speechSynthesis reads the line instead. Subtitles stay on screen either way.
  - Voices (in `tools/vo/voices.json`): Dadi = *Solly Rajan Philips* (`n4fEDQwxuAjplyp0aJy4`), Raghu Kaka = *Shiv – Mature Deep Voice* (`LrnwgcdTLxc99sutUxGU`), model `eleven_multilingual_v2`.
  - After changing or adding a line in `DLINES`/`RLINES`: `ELEVENLABS_API_KEY=... node tools/vo/generate_vo.js <id>` (e.g. `dadi_start`), or with no ids to make only missing clips; `--force` remakes all. The key comes from the environment and is never stored in the project. `tools/vo/vo-manifest.json` lists every clip and its text.
  - Dadi's final call clip says "Beta"; the subtitle shows the student's name (`opts.vo: 'final'`).

### Grade 5 simplicity rules (keep these; added in the simplification pass)
Audience is a Grade 5 student (the brief says Grade 6; designing for Grade 5 reading level serves both).
- **One "where am I" + one "what to do".** The top bar (`#objective`, `objFor()`) only shows `STAGE n OF 8 · name · step`; the pinned guess rides in it until the reveal. The yellow `nudge()` is the only "do this now" line. No ribbons, no repeated instruction cards.
- **`setStage(n)` uses the brief's stage number (1–8)**, so the rail, the Info modal and `S.ev.cards[].stage` agree.
- **No mission countdown.** The clock pill in the top-right only appears during 60-second builds (`#ctrlBar.building`).
- **Kid words:** short sentences, no unexplained jargon ("Prototype 1: a quick first try", "feature = one button, idea = WHY it works"). UI says "job" for tasks and "round" for loops. Body text ≥ ~20px at 1920 logical.
- **Everything traces back to the persona:** every Discovery Card's `ctx` is one of Dadi's EYES/HANDS/LANGUAGE/PLACE; Raghu's tags are exactly his 4 `CTX_RAGHU` needs (tap chips, no dropdowns).
- **Scaffolds fade:** Stage 4 = one unlocked tool; Stage 5 = all tools with a `★ TRY THESE` tab (`DAY[].tools`); Stage 6–7 = all tools, no suggestions; Stage 7 has no hints.
- **Cards are earned by playing:** passive cards (blur, sun, script, many apps) are queued with `soon()` in the phone and only start once the student taps the phone as Dadi (`arm()`), never during a tour. Patience only drains after that too.
- Coach tours are 2–3 steps max, and only where a new kind of interaction appears.

### End-of-mission check (CFU) — SKAI CFU builder rules
- Built with the **skai-cfu-builder** skill (rules: 9 single-answer MCQs = 3 skills × 3, grade limits, 39 writing rules). Tooling in `tools/cfu/`:
  `scripts/validate_cfu.py`, `scripts/build_cfu_html.py`, `assets/cfu-template.html` (the SKAI template), `theme.json` (the game's SKAI tokens).
- **Grade 6, self mission. Skills (from the brief, focus first): Empathy & perspective-taking · Agency and self-direction · Creative thinking.**
  Each skill Easy → Medium → Hard; answer key `B D C A B D C A B`; wrong options come from the brief's "Where students get stuck".
  Review note: Q9 (Kamla Ben carrying water pots) is a new transfer case, not shown in the game.
- Edit `game/cfu-data.json`, then rebuild (it validates first and stops on errors):
  `python3 tools/cfu/scripts/build_cfu_html.py game/cfu-data.json --out game/cfu.html --theme tools/cfu/theme.json --font-link "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Inter:wght@400;600;800&display=swap" --csv game/cfu-review.csv`
- Flow: the results screen (`sResults`, last screen) has a **Next** button → `window.location.href = 'cfu.html'`. The quiz opens on Q1, shows no right/wrong until the end, then the score by skill and the answers with "why". "Back to mission" → index.html. The page fires `skai:cfu-complete` / postMessage for an LMS.

## 6. Linked work (outside this folder)
- **Live game (Claude artifact):** https://claude.ai/artifact/7S2bTP1LZWbpef97TCuXos
- **Storyboard + game flow doc (Claude Docs):** https://claude.ai/artifact/3Ko49sdjtWddj3pbEMZqsz
- **Figma screens & components:** file key `i1s32kxi5dmWJZp3qdQrPe` (pages: Screens S01–S19, Components, Asset List), in the SwiftChat team.
- **SKAI source design system:** https://www.figma.com/design/iJdgDiZbq1olpbazhfncqZ/SKAI-final?node-id=618-12456
- **2D art:** made with ChatGPT; PNG originals sit in the parent `Dadis_Shoes_Assets` folder (see its `CONTEXT.md` and `manifest.csv` for the art bible). The game uses webp copies in `game/assets/`.
- **3D blockouts (Blender 5.x, bpy):** `blender/` — scripts `a01_phone.py`, `a02_gift_props.py`, `a03_scenes.py`, `lib.py`; outputs (.blend/.glb/previews) in `blender/out/`. Not yet used in the web game.

### Never stuck, no empty space, mission always in view (latest) — keep these
- **Idle system (08_guide.js), every screen:** 4 s idle → hand + soft glow on the next thing (`G.idleHook` can supply it, e.g. the gift in the 3D world); 10 s → the yellow line pulses and the bulb wiggles; 18 s → the screen's full hint pops up by the bulb (`hintPop`, not in Raghu's no-hints stage); repeats gently; pauses while someone talks; any tap resets. Phone screens also glow the exact thing to tap after 5 s (`phoneSteps`).
- **No empty half-screens:** choice screens use `choiceScreen()` (the person it is about on the left, question + options in a right column); build screens show Dadi under the question; the call screen shows you answering.
- **Mission always in view:** YOUR MISSION card on the gift screen, the mission line on every stage card, the skill line on results.

### Clean screens + pacing — keep these
The owner's rule: **each screen = the character, their dialogue, and the one action. Nothing layered on top.** If a screen needs more, split it into two screens.
- No blurred photo wallpapers behind screens (`setBG` is a no-op, `#bg`/`.decor` hidden); tutorials dim without blur; no full-screen effect overlays during play (the POV whip and card freeze were removed from play screens; `Motion.pov`/`cardMoment` still exist but are not used). Play screens: persona picture (`hero`) + bubble + phone + one job panel; no persona strip there.
- **Dialogue never overlaps:** `say()` queues lines (`sayQ`); a line finishes (voice ended) and stays `SAY_HOLD` (1.3 s) before the next shows; duplicates are dropped; `scene()` clears the queue (`sayReset`).
- **Nothing rushes past a line:** use `whenQuiet(cb)` instead of fixed `setTimeout`s; buttons that follow a line appear only when it has finished. After a phone job the game waits for the player: SEE WHAT CHANGED (Fix It test), HOW DID IT GO? (Dadi's Day), NEXT JOB / SEE WHAT HAPPENED (Raghu), SEE MY CARDS (world lanterns).
- Split screens: Learn = "What changed for Dadi?" (before/after phone, numbers, Dadi's reaction) → `sLogAsk` "Did your change help?" (just the answers). Day job screen = job title + Dadi + her line. Raghu intro = Raghu + his line.
- Automatic Discovery Cards are spaced out on the phone (small 3 s, words 7 s, glare 11 s, many apps 16 s after the first tap).

### Declutter pass 2 — keep these
A 24-year-old tester "didn't know what to figure out and clicked randomly", so every screen now follows:
- **One thing to look at, one instruction (yellow nudge, bottom-left, never under a button), one button.** Disabled buttons are hidden (`.cta.off`), and pop in when they can be pressed. Where two choices are real, the recommended one is solid and the other is `cls: 'ghost'` (Day job: START JOB vs CHANGE PHONE FIRST; Ship check: whichever matches the result; Results: COPY LOG vs play again).
- **No repeats:** no side rail, no decorative bottom lines; the ASK›BUILD›TEST›LEARN steps (`stepper()`) and the 1–4 job dots (`taskStrip()`) live inside the top bar. Screens use `.title` + one quiet `.lead` line instead of purple restating slabs.
- **Persona:** `personaStrip(sc, who)` (avatar + 4 needs; needs light up via `lightNeed()` when a card names them) + `hero(sc, img)` picture, instead of the big persona panel.
- **Build screens show only that step:** Setup = STEP 1 apps → NEXT → STEP 2 size + wallpaper → DONE (no tabs). Sprint build = question bubble + phone + the ONE tool (no wallpaper; TEST AS DADI appears only after a change). Day "change phone" = only the ★ suggested tools, `More tools ▾` opens the rest; no LOOKS tab after Stage 2. Raghu build = his strip + tools; the "why this change?" panel appears only after the first change.
- **Tutorials are "your turn", not reading:** `coach()` steps with `doIt: true` (optional `until: () => bool`) spotlight the real target, block every other tap, and move on by themselves once the player has done it. Used for: first app tap (Setup), size pick, first phone tap as Dadi (classic + world), first one-tool change, first ★ tool, first Raghu need tag. Plain look steps are "QUICK LOOK" with NEXT. `scene()` closes any open tour cleanly.
- Idle hand pointer appears after 4 s (6 s on play screens).
- **Phone screens explain themselves:** `phoneSteps(kind, target, cfg)` gives each job's numbered "how to do it" steps (each knows its phone screen `on` and what to tap `sel`). `playArena` shows them under YOUR JOB, ticks them off as `phone.screen` changes, mirrors the current step in the nudge, and after ~5 s without a tap makes the target glow (`.tapme`) with the hand pointer. No glow/pointer in Raghu Kaka's no-hints stage (the step list stays: it is how to use a phone, not a design hint).
- **Speech bubbles (`say`)** are comic bubbles: if the speaker is on screen (`img.hero`/`img.char`, or the 3D Dadi via `window.sayAnchor.dadi`) the tail points at their head, `{ near: true }` places the bubble just above them, and their picture bobs while talking (`.talking`; world: `Cutout.talking` via `saystart`/`saydone` events); otherwise their face sits on the bubble. Words pop in one by one in time with the VO clip, current word in yellow (read-along). Effect ideas from the reel libraries: box-flash captions (@artzenmedia), drop-down entrance (@alexeidelacuesta), main-character focus (Will Vail).
- **Cinematic beats** (ideas from the reel libraries, built as game animation in `07_motion.js` + `game.css`):
  1 `Motion.pov(label)` blur + whip into the persona's view whenever a play screen opens (playArena); 2 `Motion.cardMoment(id)` main-character freeze per Discovery Card (world grey, Dadi in colour, card label, flash + hit; queued, never on top of the POV); 3 `sLog` before/after match cut: two Dadi-view phones (`S.preBuild` vs `S.cfg`) split by a draggable seam; 4 `sDayAfter` 4-panel replay grid (`.dgrid`), regressions flash orange with a BROKE! stamp; 5 squiggles "boil" (`.view-dadi .sq`); 6 `Motion.sunWash(phoneEl)` on the glare card; 7 `Motion.shrinkOut(then, label)` stage endings fly into the design log; 8 the POV whip also runs in the world; 9 world fly-in shows the stage name painted on the courtyard floor (`floorTitle`); 10 `SFX.whoosh`/`SFX.hit`, birdsong ducks under voice lines.
  - GSAP `lagSmoothing(0)`: animations keep real time on slow machines, so callbacks that move the game on never stall.
  - Stage cards (`Motion.stageCard`) always build the next stage, even if tapped away early (was a dead end).
- **Highlights are light, never outlines.** Tour spotlight = a heavily feathered cut-out (`holeMask`, feather grows with target size) + a dark that falls off with distance (`dimFalloff`) + a faint warm halo; idle hint = a soft cyan bloom; the one-tool row = soft glow; in the world, a pool of light (`.w-ping`, ground `GLOWDISK`) instead of rings.
- Checks: `tools/play.js` (full run), `tools/tutorial.js` (tutorial shots + "outside click blocked"), `NOCOACH=1 node tools/shots.js …`.

## 6b. World version (now the main game)
Goal: turn the slide-like game into a small indie game: **semi-cartoon, restricted open world, mostly the 2D art standing in a three.js diorama, uncluttered, a few wow moments; mission LOs first.** The classic game (`index.html`, branch `main`) is untouched and still builds from the same `src/`.

- **Entry:** `game/world.html` (needs http, ES modules). `?at=3` jumps straight to the world stage.
- **How it plugs in:** `build.sh` also writes `world-core.js` (all classic src minus `06_boot`). `world/main.js` boots, and swaps in world versions of stages (`window.sBeDadiIntro = …`). Stages without a world version run as the classic screens, so the game is always complete. No WebGL → everything stays classic.
- **Files:** `world/engine.js` (renderer, toon look + ink outlines, sky/sun/clouds, `Cutout` paper characters from the CHR art, tap-to-walk with walk area + colliders, quest `hotspot()` with a glowing footstep trail, camera `shot()`/`fly()` curves/`follow()`, `punch`/`shake`/`whoosh` juice, camera kept out of `W.solids`), `world/courtyard.js` (Dadi's courtyard level + Blender props from `world/models/*.glb`), `world/stage3.js` (Stage 3 flow), `world.css`.
- **Stage 3 in the world:** fly-in through the gate → "Now YOU are Dadi" → her 4 needs pinned on real things (glasses on the shelf, her hands, Hindi calendar, the sun) → walk to the Diwali gift on the cot → it opens, phone rises → classic phone sim as Dadi in her courtyard (cards light up her needs) → cards rise as sky lanterns → iris wipe → classic `sUnlock`.
- **UI rules in the world:** one glowing quest marker + footstep trail + the yellow nudge = the only "what to do"; persona strip (Dadi + 4 needs) top-left; no extra panels while walking.
- **Test:** serve `game/` (e.g. `python3 -m http.server 8778`), then `PORT=8778 node tools/world.js` → screenshots `shots/world_*.png`, prints `ERRORS []`.
- **Next stages to convert:** 1 The Gift (your city room), 2 Setup (workbench), 4 Fix It (workbench ↔ village trips), 5 Dadi's Day (4 jobs at 4 places, morning→evening light), 7 Raghu Kaka (pasture), 8 Phone ships (your phone rings). Art gap: characters are single ~500 px poses; higher-res cut-outs would help close-ups.

## 7. Ideas / open items
- Optional: swap 2D wallpapers in play screens for renders of the 3D courtyard/pasture.
- Voice-over clips are done (ElevenLabs). Re-run `tools/vo/generate_vo.js` for any line you change.
- Keep `tools/play.js` passing after any change to selectors, CTAs or scene names.
