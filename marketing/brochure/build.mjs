// Renders brochure.html to public/IMMDATA-brochure.pdf with Chromium.
// usage: node marketing/brochure/build.mjs --phone "+91 98765 43210" --email sales@example.com --web example.com/landing
// needs the `playwright` package (npm i -D playwright) and a Chromium build.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const src = fs.readFileSync(path.join(here, 'brochure.html'), 'utf8')
  .replace('__PHONE__', arg('phone', '+91 XXXXX XXXXX'))
  .replace('__EMAIL__', arg('email', 'hello@immdata.example'))
  .replace('__WEB__', arg('web', 'immdata.example/landing'));
const tmp = path.join(here, '.render.html');
fs.writeFileSync(tmp, src);
const exe = process.env.CHROMIUM_PATH || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const b = await chromium.launch(exe ? { executablePath: exe } : {});
const p = await b.newPage();
await p.goto('file://' + tmp, { waitUntil: 'networkidle' });
await p.evaluate(() => document.fonts.ready);
const out = path.join(here, '../../public/IMMDATA-brochure.pdf');
await p.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true });
await b.close();
fs.unlinkSync(tmp);
console.log('wrote', out, (fs.statSync(out).size / 1e6).toFixed(2) + ' MB');
