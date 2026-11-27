#!/usr/bin/env bash
# Concatenate src/ into game.js (order matters: 06_boot must be last)
cd "$(dirname "$0")"
cat src/01_core.js src/02_phone.js src/03_rules.js src/04_stages_a.js src/05_stages_b.js src/07_motion.js src/08_guide.js src/06_boot.js > game.js
node --check game.js && echo "game.js rebuilt OK"
