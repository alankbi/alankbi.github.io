// Records the pixel size of every photo in src/data/PhotoCollections.js so the photo grids can
// lay themselves out before any image loads. Runs before start, build and test; it only contacts
// Cloudinary for photos it hasn't seen. After replacing a photo under the same name, run
// `npm run photo-sizes -- --all` to read every size again.
const fs = require('fs');
const https = require('https');
const path = require('path');

const collectionsFile = path.join(__dirname, '../src/data/PhotoCollections.js');
const sizesFile = path.join(__dirname, '../src/data/photoSizes.json');
const baseUrl = 'https://res.cloudinary.com/alanbi/image/upload/fl_getinfo';

const source = fs.readFileSync(collectionsFile, 'utf8');
// eslint-disable-next-line no-new-func
const collections = new Function(source.replace('export default', 'return'))();
const known = fs.existsSync(sizesFile) ? JSON.parse(fs.readFileSync(sizesFile, 'utf8')) : {};
const refresh = process.argv.includes('--all');

function readSize(photo) {
  return new Promise((resolve, reject) => {
    https.get(`${baseUrl}/${photo.split('/').map(encodeURIComponent).join('/')}`, response => {
      let body = '';
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => {
        if (response.statusCode !== 200) return reject(new Error(`${photo}: Cloudinary answered ${response.statusCode}. Is it uploaded?`));
        try {
          // "output" is the size as displayed, after any rotation.
          const { width, height } = JSON.parse(body).output;
          if (!(width > 0 && height > 0)) throw new Error('no size');
          return resolve([width, height]);
        } catch (error) {
          return reject(new Error(`${photo}: unexpected answer from Cloudinary (${error.message})`));
        }
      });
    }).on('error', error => reject(new Error(`${photo}: ${error.message}`)));
  });
}

async function main() {
  const photos = [];
  Object.values(collections).forEach(({ imageFolder, content }) =>
    content.forEach(name => photos.push(`${imageFolder}/${name}`)));
  const missing = photos.filter(photo => refresh || !known[photo]);
  const found = {};
  const errors = [];
  const queue = [...missing];
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (queue.length) {
      const photo = queue.shift();
      try { found[photo] = await readSize(photo); } catch (error) { errors.push(error.message); }
    }
  }));

  // Rebuilt from the collections, so removed photos drop out.
  const lines = photos.filter(photo => found[photo] || known[photo])
    .map(photo => `  ${JSON.stringify(photo)}: ${JSON.stringify(found[photo] || known[photo])}`);
  const output = `{\n${lines.join(',\n')}\n}\n`;
  if (!fs.existsSync(sizesFile) || fs.readFileSync(sizesFile, 'utf8') !== output) fs.writeFileSync(sizesFile, output);
  if (missing.length) console.log(`Photo sizes: read ${missing.length - errors.length} of ${missing.length} from Cloudinary.`);
  if (errors.length) {
    errors.forEach(message => console.error(message));
    process.exit(1);
  }
}

main();
