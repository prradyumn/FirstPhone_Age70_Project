/* Generate every voice-over clip for the game with ElevenLabs.
   Lines come straight from game/src/03_rules.js (DLINES = Dadi, RLINES = Raghu Kaka), so the
   audio always matches the subtitles. Clips go to game/assets/vo/<who>_<key>.mp3.

   Usage (the key is read from the environment, never stored in the project):
     ELEVENLABS_API_KEY=... node tools/vo/generate_vo.js            # only missing clips
     ELEVENLABS_API_KEY=... node tools/vo/generate_vo.js --force    # regenerate all
     ELEVENLABS_API_KEY=... node tools/vo/generate_vo.js dadi_gift  # just these clips
   Voices and settings: tools/vo/voices.json */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '../..');
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) { console.error('Set ELEVENLABS_API_KEY'); process.exit(1); }
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, 'voices.json'), 'utf8'));
const src = fs.readFileSync(path.join(ROOT, 'game/src/03_rules.js'), 'utf8');
const grab = name => { const m = src.match(new RegExp(`const ${name} = (\\{[\\s\\S]*?\\n\\});`)); return vm.runInNewContext('(' + m[1] + ')'); };
const lines = [];
for (const [k, t] of Object.entries(grab('DLINES'))) lines.push({ id: `dadi_${k}`, who: 'dadi', key: k, text: t });
for (const [k, t] of Object.entries(grab('RLINES'))) lines.push({ id: `raghu_${k}`, who: 'raghu', key: k, text: t });
const outDir = path.join(ROOT, 'game/assets/vo'); fs.mkdirSync(outDir, { recursive: true });
const args = process.argv.slice(2), force = args.includes('--force'), only = args.filter(a => !a.startsWith('--'));

(async () => {
  const manifest = [];
  for (const l of lines) {
    const v = cfg[l.who], file = path.join(outDir, `${l.id}.mp3`);
    manifest.push({ id: l.id, who: l.who, voice: v.name, voice_id: v.voice_id, text: l.text, file: `assets/vo/${l.id}.mp3` });
    if (only.length && !only.includes(l.id)) continue;
    if (!force && !only.length && fs.existsSync(file)) { console.log('skip ', l.id); continue; }
    const text = l.text.replace(/[“”"]/g, '');
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.voice_id}?output_format=mp3_44100_128`, {
      method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: cfg.model_id, voice_settings: v.settings }),
    });
    if (!res.ok) { console.error('FAIL ', l.id, res.status, (await res.text()).slice(0, 300)); process.exitCode = 1; continue; }
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    console.log('ok   ', l.id, (fs.statSync(file).size / 1024).toFixed(0) + ' KB');
  }
  fs.writeFileSync(path.join(__dirname, 'vo-manifest.json'), JSON.stringify(manifest, null, 1));
  console.log(`${manifest.length} lines in manifest`);
})();
