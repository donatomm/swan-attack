import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const testDir = dirname(fileURLToPath(import.meta.url));
const root = join(testDir, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const start = '<!-- LINKEDIN FEATURED PREVIEW FIX — START -->';
const end = '<!-- LINKEDIN FEATURED PREVIEW FIX — END -->';

assert.equal(html.split(start).length - 1, 1, 'start marker must occur exactly once');
assert.equal(html.split(end).length - 1, 1, 'end marker must occur exactly once');
assert.ok(html.indexOf(start) < html.indexOf(end), 'start marker must precede end marker');

const block = html.slice(html.indexOf(start), html.indexOf(end) + end.length);
const required = [
  '<meta name="description"',
  '<link rel="canonical" href="https://swan-attack.vercel.app/">',
  '<meta property="og:type" content="website">',
  '<meta property="og:url" content="https://swan-attack.vercel.app/">',
  '<meta property="og:title"',
  '<meta property="og:description"',
  '<meta property="og:image" content="https://swan-attack.vercel.app/og-swan-attack.png">',
  '<meta property="og:image:secure_url" content="https://swan-attack.vercel.app/og-swan-attack.png">',
  '<meta property="og:image:type" content="image/png">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="627">',
  '<meta property="og:image:alt"',
  '<meta name="twitter:card" content="summary_large_image">',
  '<meta name="twitter:title"',
  '<meta name="twitter:description"',
  '<meta name="twitter:image" content="https://swan-attack.vercel.app/og-swan-attack.png">',
  '<meta name="twitter:image:alt"',
];

for (const fragment of required) {
  assert.ok(block.includes(fragment), `metadata block is missing: ${fragment}`);
}

const body = html.slice(html.indexOf('<body>'));
assert.equal(
  createHash('sha256').update(body).digest('hex'),
  '45b6c604650a96676ad20da392936ab076a1fcbf641648e24c0bed06c2fb3f7b',
  'article body changed',
);

const imagePath = join(root, 'og-swan-attack.png');
const image = readFileSync(imagePath);
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
assert.ok(image.subarray(0, 8).equals(pngSignature), 'preview asset must be a PNG');
assert.equal(image.readUInt32BE(16), 1200, 'preview width must be 1200');
assert.equal(image.readUInt32BE(20), 627, 'preview height must be 627');
assert.ok(statSync(imagePath).size <= 5 * 1024 * 1024, 'preview asset must be at most 5 MB');

console.log('LinkedIn preview contract: PASS');
