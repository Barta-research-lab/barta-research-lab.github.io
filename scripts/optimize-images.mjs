// Creates compressed .webp copies next to every JPG/PNG in public/assets.
// Originals are never modified. Re-run after adding photos: npm run optimize-images
import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = 'public/assets';

// Max width per folder; team photos are shown small, event photos large.
const MAX_WIDTH = {
    Meet_with_the_teams: 600,
    projects: 1200,
    default: 1600,
};

async function* walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) yield* walk(full);
        else yield full;
    }
}

const isNewer = async (a, b) => {
    try {
        return (await stat(a)).mtimeMs >= (await stat(b)).mtimeMs;
    } catch {
        return false;
    }
};

let before = 0, after = 0, count = 0;
for await (const file of walk(ROOT)) {
    if (!/\.(jpe?g|png)$/i.test(file)) continue;
    const out = file.replace(/\.(jpe?g|png)$/i, '.webp');
    if (await isNewer(out, file)) continue;

    const folder = path.relative(ROOT, file).split(path.sep)[0];
    const width = MAX_WIDTH[folder] || MAX_WIDTH.default;
    await sharp(file)
        .rotate() // respect EXIF orientation
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(out);

    const [a, b] = [(await stat(file)).size, (await stat(out)).size];
    before += a; after += b; count++;
    console.log(`${file}  ${(a / 1024).toFixed(0)} KB -> ${(b / 1024).toFixed(0)} KB`);
}

const mb = (n) => (n / 1024 / 1024).toFixed(1);
console.log(count ? `\n${count} images: ${mb(before)} MB -> ${mb(after)} MB` : 'All images already optimized.');
