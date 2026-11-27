/* World version boot (indie branch).
   The classic game (world-core.js) runs as usual; stages that have a world version are swapped in here.
   Converted so far: Stage 3 (Be Dadi). Everything else is the classic screen, so the game is always complete.
   If WebGL is missing, every stage stays classic. */
import { W, init } from './engine.js';
import { wBeDadiIntro, buildWorld } from './stage3.js';

const classic = { sBeDadiIntro: window.sBeDadiIntro };
const ok = init();
window.sBeDadiIntro = () => wBeDadiIntro(classic.sBeDadiIntro);
if (ok) buildWorld().catch(e => console.error('world build failed', e)); /* load the village while the player is on the title */

buildChrome(); fit();
window.__G = { S, sProblem, sTitle, sGift, sGuess, sSetupIntro, sSetup, sBeDadiIntro: window.sBeDadiIntro, sBeDadi, sUnlock, sAsk, sBuild, sTest, sLog, sDayIntro, sDayPrep, sDayPlay, sDayAfter, sStandard, sCheck, sRaghuIntro, sRaghuBuild, sRaghuTest, sRaghuResult, sPrinciple, sCall, sCFU, sResults, awardCard, evaluate, setStage };
window.__W = W;

/* ?at=3 jumps straight into the world stage (for testing) */
const at = new URLSearchParams(location.search).get('at');
if (at === '3') window.sBeDadiIntro(); else sTitle();
