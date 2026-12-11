// Renders brochure.html to public/IMMDATA-brochure.pdf with Chromium.
// usage: node marketing/brochure/build.mjs ["Contact line for the last page"]
// needs the `playwright` package (npm i -D playwright) and a Chromium build.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const contact = process.argv[2] || 'Talk to your AGG Technology contact to book a pilot.';
const src = fs.readFileSync(path.join(here, 'brochure.html'), 'utf8').replace('__CONTACT__', contact);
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
