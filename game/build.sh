#!/usr/bin/env bash
# Concatenate src/ into world-core.js (the game's shared logic: phone simulator, rules, stage screens).
# index.html loads world-core.js, then world/main.js (ES module) boots the game and swaps in the 3D world stages.
cd "$(dirname "$0")"
CORE="src/01_core.js src/02_phone.js src/03_rules.js src/04_stages_a.js src/05_stages_b.js src/07_motion.js src/08_guide.js"
cat $CORE > world-core.js
node --check world-core.js && echo "world-core.js rebuilt OK"
for f in world/*.js; do node --check --input-type=module < "$f" || exit 1; done && echo "world/*.js syntax OK"
