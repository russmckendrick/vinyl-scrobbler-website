// Brings the app's own pictures of itself into the site. Draw them first, in the app's folder:
//
//   VINYL_SNAPSHOTS=target/site-pictures cargo test --test snapshots
//   VINYL_APP_STORE=target/app-store cargo test --test snapshots
//
// and then, here:
//
//   node scripts/pictures.mjs ../vinyl-scrobbler
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const app = process.argv[2] ?? '../vinyl-scrobbler';
const drawn = (name) => join(app, 'target/site-pictures', `${name}.png`);

// What the site calls each window, and what the app's snapshot test calls it.
const windows = {
  start: 'empty',
  search: 'search',
  playing: 'sleeve-100001',
  counted: 'playing',
  scrobbled: 'scrobbled',
  found: 'listen-found',
  settings: 'settings',
  nachtbusse: 'sleeve-100002',
  tide: 'sleeve-100004',
  glass: 'sleeve-100005',
  disco: 'sleeve-100006',
};
const sleeves = ['lido', 'nachtbusse', 'tide', 'glass', 'disco'];

await Promise.all(['src/assets/windows', 'src/assets/sleeves', 'public'].map((folder) => mkdir(folder, { recursive: true })));
const work = [];
for (const [name, from] of Object.entries(windows)) {
  for (const theme of ['light', 'dark']) {
    work.push(sharp(drawn(`${theme}-${from}`)).webp({ quality: 94, effort: 6 }).toFile(`src/assets/windows/${name}-${theme}.webp`));
  }
}
for (const name of sleeves) {
  work.push(sharp(join(app, 'assets/demo', `${name}.jpg`)).resize(320).webp({ quality: 88 }).toFile(`src/assets/sleeves/${name}.webp`));
}
// The logo, for what can't use the drawing itself: older browsers, and a phone's home screen.
const mark = await sharp('public/favicon.svg', { density: 720 }).resize(640).png().toBuffer();
work.push(
  sharp(mark).resize(64).png().toFile('public/favicon.png'),
  sharp({ create: { width: 180, height: 180, channels: 3, background: '#fff6ee' } })
    .composite([{ input: await sharp(mark).resize(112).toBuffer() }]).png().toFile('public/apple-touch-icon.png'),
  // What a link to the site shows: the first App Store poster, cut to the shape for it.
  sharp(join(app, 'target/app-store/1-player.png')).extract({ left: 0, top: 144, width: 2880, height: 1512 }).resize(1200, 630).jpeg({ quality: 86 }).toFile('public/social.jpg'),
);
await Promise.all(work);
console.log(`${work.length} pictures`);
