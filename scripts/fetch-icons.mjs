/**
 * Downloads the official icon of every app that doesn't have one yet: npm run icons
 * To refresh an icon, delete its file in src/assets/icons and run this again.
 *
 * Apple allows these icons only beside an App Store badge that links to the app:
 * https://performance-partners.apple.com/search-api
 */
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const appsFolder = new URL('../src/content/apps/', import.meta.url);
const iconsFolder = new URL('../src/assets/icons/', import.meta.url);
const iconSize = 180;

async function findArtwork(storeId, country) {
  const response = await fetch(`https://itunes.apple.com/lookup?id=${storeId}&country=${country}`);
  if (!response.ok) throw new Error(`Apple answered ${response.status}. Wait a minute and retry.`);
  const { results } = await response.json();
  return results[0]?.artworkUrl512;
}

for (const file of await readdir(appsFolder)) {
  const id = file.replace('.json', '');
  const iconFile = new URL(`${id}.webp`, iconsFolder);
  const app = JSON.parse(await readFile(new URL(file, appsFolder), 'utf8'));
  if (!app.stores.ios || existsSync(iconFile)) continue;

  // Some local apps are missing from the US store, so try their own country too.
  const local = app.countries === 'worldwide' ? [] : app.countries;
  let artwork;
  for (const country of ['US', ...local]) {
    artwork = await findArtwork(app.stores.ios, country);
    if (artwork) break;
  }
  if (!artwork) {
    console.warn(`No icon found for ${id}`);
    continue;
  }
  const image = await fetch(artwork);
  if (!image.ok) throw new Error(`Couldn't download the icon for ${id}: ${image.status}`);
  await sharp(await image.arrayBuffer())
    .resize(iconSize, iconSize)
    .webp({ quality: 82 })
    .toFile(iconFile.pathname);
  console.log(`Saved ${id}`);
}
