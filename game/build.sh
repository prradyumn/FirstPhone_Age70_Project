#!/usr/bin/env bash
# Concatenate src/ into game.js (order matters: 06_boot must be last)
# and into world-core.js (same logic, no boot: world/main.js boots the world version)
cd "$(dirname "$0")"
CORE="src/01_core.js src/02_phone.js src/03_rules.js src/04_stages_a.js src/05_stages_b.js src/07_motion.js src/08_guide.js"
cat $CORE src/06_boot.js > game.js
cat $CORE > world-core.js
node --check game.js && node --check world-core.js && echo "game.js + world-core.js rebuilt OK"
for f in world/*.js; do node --check --input-type=module < "$f" || exit 1; done && echo "world/*.js syntax OK"
