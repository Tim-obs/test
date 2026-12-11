# R6 QA: platform (qa-platform)

Date: 2026-12-11.

Scope:
- Global look and feel: base.css, theme-styles, settings.
- Header, announcement bar, footer group, layouts.
- SEO: titles, meta, Open Graph, JSON-LD.
- Performance.
- Accessibility.
- Responsive and console sweeps.
- Lint and validation.

How it was tested:
- Harness `serve.js` on 127.0.0.1:8803, with live reload.
- Playwright Chromium, using `HTTPS_PROXY` only for cdn.shopify.com images and fonts.
- axe-core 4.14.1, installed in a scratch folder.
- No request was made to novacareus.com. Every live comparison uses the scratchpad captures (`src/shots`, `src/html`).

## 1. Final checks

| Check | Before this phase | Now |
|---|---|---|
| `validate_theme.py` | 0 errors, 1 warning (main-contact presets) | **0 errors, 0 warnings** (40 sections, 2.01 MB) |
| `lint.js`, whole theme | 0 errors, 9 warnings in 8 files | **0 errors, 3 warnings in 2 files** |
| `lint.js`, the 19 theme files I touched | - | **0 errors**, the same 3 warnings |
| `assemble_templates.py --check` | - | **exit 0** (13 product payloads in `tomorrow/products` all map to a built template) |
| `render.js --all --strict` | - | **30/30 templates ok**. The output contains no "Liquid error", NaN, Infinity or "5,241". |

**The 3 remaining warnings are kept on purpose.** All three are AssetPreload warnings on the font preloads (`layout/theme.liquid` lines 15 and 18, `layout/password.liquid` line 13):
- The `preload_tag` filter only accepts URLs from `asset_url`, `global_asset_url` or `shopify_asset_url`.
- `font_url` returns a fonts.shopifycdn.com URL, so it cannot go through `preload_tag`.
- The plain `<link rel="preload" as="font" type="font/woff2" crossorigin>` stays, as in Dawn.

Theme price sweep:
- The theme contains no `69.99`, `55.00` or "5,241" in settings or defaults.
- The only `69.99` matches are a customer review that mentions a competitor's price ("They wanted 69.99 for it"). That is review text, not a price.

## 2. Fixes

### 2.1 Core polish (base.css, theme-styles, settings)
Each change was measured against the live captures.

**Fonts and text**

| Area | Before | After |
|---|---|---|
| Poppins 500 | Missing. Merchant copy at 500 was synthesised. | `@font-face` added in theme-styles. |
| h5 size | `10px * scale` (13px) | `12px * scale` (15.6px), as live |
| `b`, `strong` | Fixed body bold weight | `bolder`: 700 in body text, 900 inside bold text, as live |
| Form controls | Inherited line-height and letter-spacing | Inherit only font-family, size and color; line-height and letter-spacing stay `normal` (live computes `normal`) |

**Images and rich text**

| Area | Before | After |
|---|---|---|
| `img` | Baseline gap under inline images | `vertical-align: bottom`, as live |
| Rich-text headings | All h1-h6 lost their margin when first or last child | Headings keep the UA margins (h4 1.33em, h5 1.67em, h6 2.33em, as live). Only non-heading first and last children lose their outer margin. |

**Buttons**

| Area | Before | After |
|---|---|---|
| Arrow shape | 32x10 masked SVG that faded in | Solid clip-path arrow (2em x .65em), parked outside the button. On hover and keyboard focus at 750px and up, the button grows by one padding and the arrow slides in by 1em, as live. |
| Arrow on touch screens | Never shown (no hover) | New setting "Show the arrow on touch screens" (`button_arrow_touch`, on). It adds body class `nc-buttons--arrow-touch`; the arrow rests over the end of the label, as on the live phone shots. Added to both layouts. |
| `.nc-button--small`, `--pill` | Fixed padding | The padding is a token, so the arrow position follows it |

**Kept on purpose**
- Rich-text links stay underlined (`.nc-rte a`). This is a deliberate accessibility deviation from live.

### 2.2 Announcement bar
Files: `sections/announcement-bar.liquid`, `assets/section-announcement-bar.css`, `sections/header-group.json`.

**Page matching**
- Before: exact path or `*` prefix.
- After: "address contains the path", so `/collections/all/products/<handle>` also matches.
- `/` alone means the home page only (also `routes.root_url`).

**Message text**
- Before: a plain `text` setting, escaped on output, with the whole bar at weight 900.
- After: the setting is `inline_richtext`, printed unescaped. The live bold part is now a real `<strong>`.

**Weight and alignment**
- Default weight is now 700; the bold parts are one step heavier (900), as live.
- From 750px, wrapped lines start at the left inside a centred block, as live. Phones stay centred.

**Live messages** (`header-group.json`)

| Message | Pages | Countries |
|---|---|---|
| Device: "Buy 2+ = Free Shipping \| Express Shipping Protection 3-5 Days" | Device page and the one-button device page | US, IE, CA, NZ, AU |
| Fire guard: "Free Shipping On All Orders" (the stale "End October 31" is removed) | `/products/novacare-fire-guard` | US, IE, CA, NZ, AU |
| UK: "Ends May 31" text, kept as live | Every page | GB only |

The device message now also matches the one-button device page (the redirect source). Collection-prefixed URLs are covered by "contains" matching, so they no longer need their own entries.

Rotation (`announcement-bar.js`, unchanged):
- Happens only when 2 or more messages match. On US pages one message matches, so nothing rotates.
- Pauses on hover, on focus, while off screen, while the tab is hidden, and while a block is selected in the editor.

### 2.3 Content protection
This is a new theme setting, "Content protection > Block right-click and text selection" (`content_protection`, on).

Layout (`layout/theme.liquid`):
- Adds `body.nc-protect` only when the setting is on and `request.design_mode == false`, so the theme editor is never affected.
- Loads `assets/content-protection.js` (new, 1.3 KB raw / 0.6 KB gzip, `defer`) under the same condition.

The script:
- Blocks `contextmenu`, `selectstart` and `dragstart`.
- Does nothing inside inputs, textareas, selects and contenteditable fields.

CSS:
- base.css sets `user-select: none` and `-webkit-touch-callout: none`.
- Form fields are re-enabled, because iOS Safari cannot type into a field that inherits `user-select: none`.

Tests (Playwright, re-run at the end of the phase on the universal guide tube, `/search` and contact pages):
- On text, `contextmenu` and `selectstart` are cancelled.
- On images, `dragstart` and `contextmenu` are cancelled.
- In the review textarea, the search input and the contact textarea:
  - nothing is cancelled and `user-select` is `text`
  - typing plus inserted (pasted) text works ("pouch", "Hello pasted")

### 2.4 Header between 990 and 1279 px
Files: `sections/header.liquid`, `assets/header.js`, `header-group.json`.

The problem on live:
- The 8-item menu keeps its 3-row layout (header 161px) only down to 1264px.
- Below that it grows to 4 rows (167px), then to 203px below 1180px, pushing against the centred logo.

The new section setting "Show the full menu from screen width" (`desktop_menu_from`):
- Range 990-1600, step 10, default 1280.
- Below the threshold, a scoped `@media` block shows the drawer header: menu button, logo and icons. The header is 71px.
- `header.js` closes the drawer through the same `matchMedia` threshold (`data-desktop-from`).

Measured on home:

| Width | 989 | 990 | 1024 | 1180 | 1279 | 1280 | 1366 | 1440 |
|---|---|---|---|---|---|---|---|---|
| Mode | drawer | drawer | drawer | drawer | drawer | full menu | full menu | full menu |
| Header height (px) | 71 | 71 | 71 | 71 | 71 | 161 | 161 | 161 |
| Page overflow | none | none | none | none | none | none | none | none |

- At 1280, 1366 and 1440 the full menu has 3 rows, as live.
- The 1440 render matches the live header crop (`src/shots/desktop/home.png`, top 260px) side by side: the same 3 menu rows, centred logo, icons and pill button. The only difference is the harness cart count bubble.

### 2.5 Settings, theme_info, translations, presets
- **theme_info** checked: NovaCare 1.0.0, documentation and support URLs set.
- **14 settings groups**, all labels in plain English.
- **Logo info text** now says what the setting really does: "Shown in the header, on the password page and on gift cards. Without a logo, the store name is shown as text."
- **`main-contact.liquid`:** removed `presets`. A `main-*` section must not be offered in "Add section". This was the last validate warning.
- **Share image:** the theme default `share_image` is now `shopify://shop_images/Untitled_design_14.jpg`, the live share image.
  - Checked on the Nova CDN: 1200x628, HTTP 200.
  - Set in both `current` and `presets.Default` via merge-json.
- **Locale:** added `general.breadcrumbs.home` ("Home") via merge-json, used by the breadcrumb JSON-LD.
- **Social links** stay empty, as on live.

### 2.6 SEO
Files: `snippets/meta-tags.liquid`, `snippets/structured-data.liquid` (new), `snippets/product-structured-data.liquid`, `layout/theme.liquid`.

**og:image fallback chain**
1. `page_image`
2. By page type: the product's featured media, the article's image, or the collection's image
3. `settings.share_image`

Changes:
- On Shopify, `page_image` already covers products, articles and collections. The new steps cover pages where it is blank, and the harness, which has no `page_image`.
- In the harness:
  - Before: every page showed the share image.
  - After: product pages show the product photo (for example 1080x1080) and articles show their cover.
- Width and height tags are now scaled to the 1200px URL that is printed (1920x1080 becomes 1200x675). Before, they reported the original file size. They are printed only when both are known.

**New `structured-data.liquid`** (rendered right after meta-tags):
- **Organization** on every page: `@id` is `<shop.url>/#organization`, plus name, url, and logo (`settings.logo` at 500px). `sameAs` lists only the social links that are filled in.
- **WebSite + SearchAction** on the home page only, pointing at `/search?q={search_term_string}`, with the Organization as publisher.
- **BreadcrumbList** on product, collection, blog, article and page. The product breadcrumb includes the collection when the URL has one. "Home" comes from the locale.

**Product node:**
- `name` is now always `product.title`. Before, a block title could override it.
- The main node and the reviews node share the `@id` and now agree on name and rating:
  - device 4.7/885
  - fire guard 4.8/109
  - Express Shipping Protection 4.2/15

**Titles:** unchanged and already matching live:
- "X – NovaCare"
- " – Page 2" for page 2
- no suffix when the title already contains the store name
- home is "NovaCare"
- the 404 page is "404 Not Found – NovaCare"

### 2.7 Performance
- **Header logo:** now `fetchpriority="auto"` (was `high`). Before, home and product pages had 2 high-priority images (logo plus LCP). Now the LCP image is the only one.
- **`snippets/image.liquid`:** rewritten to call `image_url | image_tag` in the same output. It has 4 branches: width+height+crop, width, height, and the largest width. This fixes the Theme Check RemoteAsset warning. The 352 `<img>` tags on 10 pages are byte-identical before and after.

### 2.8 Accessibility
- **Drawer country selector** (`header.liquid`): removed the `aria-label` on the `<summary>`. The visible label now starts with a visually hidden "Country/region: ".
  - Fixes axe `label-content-name-mismatch` with the drawer open (before: 1, after: 0).
  - Looks the same (screenshot checked).

### 2.9 Divider
- `section-divider.liquid` `height_mobile` range is now 5-105, step 1 (was 10-120, step 5).
- The 8 product-lower spec instances changed from 15 to 17px (live measures 17px at 390).
- Templates were regenerated with `assemble_templates.py`. The only template diff was 8x `height_mobile` 15 to 17.
- Measured at 390: 17px on device and fire guard.

### 2.10 Lint cleanup
- **Deleted 5 orphan snippets:** `icon-cart`, `icon-menu`, `icon-play`, `icon-star`, `stars`. Nothing in the theme, specs, scripts or harness renders them. Backups are in `build/tmp/qa-platform/removed/`.
  - `stars.liquid`'s comment also held a "(5,241 Reviews)" example.
  - Locale key `general.stars.count_reviews` is now unused, which is harmless.
- Whole theme: 9 warnings down to 3.

## 3. Measurements

### 3.1 SEO: 21 URLs, 0 problems
Every ld+json block parses. Each page has exactly one canonical, the og and twitter tags are complete, and the output contains no bad strings.

| URL | Title | og:image | JSON-LD (theme) |
|---|---|---|---|
| `/` | NovaCare | share 1200x628 | Organization, WebSite |
| device (also under `/collections/all/...`) | Novacare Anti Choking Device – NovaCare | product 1080x1080 | Org, Breadcrumb, Product x2 (same @id) |
| visor | NovaCare™ 2-in-1 Day & Night Anti-Glare Visor | product 1200x1200 | Org, Breadcrumb, Product x2 |
| fire guard | NovaCare™ Fire Guard — Self-Activating Fire Extinguisher | product 1080x1080 | Org, Breadcrumb, Product x2 |
| universal guide tube | Universal Guide Tube – NovaCare | product 1080x1080 | Org, Breadcrumb, Product x2 |
| express shipping protection | Express Shipping Protection – NovaCare | product 1200x1200 | Org, Breadcrumb, Product x2 |
| `/collections/all`, `?page=2` | Products – NovaCare / Products – Page 2 – NovaCare | share | Org, Breadcrumb |
| `/collections` | Collections – NovaCare | share | Org |
| `/search?q=mask` | Search: 28 results found for "mask" – NovaCare | share | Org |
| `/cart` | Your Shopping Cart – NovaCare | share | Org |
| about, contact, track order | About us / Contact Us / Track Your Order – NovaCare | share | Org, Breadcrumb |
| `/blogs/news`, `?page=2` | News – NovaCare / News – Page 2 – NovaCare | share | Org, Breadcrumb |
| article (baby gag reflex) | (article title) – NovaCare | cover 1200x669 | Org, Breadcrumb (+ merchant Article/FAQ/Product in the body) |
| article (Life Saved Stories #176) | Life Saved Stories #176 – NovaCare | cover 1200x675 | Org, Breadcrumb, BlogPosting |
| 404 | 404 Not Found – NovaCare | share | Org |
| `/password` | NovaCare | share | none |

How the harness shows the product URL under a collection:
- The router ignores the collection in `/collections/all/products/x`, so this URL shows a 2-item breadcrumb.
- The 3-item collection branch was checked with `render.js --eval` (`collection: collections.all`). It gives 3 items and valid JSON.

Merchant article bodies:
- 38 of 56 contain their own ld+json, and all of it parses.
- 32 of them hold a Product node without offers, review or rating; see the merchant notes.
- `main-article` adds the theme BlogPosting only when the body has no Article or BlogPosting of its own: 22 articles get it, 16 do not.

### 3.2 Performance
Setup:
- 13 pages, at 1440 (dpr 1) and at 390 (iPhone 13 emulation, dpr 3).
- Local server, with images coming from cdn.shopify.com through the proxy, so the times are not field numbers.

Results:
- 0 console errors and 0 failed requests everywhere, apart from the expected 404 document.
- On home, product, collection, search and article pages, the LCP image is eager with `fetchpriority="high"`.
  - On every page except search it is the only high-priority image.
  - Search marks its first 4 cards high.
- Every script is `defer`. `base.css` is the only stylesheet in `<head>`. There are 2 font preloads and a preconnect to fonts.shopifycdn.com.

| Page | Images before scroll, KB (1440 / 390) | Media before scroll, KB | All bytes, KB (1440 / 390) | LCP element |
|---|---|---|---|---|
| home | 538 / 1031 | 0 | 1096 / 1686 | hero image |
| device | 796 / 819 | 965 / 1853 | 7108 / 6994 | gallery image |
| visor | 749 / 1163 | 0 | 1778 / 2187 | gallery image |
| fire guard | 795 / 912 | 0 | 9152 / 7885 | gallery image |
| universal guide tube | 508 / 598 | 2516 / 0 | 5720 / 4723 | gallery image |
| collection | 286 / 690 | 0 | 632 / 1035 | first card |
| search | 421 / 704 | 0 | 769 / 1123 | first card |
| cart | 107 / 255 | 0 | 412 / 561 | line image (lazy) |
| about | 33 / 57 | 0 | 278 / 307 | text |
| contact | 33 / 61 | 0 | 290 / 318 | text |
| track order | 114 / 261 | 0 | 421 / 567 | text |
| article | 508 / 534 | 0 | 833 / 861 | cover |
| 404 | 33 / 62 | 0 | 275 / 304 | heading |

Where the product page bytes come from:
- Most of the product page total is video: device media 5267 / 5057 KB, fire guard 7452 / 6029 KB.
- On the device page, video starts loading before any scroll from two sources:
  - The gallery video (`preload="metadata"` from `product-media-item.liquid`).
  - The merchant `.xmas-photo` video about 7800px down.
- On the universal guide tube at 1440, the slider videos just below the fold autoplay.

JavaScript and CSS (raw / gzip, unique files, 1440):

| Page | JS | CSS |
|---|---|---|
| home | 93 / 27 KB | 112 / 29 KB |
| device | 233 / 64 KB | 177 / 43 KB |
| visor | 186 / 51 KB | 150 / 34 KB |
| collection | 79 / 22 KB | 107 / 26 KB |
| content pages | about 65 / 18 KB | about 86 / 22 KB |

Content sections repeat their tags:
- home: 3 JS and 10 CSS tags
- device: 5 JS and 16 CSS tags
- for example `slider.js` x3, `video-player.js` x4, `component-content-blocks.css` repeated

The browser loads each file once, so the cost is only HTML weight.

My assets (raw / gzip):
- `base.css`: 35.4 / 8.1 KB
- `header.js`: 10.5 / 2.7 KB
- `section-header.css`: 22.1 / 4.5 KB
- `content-protection.js`: 1.3 / 0.6 KB

### 3.3 Accessibility
**axe-core:**
- 12 pages x 2 widths = 24 runs.
- Tags: wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa and best-practice.

| Rule (impact) | Runs | Nodes | Where | Owner |
|---|---|---|---|---|
| critical | 0 | 0 | - | - |
| target-size (serious) | 6 | 46 | Slider dots 18x18 (home testimonials and image slider, product image sliders). Gallery dots 20x20 at 390 (device, visor). | content, product-main |
| color-contrast (serious) | 6 | 7 | 3 nodes are the harness payment-terms stub (#5c5c5c, visor). Merchant `.ncm-4min-body strong` #ef4444 on white is 3.76:1 (accessory). Merchant contact `.nc-mailbtn` white on #e8732c is 3.03:1. | harness, merchant content |
| heading-order (moderate) | 10 | 10 | product-card h3 right after the h1 (collection, search). Merchant h5 (image_with_text_8CQteV). About-us h3. | pages, merchant content |

Open states:
- **Header and footer at 1024:** 0 violations.
- **Drawer open:** 0 violations after the fix (was 1).
- **Search modal open:** 1 serious `nested-interactive` (`li role="option"` around `<a tabindex="-1">` in `predictive-search.js`). Not mine.

Manual checks:
- `lang="en"`.
- One banner, one main and one contentinfo landmark on every page.
- One visible h1 per page; on home it is the logo link with image alt.
- "Main menu" nav landmarks.
- Skip link: slides in within 0.3s, focus ring visible, Enter moves focus to `#MainContent`.
- Tab walk: home has 39 stops and the device page 40. Every stop shows a focus indicator. The blog cards draw it on `::after`.

Reduced motion:
- The ticker stops and there are no infinite CSS animations.
- Autoplay videos still play (`global.js` / `video-player.js`, not mine).

### 3.4 Sweeps
Coverage:
- 15 pages x 8 widths (320, 360, 390, 414, 768, 1024, 1280, 1440) = 120 runs.
- 0 console errors, 0 failed local requests and 0 failed external requests.
- `render.js --all --strict`: 30/30.

Horizontal overflow happens only at 320px, and both causes are merchant Custom Liquid:

| Page at 320 | Page width | Cause |
|---|---|---|
| device | 340 (+20) | `custom_liquid_iW3AAJ`: `#vivian-review-preview .vivian-origin` is `display:flex; flex-wrap:nowrap; white-space:nowrap`, holding "Read more reviews" (153px) + 14px gap + "4.6 on Trustpilot" (142px) |
| fire guard | 339 (+19) | `custom_liquid_hA9KRX`: "VS Old Technology." line has inline `style="white-space:nowrap"` at `clamp(26px, 5.2vw, 68px)`, weight 900, uppercase |
| universal guide tube | 325 (+5) | same `custom_liquid_hA9KRX` |

From 360 to 1440 no page overflows.

## 4. Requests for other owners (not my files)

### product-main
1. **Gallery video preload:** `snippets/product-media-item.liquid` should use `preload="none"` for gallery videos that have a poster. This saves about 1-1.8 MB before any scroll on the device page.
2. **Gallery dots:** give them a 24x24 hit area at 390 (WCAG 2.2 target-size). The visual dot can stay 8px.
3. **Visor payment terms:** the harness stub has hard-coded #5c5c5c on the dark visor block. On the live store, check that the real `shopify-payment-terms` text is readable on that background.

### content
4. **Slider dots:** 24x24 minimum hit area, for example `.nc-slider__dot{min-width:24px;min-height:24px}`, with the visible dot unchanged.
5. **Optional:** print each `slider.js`, `video-player.js` and `component-content-blocks.css` tag once per page.
6. **Merchant Custom Liquid at 320px:**
   - In `custom_liquid_iW3AAJ`, change `.vivian-origin` to `flex-wrap: wrap; white-space: normal`.
   - In `custom_liquid_hA9KRX`, drop the inline `white-space:nowrap` on the "VS Old Technology." line, or lower the clamp minimum to 22px.
7. **Merchant `.xmas-photo` video:** `preload="none"`.

### Shared JS (`global.js`, `video-player.js`)
8. Do not autoplay videos when `prefers-reduced-motion: reduce` is set.

### `predictive-search.js`
9. To fix `nested-interactive`:
   - Put `role="option"`, `id` and `aria-selected` on the `<a>` or `<button>`.
   - Give the `<li>` `role="presentation"`.

### pages
10. **`product-card` heading level:** use an h2, or add a visually hidden h2 before the grid, so collection and search do not jump from h1 to h3.
11. **Search fetchpriority (optional):** search marks 4 card images `fetchpriority="high"`; collection marks 1.

### cart
12. The first cart line image should be eager. It is the LCP element on `/cart` and is lazy today.

### reviews
13. Review photo thumbnails are shown at 157px but load files of 375-500px. Request a smaller width.

### docs
14. **CORE.md** should document:
    - `button_arrow_touch` / `nc-buttons--arrow-touch`
    - `content_protection` / `nc-protect` / `content-protection.js`
    - header `desktop_menu_from`
    - announcement `inline_richtext` and "contains" matching
    - rich-text heading margins
    - `img { vertical-align: bottom }`
    - `snippets/structured-data.liquid`
    - the og:image chain
    - the single-output pattern in `image.liquid`
15. **CONVENTIONS.md:**
    - Remove `stars.liquid` and `icon-cart/menu/play/star` from the shared snippet list (line 47).
    - `specs/reviews/BUILD.md:177` mentions `stars.liquid` too.
    - Add `payment_terms` and `payment_type_svg_tag` to Allowed Liquid.

### harness
16. Missing features:
    - `page_image`
    - collection context for `/collections/x/products/y`
    - canonical with `?page`
    - toggles for `request.design_mode` and visitor country (GB)
    - SEO `page_title` for articles
    - a payment-terms stub that inherits colour

## 5. Merchant notes
1. **Store name:** in Settings > Store details, set it to "NovaCare". The theme uses it in page titles, `og:site_name`, the footer copyright and the structured data. It also appears in checkout and emails.
2. **Share image:** the theme already uses the live share image (Untitled_design_14.jpg). You can still set your own in Online Store > Preferences.
3. **UK bar:** the UK announcement still says "Ends May 31". Only UK visitors see it; edit or delete it in Header > Announcement bar.
4. **Content protection:** it is on. It blocks right-click and text selection outside form fields. It only discourages copying, and you can turn it off in Theme settings > Content protection.
5. **Button arrow on phones:** it is on, as on the current store. Theme settings > Buttons > "Show the arrow on touch screens".
6. **Full menu threshold:** the full desktop menu appears from 1280px; narrower screens use the menu button. If you add menu items and the header gets taller, raise "Show the full menu from screen width" in the Header section.
7. **Divider:** the product-page divider is now 17px on phones, as live. It can be changed per section (5-105px).
8. **Contact page:** must use the template `page.contact`, as planned for tomorrow. Keep the redirect for `/products/novacare-one-button-anti-choking-device` from the plan.
9. **Low-contrast text in your own content:**
   - The orange "mail" button in the Contact Us page text (Online Store > Pages > Contact Us; tomorrow's file `tomorrow/pages/contact-us.json`): change #e8732c to #c2410c (5.18:1) or #b9541a (4.83:1).
   - Red bold text in the "4 minutes" Custom Liquid block on product pages (`custom_liquid_9URDYT`; axe flagged it on the universal guide tube): change #ef4444 to #dc2626 (4.83:1).
10. **Blog structured data:** 32 blog articles contain their own Product structured data without price or rating. Google Search Console will list them as invalid Product items. Remove that block from those articles, or ignore the report. It does not affect the store pages.
11. **Social links:** they are empty, as on the current store. Fill them in Theme settings > Social media and they also appear in the structured data.

## 6. Known gaps
- **No real Shopify store here.** The Google Rich Results test, Search Console, PageSpeed Insights and real-device checks remain for tomorrow. JSON-LD was checked only for parsing, structure and cross-node consistency.
- **Not testable in the harness:**
  - the `page_image` branch of the og:image chain
  - the GB announcement rotation
  - design mode (content protection is off in the editor)
- **Timings are not field numbers.** LCP and timings come from a local server plus a proxy. Byte counts and priorities are reliable.
- **Announcement rotation** has no reduced-motion stop. It runs only for GB visitors, pauses on hover and focus, and has no transition under reduced motion. I left it as is.
- **Content protection is a deterrent only.** It cannot stop view-source, devtools or screenshots.
- **Keyboard walk** covered home and device only.

## 7. Files
Theme files written this phase:

| Kind | Files |
|---|---|
| Layouts | `layout/theme.liquid`, `layout/password.liquid` |
| Config and locale | `config/settings_schema.json`; `config/settings_data.json` and `locales/en.default.json` (both via merge-json) |
| Assets | `assets/base.css`, `assets/header.js`, `assets/section-announcement-bar.css`, `assets/content-protection.js` (new) |
| Sections | `sections/header.liquid`, `sections/header-group.json`, `sections/announcement-bar.liquid`, `sections/section-divider.liquid`, `sections/main-contact.liquid` (presets only) |
| Snippets | `snippets/meta-tags.liquid`, `snippets/structured-data.liquid` (new), `snippets/product-structured-data.liquid`, `snippets/image.liquid`, `snippets/theme-styles.liquid` |
| Deleted (orphans) | `snippets/icon-cart.liquid`, `icon-menu.liquid`, `icon-play.liquid`, `icon-star.liquid`, `stars.liquid` |

Specs:
- `specs/product-lower/instances.json`, `instances_accessory`, `_family-hero-kit`, `_fire-blanket`, `_fire-guard`, `_first-aid-kit`, `_pouch` and `_xl-mask` (`.json`).
- Only the divider's `height_mobile` changed.

Generated, not hand-edited:
- `templates/product*.json`, regenerated by `assemble_templates.py`.

Scratch tools and raw results are in `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/qa-platform/`:
- `tools/`: `seo_check.py`, `perf.js`, `axe_run.js`, `overflow.js`, `ovf_bisect.js`, `hdr_bp.js`, `protect_check.js`
- `seo_final.json`, `perf_after.json`, `axe_before.json`, `overflow.json`
