// capture-live.mjs - recapture the 4 real Markwell screens at 3x for the film (no invented UI).
// Run from the repo root: node ad-video-v3/film/brand/capture-live.mjs   (needs CHROME_PATH, set by the workflow)
// Writes ad-video-v3/film/brand/live/{home,study,snap,tests}@3x.png (5760x3240 each).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChrome } from '../../../.agents/skills/motionmaxxing/scripts/_cdp.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'live');
const BASE = 'https://markwell.freebuff.site';
const state = JSON.parse(fs.readFileSync(path.join(HERE, 'live_state.json'), 'utf8'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const br = await launchChrome({ width: 1920, height: 1080, args: ['--disable-gpu'] });
try {
  const page = await br.newPage({ width: 1920, height: 1080, scale: 3 });
  await page.goto(BASE + '/auth');
  await page.send('Network.enable');
  await page.send('Network.setCookie', { name: 'lockin_guest', value: '1', domain: 'markwell.freebuff.site', path: '/', secure: true, sameSite: 'Lax' });
  await page.send('Network.setCookie', { name: 'lockin_guest', value: '1', domain: 'markwell.freebuff.site', path: '/', secure: true, sameSite: 'Lax' });
  for (const r of ['/home', '/study', '/snap', '/tests']) {
    let buf = null;
    for (let attempt = 1; attempt <= 3 && !buf; attempt++) {
      try {
        await page.goto(BASE + r);
        await page.eval(`(()=>{const s=${JSON.stringify(state)};for(const [k,v] of Object.entries(s))localStorage.setItem(k,v);location.reload()})()`).catch(() => {});
        await sleep(6000);
        const pathNow = await page.eval('location.pathname');
        const shot = await page.shot({ format: 'png' });
        if (pathNow.startsWith(r) && shot.length > 80000) {
          buf = shot;
          console.error(`${r}: ok pathname=${pathNow} bytes=${shot.length} (attempt ${attempt})`);
        } else {
          console.error(`${r}: retry ${attempt} pathname=${pathNow} bytes=${shot.length}`);
          await sleep(4000);
        }
      } catch (e) {
        console.error(`${r}: error ${e.message} (attempt ${attempt})`);
        await sleep(4000);
      }
    }
    if (!buf) throw new Error(`capture failed for ${r}`);
    fs.writeFileSync(path.join(OUT, `${r.slice(1)}@3x.png`), buf);
  }
} finally {
  await br.close();
}
console.log('captured home, study, snap, tests @3x into', OUT);
