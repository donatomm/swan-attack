# LinkedIn Featured Preview Repair

Date: 2026-07-15

## Goal

Stop the Swan Attack link in LinkedIn's Featured section from expanding vertically because LinkedIn has no explicit, stable raster preview to scrape. Make the preview deterministic without changing the article body.

## Confirmed root cause

The live `index.html` contains no Open Graph metadata and no raster image. LinkedIn therefore has no declared preview asset and is displaying a stale, previously cached fallback. The comparison page, `desirable-model.vercel.app`, also lacks Open Graph metadata; its acceptable-looking card is not a compliant reference because LinkedIn is displaying a different, older cached image there as well.

## Approved visual

Use Option B, the question-led treatment approved by Donato:

- `THE SWAN ATTACK` as the small orange identifier;
- `HOW DO I KNOW` in white;
- `WHAT TO BELIEVE?` in cyan;
- `A Ruthless Adversarial Auditor` beside an orange vertical rule;
- black background;
- no illustration, logo, stock image, generated artwork, or additional copy.

The production asset will be a real `1200 × 627` PNG, matching LinkedIn's documented 1.91:1 sharing frame. It must remain below 5 MB and be served from the public site without authentication or redirection.

## HTML changes

Add one contiguous block inside the existing `<head>`. Mark it visibly:

```html
<!-- LINKEDIN FEATURED PREVIEW FIX — START -->
...
<!-- LINKEDIN FEATURED PREVIEW FIX — END -->
```

The block will contain:

- the existing page description expressed through `meta name="description"`;
- a canonical URL;
- `og:type`, `og:url`, `og:title`, `og:description`, and `og:image`;
- `og:image:secure_url`, type, width, height, and alt text;
- equivalent large-image Twitter card tags.

Use absolute HTTPS URLs for every externally scraped location. Open Graph copy must come from wording already present on the page. Do not rewrite the existing `<title>` or any body copy.

## Files

- Modify `index.html` only inside the marked metadata block.
- Add `og-swan-attack.png` at the repository root, matching its public Vercel URL.
- Add one automated metadata and image contract check under `tests/`.

The two scientific-paper audit pages and `vercel.json` remain unchanged.

## Verification contract

Before changing production files, create a check that fails because the metadata and image are absent. After implementation, the same check must confirm:

1. both change-marker comments exist exactly once and in the correct order;
2. required Open Graph and Twitter tags exist in the initial HTML;
3. `og:image` and `twitter:image` use the same absolute HTTPS URL;
4. the referenced local image exists;
5. its decoded format is PNG;
6. its dimensions are exactly `1200 × 627`;
7. its size is at most 5 MB;
8. the article body and unrelated files remain unchanged.

## Release procedure

After deployment, inspect the canonical URL through LinkedIn Post Inspector. Only after it shows the correct image should the malformed Featured item be removed and recreated. Refreshing LinkedIn's scrape does not retroactively repair an existing cached card.

## Repository boundary

All implementation remains on the local `fix/linkedin-featured-preview` branch. Do not merge into `main`, push, open a pull request, or deploy while Donato's separate edits are pending.
