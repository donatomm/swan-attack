# LinkedIn Featured Preview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Swan Attack a deterministic, correctly proportioned LinkedIn Featured preview without changing the article body.

**Architecture:** Add a static `1200 × 627` PNG at the Vercel site root and declare it through server-delivered Open Graph and Twitter metadata in `index.html`. A dependency-free Node contract check reads the initial HTML and PNG header directly, verifies the marked metadata block, and locks the existing `<body>` by SHA-256.

**Tech Stack:** Static HTML, PNG, Node.js standard library, Vercel static hosting.

## Global Constraints

- Use approved Option B: question-led, black background, orange `THE SWAN ATTACK`, white `HOW DO I KNOW`, cyan `WHAT TO BELIEVE?`, orange rule, and gray `A Ruthless Adversarial Auditor`.
- Add no illustration, logo, stock image, generated artwork, or additional copy.
- Production image must be a real PNG, exactly `1200 × 627`, and at most 5 MB.
- Open Graph copy must use wording already present in `index.html`.
- Do not rewrite the existing `<title>` or any content from `<body>` onward.
- Enclose all HTML changes inside the exact start/end comments requested by Donato.
- Do not modify `audit-le2025-2506.03469.html`, `audit-aigs-2411.11910.html`, or `vercel.json`.
- Do not merge, push, open a pull request, or deploy.

## File Structure

- Create `tests/linkedin-preview-contract.mjs`: dependency-free contract check for the metadata, image, and preserved article body.
- Create `og-swan-attack.png`: the LinkedIn preview asset served at `/og-swan-attack.png`.
- Modify `index.html`: add one marked metadata block immediately after the existing `<title>`.

---

### Task 1: Add the failing LinkedIn preview contract

**Files:**
- Create: `tests/linkedin-preview-contract.mjs`

**Interfaces:**
- Consumes: `index.html` and `og-swan-attack.png` from the repository root.
- Produces: exit code `0` only when the complete LinkedIn preview contract is satisfied; a non-zero exit with a precise assertion message otherwise.

- [ ] **Step 1: Write the failing contract check**

```js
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
  'b8f5681f2e995e5abc21a4c8f02ef40c4050e627442cb0c697d3fa9c920812ba',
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
```

- [ ] **Step 2: Run it and verify RED**

Run:

```bash
node tests/linkedin-preview-contract.mjs
```

Expected: FAIL with `start marker must occur exactly once` because the metadata block and PNG do not exist yet.

- [ ] **Step 3: Commit the failing contract**

```bash
git add tests/linkedin-preview-contract.mjs
git commit -m "test: define LinkedIn preview contract"
```

---

### Task 2: Add the approved PNG and marked metadata block

**Files:**
- Create: `og-swan-attack.png`
- Modify: `index.html`, immediately after the existing `<title>`
- Test: `tests/linkedin-preview-contract.mjs`

**Interfaces:**
- Consumes: the contract defined in Task 1 and the public origin `https://swan-attack.vercel.app/`.
- Produces: `https://swan-attack.vercel.app/og-swan-attack.png` and scraper-readable metadata in the initial HTML response.

- [ ] **Step 1: Render the approved Option B design to PNG**

Create a temporary SVG with a `1200 × 627` view box containing only the approved text, colors, and rule. Render it to `og-swan-attack.png` using the available Sharp runtime. Do not commit the temporary SVG.

The rendered SVG content must be:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="627" viewBox="0 0 1200 627">
  <rect width="1200" height="627" fill="#0a0a0a"/>
  <text x="96" y="112" font-family="Arial, sans-serif" font-size="25" font-weight="700" letter-spacing="3" fill="#ff672a">THE SWAN ATTACK</text>
  <text x="96" y="284" font-family="Georgia, serif" font-size="88" font-weight="700" fill="#fafafa">HOW DO I KNOW</text>
  <text x="96" y="382" font-family="Georgia, serif" font-size="88" font-weight="700" fill="#50d0ff">WHAT TO BELIEVE?</text>
  <rect x="96" y="464" width="8" height="76" fill="#ff672a"/>
  <text x="136" y="515" font-family="Arial, sans-serif" font-size="34" fill="#b5b5b5">A Ruthless Adversarial Auditor</text>
</svg>
```

Verify the rendered file before editing HTML:

```bash
file og-swan-attack.png
identify og-swan-attack.png
```

Expected: PNG, `1200x627`.

- [ ] **Step 2: Add the minimal marked metadata block**

Insert immediately after the existing `<title>`:

```html
<!-- LINKEDIN FEATURED PREVIEW FIX — START -->
<meta name="description" content="The unforgiving assumption Reaper. An adversarial auditor: what it checks, how, and the science under it.">
<link rel="canonical" href="https://swan-attack.vercel.app/">
<meta property="og:type" content="website">
<meta property="og:url" content="https://swan-attack.vercel.app/">
<meta property="og:title" content="Swan Attack — The &quot;Should I trust…?&quot; era">
<meta property="og:description" content="The unforgiving assumption Reaper. An adversarial auditor: what it checks, how, and the science under it.">
<meta property="og:image" content="https://swan-attack.vercel.app/og-swan-attack.png">
<meta property="og:image:secure_url" content="https://swan-attack.vercel.app/og-swan-attack.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta property="og:image:alt" content="How do I know what to believe? — The Swan Attack">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Swan Attack — The &quot;Should I trust…?&quot; era">
<meta name="twitter:description" content="The unforgiving assumption Reaper. An adversarial auditor: what it checks, how, and the science under it.">
<meta name="twitter:image" content="https://swan-attack.vercel.app/og-swan-attack.png">
<meta name="twitter:image:alt" content="How do I know what to believe? — The Swan Attack">
<!-- LINKEDIN FEATURED PREVIEW FIX — END -->
```

- [ ] **Step 3: Run the contract and verify GREEN**

Run:

```bash
node tests/linkedin-preview-contract.mjs
```

Expected: `LinkedIn preview contract: PASS`.

- [ ] **Step 4: Verify repository scope**

Run:

```bash
git diff --check
git diff --name-only HEAD
git diff -- index.html
git status --short
```

Expected changed production files: only `index.html` and `og-swan-attack.png`; the test is already committed. The HTML diff must show only the marked block before `<body>`.

- [ ] **Step 5: Commit the implementation locally**

```bash
git add index.html og-swan-attack.png
git commit -m "fix: stabilize LinkedIn Featured preview"
```

- [ ] **Step 6: Run final checks from the committed state**

Run:

```bash
node tests/linkedin-preview-contract.mjs
git diff --check main...HEAD
git status --short --branch
git log --oneline --decorate -4
```

Expected: contract PASS; no whitespace errors; clean local branch ahead of `main`; no push, PR, deployment, or merge.
