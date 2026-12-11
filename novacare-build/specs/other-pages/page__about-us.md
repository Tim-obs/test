# page / about-us (instance of `main-page`, default `page.json`)

- Live https://novacareus.com/pages/about-us -> Nova `/pages/about-us`. Shots: `shots/page__about-us_desktop.png` (1440 x 2755),
  `shots/page__about-us_mobile.png` (390 x 3696).
- Content source (verbatim, already de-domained): `/home/user/test/novacare-build/tomorrow/pages/about-us.json` -> `variables.page.body`
  (5 x "novacareus.com" -> "novahcare.us"; `support@novacareus.com` kept). SEO: `global.description_tag` metafield in the same payload.

## 1. Content (outline)
1. Inline-styled callout (comment `<!-- ORIGIN-STORY -->`): heading "[DE flag] German Engineered · [US flag] Ships from USA" (flag emojis are merchant text) +
   "The NovaCare anti-choking device is **engineered in Germany** to precision medical-grade standards and **ships from the USA**. Every device reflects
   German engineering discipline - built for families who refuse to leave choking safety to chance."
2. Plain paragraphs: "About Us | Top C Group LLC - The Company Behind NovaCare", intro, then blocks separated by literal "---" paragraphs:
   WHO WE ARE / OUR MISSION / WHAT WE DO / THE NOVACARE DEVICE / OUR IMPACT / COMPANY INFORMATION / CONTACT US (labels are plain uppercase text, not headings),
   bullet lines typed as "- ..." text. No images, no links (emails/sites are plain text).

## 2. Layout (measured)
| | 1440 | 390 |
|---|---|---|
| h1 "About us" | 726 x 68 at y 0, mb 40 | 360 x 52, mb 30 |
| callout box | 726 x 168.1 at y 108 (inline: bg #f9f9f9, border-left 4px solid #d4af37, radius 4, padding 20px 24px, margin 24px 0 -> the rte's first child margin collapses with the rte top, box sits at y 108) | 360 x 262.3 at y 82 |
| section height | 2754.3 | 3695.3 |
Callout typography (inline merchant styles): heading 18px #222 (theme h3 rule still applies Poppins 700 + ls 0.78px), text 15px / 24px #444.
Everything else = rte defaults of `page__main.md`.

## 3. Implementation
- No section-specific code: `templates/page.json` (see page__main.md). Page created by the admin plan with `templateSuffix: null`.
- No merchant classes (all inline styles) -> no collision risk.
- Nothing broken. (The "---" text separators and typed bullets are merchant formatting; keep.)
