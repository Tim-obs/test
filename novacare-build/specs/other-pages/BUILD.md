# Pages agent (other-pages) - BUILD report

Theme: `/home/user/test/novacare-theme`. The code is original: no Shrine, Kaching or Loox code. Merchant content is
reused as the brief allows: page bodies (about-us, contact-us, share-your-life-saved-story, register-warranty), blog posts
and texts. The live site was not loaded. All values come from `specs/other-pages` (INDEX.md plus one spec per section),
its crops (`shots/`) and the captured node data (`data/*.json`).

Last full regression: 2026-12-11. Every pages-owned section was shot at 1440 and 390 and compared with the live crops
(section 5).

---------------------------------------------------------------------------------------------------------------------
## 1. Files

### 1.1 Sections (23)
| file | schema name | presets | used in |
|---|---|---|---|
| `sections/main-cart-items.liquid` | Cart items | - | cart |
| `sections/main-cart-footer.liquid` | Cart footer | - | cart |
| `sections/featured-collection.liquid` | Featured collection | yes | cart ("You may also like"), page.track-order |
| `sections/newsletter.liquid` | Email signup | yes | cart, 404, list-collections, search, blog.news |
| `sections/main-collection-banner.liquid` | Collection banner | - | collection |
| `sections/main-collection-product-grid.liquid` | Product grid | - | collection |
| `sections/main-list-collections.liquid` | Collections list page | - | list-collections |
| `sections/main-search.liquid` | Search results | - | search |
| `sections/main-404.liquid` | 404 page | - | 404 |
| `sections/main-page.liquid` | Page | - | page, page.contact |
| `sections/main-contact.liquid` | Contact form | yes (on purpose, see 6) | page.contact |
| `sections/main-track-order.liquid` | Order tracking | - | page.track-order |
| `sections/main-blog.liquid` | Blog posts | - | blog, blog.news |
| `sections/main-article.liquid` | Blog post | - | article |
| `sections/page-scroll-progress.liquid` | Scroll progress bar | yes; enabled on article, page, product | article |
| `sections/main-password.liquid` | Password page | - | password |
| `sections/main-login.liquid`, `main-register`, `main-activate-account`, `main-reset-password`, `main-account`, `main-order`, `main-addresses` | Customer login / register / ... | - | customers/* |

There is no `main-gift-card` section: the gift card page has to be a Liquid template (`templates/gift_card.liquid`,
`{% layout none %}`), so it is built there.

### 1.2 Snippets
- `snippets/product-card.liquid`: used by collection, search, featured-collection and any product grid.
  - Parameters: product, image_ratio, show_rating, show_quick_add, show_badge, show_secondary_image, sizes, loading,
    fetchpriority, heading_tag, reveal_index, class.
  - Second image crossfade on hover (desktop), sale / sold-out badge, rating through the reviews agent's `review-badge`
    ('card').
  - Quick add is a real `{% form 'product' %}` with `data-nc-ajax-cart` for single-variant products. Multi-variant
    products get a "Choose options" link; sold-out products get a disabled button.
- `snippets/article-card.liquid`: blog cards (layout 'blog') and search result cards (layout 'grid', "Blog" or "Page"
  badge).
- `snippets/facets.liquid`, `facets-filter.liquid`, `facets-value.liquid`: filters and sort for collection and search.
  - Desktop: horizontal dropdowns (checkbox lists, a price range with two handles) and active pills.
  - Mobile: a "Filter and sort" drawer with sub-panels.
  - Without JS, the same markup submits as a GET form.
- `snippets/customer-address-fields.liquid`: made by core as a shared helper. Only the addresses section uses it, so I
  took it over as a customer-section asset and renamed `nc-form-row` (a merchant class) to `nc-customer__row`.

### 1.3 Assets
- CSS:
  - Components: `component-product-card.css`, `component-article-card.css`, `component-facets.css`,
    `component-pagination.css` (underline style), `component-prose.css` (merchant rich text, see 3),
    `component-customer.css`.
  - Sections: `section-main-cart.css`, `section-featured-collection.css`, `section-newsletter.css`,
    `section-main-collection.css`, `section-main-list-collections.css`, `section-main-search.css`,
    `section-main-404.css`, `section-main-page.css`, `section-main-contact.css`, `section-main-track-order.css`,
    `section-main-blog.css`, `section-main-article.css`, `section-page-scroll-progress.css`, `section-main-password.css`.
  - Template: `template-gift-card.css`.
- JS (vanilla custom elements and listeners, no libraries, all `defer`):
  - `main-cart.js` (cart page; see 2)
  - `facets.js` (`<nc-facets>`)
  - `track-order.js` (`<nc-track-order>`)
  - `share.js` (`<nc-share>`)
  - `scroll-progress.js` (`<nc-scroll-progress>`)
  - `customer.js` (`<nc-customer>`)
  - `gift-card.js` (`<nc-gift-card>`)
- Each section loads only its own CSS and JS. Examples: pagination CSS loads only when comments are on, and share.js
  only when sharing is on.

### 1.4 Templates (instance settings from the spec JSON of each section)
| template | sections (order) |
|---|---|
| `cart.json` | cart-items, cart-footer, featured-collection ("You may also like", collection all), newsletter |
| `collection.json` | main-collection-banner, main-collection-product-grid |
| `list-collections.json` | main, newsletter |
| `search.json` | main, newsletter |
| `404.json` | main, newsletter |
| `page.json` | main |
| `page.contact.json` | main, form (main-contact) |
| `page.track-order.json` | main (main-track-order), recommendations (featured-collection) |
| `blog.json` | main (saved-lives) |
| `blog.news.json` | main, newsletter (the News blog needs templateSuffix "news") |
| `article.json` | page_scroll_progress, main |
| `password.json` | main (layout password) |
| `customers/*.json` (7) | main (padding 52 / 52) |
| `gift_card.liquid` | Liquid template |

- No novacareus.com links. Product links use `/products/novacare-anti-choking-device` or Liquid routes. The text
  support@novacareus.com stays, as the conventions say.
- The cart empty button points to `shopify://products/novacare-anti-choking-device`; when blank, it falls back to
  /collections/all.

### 1.5 Locale (only through `scripts/merge-json.py`; fragments in `tmp/other-pages/frag/locale1-8.json`)
- Key counts by prefix: `cart.*` 15, `collections.*` 24, `search.*` 9, `blogs.*` 21, `customer.*` 81, `templates.*` 13,
  `newsletter.*` 3, `track_order.*` 20.
- I also use core's existing `gift_card.*` keys and a few `general.*` keys.
- A script checked all 194 `| t` keys used in my files: none is missing.

### 1.6 Docs
`/home/user/test/novacare-build/docs/MERCHANT_CLASSES.md`, generated by `tmp/other-pages/scan_classes.py` and
`make_merchant_doc.py`:
- every `nc-` class used by merchant content (89 classes from 235 sources);
- where the theme uses the same names (27 rows);
- an owner and a recommendation for each collision.

---------------------------------------------------------------------------------------------------------------------
## 2. Behaviour notes

- **Cart page** (`main-cart.js` on top of core `NC.cart` in global.js)
  - Quantity +/-, typed quantity (change on blur) and remove all re-render cart-items and cart-footer through the
    Section Rendering API.
  - A failed update (for example 422 "You can only add 3...") re-renders the lines with the server quantity and shows
    the message under them.
  - Keyboard focus survives the re-render: the same control of the same line gets focus back. Removing a line focuses
    the next line; removing the last line focuses "Your cart is empty" (tabindex -1, no ring).
  - "-" is unavailable at quantity 1, as on live: it is dimmed, has `aria-disabled="true"`, and Enter or Space on it
    does nothing.
  - Gift lines (`_nc_gift`) show "FREE GIFT" and "FREE"; `_` properties are never printed (core's `cart-line-item`).
- **Facets** (`<nc-facets>`, collection and search)
  - Changes fetch `?{params}&section_id=` and swap the results; the URL is updated with `replaceState`; the back
    button works.
  - Open dropdowns and drawer sub-panels stay open across re-renders, and focus is restored.
  - The price range updates on the keyboard and fetches after a 500 ms debounce.
  - Escape and outside clicks close; the drawer locks scrolling and traps focus.
  - The search field has a clear button.
- **Track order** (`<nc-track-order>`, a native page that replaces the Track123 app)
  - Two tabs (roving tabindex, arrow keys, Home and End).
  - Tracking number: opens 17TRACK in a new tab (`https://t.17track.net/en#nums=<n>`, `noopener`), then shows the
    status "17TRACK opened in a new tab. Open it again".
  - Order number: a native contact form (tags `order-tracking`) with a success text and a "Log in to see your orders"
    link.
  - Client-side validation uses `aria-invalid`, a message under the field, and focus on the first invalid field.
- **Blog post** (`main-article`)
  - Hero image in the page width (full width on mobile) with its own ratio, loaded eagerly.
  - Navy title band with title, excerpt and date. Body in `nc-prose`.
  - Share: `navigator.share` when it exists. Otherwise a panel with the URL and a copy button (clipboard API, with an
    `execCommand` fallback) and a polite status line.
  - Back link; optional tags; comments only when the blog has them on.
  - JSON-LD (`article | structured_data`) is printed only when the body has none: live bodies carry their own Article
    JSON-LD.
- **Scroll progress bar**: fixed at the top (or bottom), above the sticky header (z-index 40; header 30, overlays
  90+). Updates on scroll and resize through rAF; no transition under reduced motion; aria-hidden.
- **Customer pages** (`<nc-customer>`)
  - Login and recover share one page: `#recover` shows the recover form, Cancel returns, and focus moves to the open
    panel.
  - Errors are wired with `aria-invalid` / `aria-describedby`, and the first error gets focus.
  - Deleting an address asks for confirmation (`form[data-nc-confirm]`; no inline script).
- **Gift card** (`<nc-gift-card>`): copy code (status "Code copied to clipboard"); the print button is shown only with
  JS; print styles hide the actions.
- **Password page**: the card is centred; signup form and admin login link.

---------------------------------------------------------------------------------------------------------------------
## 3. Merchant rich text (`component-prose.css`, wrapper `.nc-prose`)

- Page bodies and blog post bodies contain merchant HTML and CSS with `nc-` classes.
- The defaults use `:where()`, so their specificity is zero. Merchant one-class rules (`.nc-eyebrow`, `.nc-tip li` ...)
  win over them, just as they win over browser defaults on live. Core's `.nc-rte` is not used there for this reason.
- Live evidence behind each rule:
  - Paragraphs: 16/28.8 (15/27 on mobile) with 1em margins, and they set the body size themselves (a merchant wrapper
    with font-size 15px still had 16px paragraphs on desktop).
  - Page bodies keep list markers inside; article bodies hang them outside.
  - hr: 1px rgba(18,18,18,.2) with 70 / 50 px margins.
  - Links: accent .85, underlined on hover only.
  - Images align to the bottom of the line.

---------------------------------------------------------------------------------------------------------------------
## 4. Accessibility and performance

- Real forms, labels and buttons; icon buttons have aria-labels; errors use `role="alert"` and status lines use
  `role="status"`.
- Focus is managed in the drawer, tabs, share panel, customer panels and cart re-renders; reduced motion is respected.
- Images go through core's `image` snippet with srcset and sizes. Cards are lazy except the first row; the article hero
  is eager. Media boxes keep their aspect ratio (no layout shift).
- No external libraries; JS is deferred and loaded only by the sections that need it. No inline scripts or handlers.

---------------------------------------------------------------------------------------------------------------------
## 5. Verification

### 5.1 Pixel compares against the live crops
Diff % of pixels: section screenshot (harness `shoot.js --freeze`) against the spec crop, using `compare.js`.

| page / section | 1440 | 390 | note |
|---|---|---|---|
| cart, empty (cart-items) | 0.00 | 0.00 | re-checked after the focus change |
| cart, filled (desktop crop only) | 0.63 | - | mock title and variant row; re-checked after the focus change |
| cart footer, filled | 1.02 | - | 50 px shorter: no Shop Pay button in the harness |
| cart featured-collection | 15.92 | 16.14 | heights equal (774); mock product order and prices differ (live sorts "all" A-Z) |
| newsletter (cart) | 0.22 | 2.23 | 1 px sub-pixel vertical offset |
| newsletter (blog.news) | 0.04 | 0.08 | |
| collection banner | 0.00 | 0.00 | |
| collection product grid | 22.81 | 29.24 | heights -1 / -10 px; see the note after the table |
| list-collections, title band | 0.00 | 0.00 | card intentionally not stretched (6); raw 8.10 / 13.77 |
| search, top 330 / 420 px | 4.67 | 16.48 | input font (6), no mock filters, 71 mock results vs 15; raw 23.23 / 25.05 |
| 404, inner content | 0.00 | 0.01 | live crop excludes the 70 px margins that our crop includes; raw 4.74 / 17.15 |
| page about-us | 0.00 | 0.00 | document heights within 1 px |
| page contact-us | 0.00 | 0.00 | |
| page share-your-life-saved-story | 0.00 | 0.00 | |
| page register-warranty | 0.00 | 43.88 | mobile: the merchant's fixed geo overlay and the sticky header sit in the element shot |
| blog saved-lives | 0.02 | 0.04 | heights identical |
| blog news | 0.02 | 0.05 | |
| article life-saved-170 | 0.02 | 0.02 | heights identical; document 4347 vs 4348 |
| article lifevac-review | 0.01 | 0.01 | document 6084 = live |

Collection product grid note: the diff comes from mock data, not layout:
- the harness sorts "Featured" where live sorts A-Z;
- prices and titles differ;
- the harness has no Search & Discovery filters, so "Filter:" is missing.

Further checks:
- Article node compare (`tools/nodecmp.js`, `tools/rects.js`): every matched body node and every hero, band, title,
  excerpt, meta, share, summary, icon and back-link rect is equal to live at both widths.
- Facet dropdown states (availability and price open) match the live state crops in panel position and size.

### 5.2 Interactive tests (Playwright plus the harness server; no page errors in any run)
- `tools/cart_test.js`, **all pass**:
  - device1: qty 1 with "-" dimmed and `aria-disabled`; + gives 2 and $119.98; - gives 1; typed 3 gives $179.97.
  - A 422 shows the message with qty 3 kept; remove shows the empty state and an empty footer.
  - Keyboard: Enter on "-" at 1 sends no request; Enter on "+" keeps focus on "+" and Space works again; removing the
    last line focuses the empty heading; removing a middle line focuses the next line.
  - device2gifts: 4 "FREE GIFT" tags, FREE prices, no `_` properties.
  - Mobile 390: no horizontal overflow, and tapping "+" works.
- Facets (`facets/interact.js` with an injected mock filter server), **all pass**:
  - AJAX filtering, replaceState, dropdowns kept open with focus restored, pills, outside click, Escape.
  - Price keyboard plus debounced fetch with `filter.v.price.gte`, sort re-render, pill remove, price Reset.
  - Mobile drawer: scroll lock, focus on Close, sub-panel kept open while filtering, Apply, Escape, back button.
- `tools/track_test.js`, **all pass**: required and invalid-email messages, `aria-invalid` with focus on the first
  invalid field, the error clears while typing, tabs by arrows, Home and click, and the popup URL
  `https://t.17track.net/en#nums=YT24123456` with `opener === null`.
- `tools/article_test.js`, **all pass**:
  - Share panel without `navigator.share`: geometry equals live; absolute URL; copy writes it with the status "Link
    copied to clipboard".
  - Escape closes and focuses Share; outside click closes; Enter opens. With `navigator.share`, it is called with
    {url, title}.
  - Progress bar: 0 / 50 / 100 % at top / middle / bottom, 4 px #6D388B, above the header, aria-hidden; reduced motion
    is respected.
- `tools/cust_test.js`, **all pass**:
  - Login / recover toggle with focus; Create account link; address delete confirm (synthetic form, the harness has no
    addresses).
  - Gift card: print button revealed, and copy writes "HARN ESS1 2345 6789" with its status.
- Search renders checked for q=novacare, q="" ("Search" and the form only) and q=zzzz (the no-results text). The
  comments branch of the article was rendered with the condition forced (`--eval`), because the harness blog has
  comments off.

### 5.3 Lint, render, validation
- `node scripts/lint.js` on all 78 of my files: 0 errors, 0 warnings. Whole theme: 0 errors; the 9 warnings are all in
  core files.
- `node harness/render.js --all`: 30/30 templates render. Only global warnings remain (image_url input x9,
  `payment_type_svg_tag`).
- `python3 scripts/validate_theme.py`: 0 errors and 1 warning. The warning is "main-contact has presets"; this is on
  purpose (6).
- Merchant class scan: no pages-owned collisions are left, apart from two intentional ones:
  - `main-page-title page-title` on the page title, so the register-warranty CSS can hide it (INDEX fix 5);
  - a scoped `.nc-badge` undo in component-prose.css.

---------------------------------------------------------------------------------------------------------------------
## 6. Deliberate deviations and known gaps

**Deviations** (most follow spec INDEX section 6, "Fixes"):
- /collections: the single "Home page" card keeps the column width (406.7 / 172.5) and is centred. Live stretches it to
  1300 x 1368 (fix 3).
- Search, newsletter and quantity inputs use Poppins (`font: inherit`); live shows Arial (fix 7).
- Product card: radius 6 below 750 px (fix 8). Multi-variant quick add is a "Choose options" link; live opens a modal.
- `main-contact` keeps a "Contact form" preset, so merchants can add the form to any page. The validator warns about
  presets on main-* sections; this one is not a main section, it only follows the CONTRACTS name.
- 404: the 70 px top and bottom space is padding inside the section (live measured the box without its margins).
  Visually identical.
- Article:
  - The excerpt uses `strip_html` (fix 10).
  - JSON-LD is printed only when the body has none.
  - List markers hang outside in articles and stay inside on pages, as live.
  - The share and back icons are my own drawings.
- Scroll progress bar: z-index 40, where live uses 4, because our sticky header sits at 30. Colour #6D388B is kept for
  fidelity (fix 15).
- Track order: tracking numbers open 17TRACK; order numbers send a contact request (fix 12).
  - `contact_label` is "Email used for the order" instead of "Email or Phone Number", because the contact form needs an
    email address to answer.
  - The order button says "Send me my tracking details".
- Cart: "-" is unavailable at quantity 1 for keyboard and screen-reader users too, not only for mouse users.

**Not on live / not captured** (built from the spec and the theme tokens, no live reference):
- Customer account pages: live uses the hosted new customer accounts.
- Password page and gift card page.
- Mobile filled cart: sanity-checked only (layout, no overflow, controls).
- register-warranty without the geo overlay; blog and article hover states; cart login-link hover.
- Tablet widths (750-989).
- The live track-order widget (its app host is blocked).
- The no-JS 17TRACK fallback link (`?nums=`) is unverified.

**Harness limits:**
- No Search & Discovery filters: facets were tested with a mock filter server.
- Blog comments are off: the comments branch was only render-checked.
- No customer orders or addresses; `form.password_needed` is false; no Shop Pay or dynamic checkout buttons.
- `nil != blank` is true in the harness, so the product card uses explicit booleans.

---------------------------------------------------------------------------------------------------------------------
## 7. Notes for other owners

- **core**
  - `base.css` `.nc-badge`, `.nc-form-row` and `.nc-h2` collide with merchant classes (MERCHANT_CLASSES.md); please
    rename them.
  - Other base.css differences from live:
    - `.nc-rte a` is underlined at rest (live is not);
    - form controls inherit line-height and letter-spacing (live: normal);
    - live images use `vertical-align: bottom`;
    - `strong` is `bolder`.
  - `snippets/cart-line-item.liquid`: the qty and remove buttons have no `id` or `data-nc-focus-id`, so
    `applySections` cannot restore focus after a change. The cart page handles this in main-cart.js; the drawer loses
    focus (also for global).
  - I took over `snippets/customer-address-fields.liquid` (renamed `nc-form-row` to `nc-customer__row`).
  - `templates.password.admin_link_html` was updated (plain link, no Dawn classes).
  - The whole-theme lint warnings are all in core files.
- **global**
  - Keep the `nc-footer*`, `nc-divider` and `--nc-footer-bg` names stable: the visor FAQ merchant CSS targets them.
  - `is-open` is used in JS.
  - Harness warnings: image_url x9 and `payment_type_svg_tag`.
  - The header z-index is 30 and the scroll progress bar uses 40; keep the header below 40.
  - The cart drawer has the same focus loss after quantity changes (see core).
- **product**: `nc-trust` (section-main-product.css, product-trust.liquid) is a merchant class.
- **content**: `featured-blog` uses `nc-h2` (a merchant class).
- **reviews**: `reviews.liquid` uses `nc-h2`; `is-open`.
- **harness**: `nil != blank` is true; no comments, orders or addresses data; no filters.
- **admin (Nova)**:
  - The News blog needs templateSuffix "news".
  - contact-us with templateSuffix "contact" adds a native form that live does not have (accept it, or set it to null).
  - Enable Search & Discovery filters (availability, price).
  - share-your-life-saved-story posts to a Google Forms placeholder (INDEX fix 4).

---------------------------------------------------------------------------------------------------------------------
## 8. How to re-run (tools in `tmp/other-pages/tools/`)
- Render: `node harness/render.js --template <t> [--handle h | --article blog/handle] --out <file>`. Shoot:
  `node harness/shoot.js --url <file> [--mobile] --selector '#shopify-section-template--1__<key>' --freeze --out <png>`.
  Compare: `node harness/compare.js <live.png> <ours.png> --out <cmp.png> [--crop y0:y1]`.
- Behaviour: `node tools/cart_test.js`, `node tools/article_test.js`, `node tools/cust_test.js`,
  `node tools/track_test.js`, and `node facets/interact.js` (needs `facets/server.js`).
- Geometry: `node tools/nodecmp.js`, `node tools/rects.js`, `node tools/dochm.js <0|1> <html>...`.
- Merchant classes: `python3 -I scan_classes.py scan.json && python3 -I make_merchant_doc.py scan.json <docs path>`.

---------------------------------------------------------------------------------------------------------------------
## 9. Verify (pages-verify, 2026-12-11) - full report in `specs/other-pages/VERIFY.md`

An independent verifier compared everything at 1440 and 390 against the live crops, ran behaviour tests through
`serve.js` and Playwright, and ran robustness checks. Tests and tools are in `tmp/other-pages-verify/`.

### 9.1 Fixed in builder-owned files

`snippets/product-card.liquid` and `assets/component-product-card.css`:
- The media now has rounded top corners only; the bottom corners are square, as on live. (The spec text said all
  corners; the crops show otherwise.)
- Sale badge:
  - 2.6 px higher;
  - text at 90 % white;
  - the tag icon is a 12 px glyph, mirrored as on live;
  - `[amount]` in the badge text now prints the saved amount.
- The rating row is 22.4 px, which fixes the mobile card being 1.4 px short.
- The add-to-cart button has no `aria-label` any more. Its accessible name is the visible "Add to cart" plus a
  visually hidden ": {title}" (WCAG 2.5.3, label in name).

Other sections:
- `sections/featured-collection.liquid`: the mobile slider chevrons are 16 px with stroke 2.6, as on live.
- `sections/main-search.liquid` and `assets/section-main-search.css`:
  - the submit magnifier is 17 px with stroke 1.2;
  - the clear button has a faint ring (r 8.5, opacity .18).
- `assets/component-facets.css`:
  - dropdown padding 5.5 px;
  - 2 px checkbox border;
  - option letter-spacing .96 px;
  - price slider: 16/22 labels, 4 px track, 20 px thumbs with a 3 px border.
  - The price panel is now pixel-identical to the live state crop.
- `assets/section-main-cart.css`:
  - "Continue shopping" letter-spacing .06em (167 px wide, equal to live);
  - the +/- icons are 16 px with stroke 1.8 (10 px glyph as on live);
  - the disabled "-" third of the box is lighter, as on live;
  - the trash icon box is 19 px (13 px glyph).

### 9.2 Results after the fixes

Visual (unchanged from 5.1 except these):
- cart filled: 0.52 %;
- product card desktop: 0.21 / 0.23 %;
- product card mobile: 0.20 %; at DPR 3: 0.56 % (was 1.99);
- sale card: 5.21 % (mock price only).

Tests:
- facets: 51/51; cart: 28/28; pages: 45/45.
- `robust.js`: 30 URLs x 4 widths with 0 issues. Edge-case data (`mock-robust`) in 10 renders x 4 widths: 0 issues.
- Lint on the 78 files: 0 / 0.
- `render --all`: 30/30.
- `validate_theme`: 0 errors.

Open, with no live reference:
- "Choose options" wraps to two lines on cards at 990-1075 px.
- A blog card without an image keeps a grey media box.
