# Merchant class names and other global names (reserved - the theme must never define or use them)

Generated 2026-12-11 by the pages agent with `scan_classes.py` + `make_merchant_doc.py` (`/tmp/claude-0/s/025389632190/scratchpad/build/tmp/other-pages/`; re-run both after content changes).

Why: the merchant's own HTML (page bodies, article bodies, product descriptions, Custom Liquid / AI-generated sections)
ships its own `<style>`/`<script>` and uses class names with the same `nc-` prefix as this theme. On a page that shows
such content, (a) theme CSS that targets one of these names restyles the merchant markup, and (b) the merchant CSS
(inline in the page body, loaded after base.css) restyles any theme element that carries the same class.
Both directions are avoided by never using these names in theme CSS, Liquid markup or JS.

Sources scanned (merchant content only): `novacare-build/tomorrow/pages/*.json`, `tomorrow/blogs/articles/*.json`,
`tomorrow/products/*.json` (bodies/descriptions that go to Nova), `src/json/blog_*.atom` (article bodies + summaries),
`build/specs/*/content/*.html|json` (merchant Custom Liquid / AI section markup, product tab contents), and the live
captures `build/inventory/**/*.html` restricted to their merchant parts (`.rte` page/article/product bodies, article excerpt,
the inner markup of `custom_liquid_*` sections, AI-generated sections/blocks). For each source: `class` attributes,
CSS selectors in `<style>`, JS class APIs (`classList`, `className`, `querySelector`), ids, custom properties, keyframes,
`data-*` attributes and top-level JS globals. 235 sources, 330 class names.

## 1. Reserved `nc-` classes (merchant pages and sections) - NEVER use in theme code

### /pages/contact-us (body `<style>` + markup) - 10
`nc-contact` `nc-eyebrow` `nc-h2` `nc-hero` `nc-hours` `nc-lead` `nc-mailbtn` `nc-plainmail`
`nc-tip` `nc-trust`

### /pages/share-your-life-saved-story - 17
`nc-badge` `nc-checkbox-group` `nc-form` `nc-form-group` `nc-form-row` `nc-form-section` `nc-replacement-note` `nc-report-hero`
`nc-report-page` `nc-req` `nc-section-title` `nc-stat-item` `nc-stat-label` `nc-stat-num` `nc-stats-bar` `nc-submit-btn`
`nc-tag`

### /pages/register-warranty (markup + `<script>` that builds the geo picker) - 36
`nc-auth-badge` `nc-check-circle` `nc-geo-caret` `nc-geo-combo` `nc-geo-continue` `nc-geo-empty` `nc-geo-fflag` `nc-geo-field`
`nc-geo-foot` `nc-geo-globe` `nc-geo-hint` `nc-geo-input` `nc-geo-list` `nc-geo-mini-spinner` `nc-geo-modal` `nc-geo-opt`
`nc-geo-overlay` `nc-geo-panel` `nc-geo-sub` `nc-geo-title` `nc-order-note` `nc-req` `nc-shield` `nc-step`
`nc-step-label` `nc-step-num` `nc-steps` `nc-w-error` `nc-w-group` `nc-w-row` `nc-w-submit` `nc-w-success`
`nc-warranty-footer` `nc-warranty-form-wrapper` `nc-warranty-hero` `nc-warranty-page`

### Product page Custom Liquid sections on live (merchant markup; our Custom Liquid instances use the renamed `ncm-*` copies, but the live names stay reserved) - 21
`nc-4min-body` `nc-4min-description` `nc-4min-glow-bg` `nc-4min-line` `nc-4min-line2` `nc-4min-number` `nc-4min-section` `nc-4min-subtitle`
`nc-4min-title` `nc-5min-body` `nc-5min-glow-bg` `nc-5min-line` `nc-5min-line2` `nc-5min-number` `nc-5min-section` `nc-5min-subtitle`
`nc-5min-title` `nc-line` `nc-vs-header` `nc-vs-title` `nc-vs-word`

## 2. Other merchant class families (no theme collision possible while the theme keeps its `nc-` prefix; listed for completeness)

- Custom Liquid copies renamed by the product-lower spec (content agent instances) (24): `ncm-4min-body` `ncm-4min-description` `ncm-4min-glow-bg` `ncm-4min-line` `ncm-4min-line2` `ncm-4min-number` `ncm-4min-section` `ncm-4min-subtitle` `ncm-4min-title` `ncm-5min-body` `ncm-5min-glow-bg` `ncm-5min-line` `ncm-5min-line2` `ncm-5min-number` `ncm-5min-section` `ncm-5min-subtitle` `ncm-5min-title` `ncm-glow-button` `ncm-glow-container` `ncm-glow-wrapper` `ncm-line` `ncm-vs-header` `ncm-vs-title` `ncm-vs-word`
- Visor page custom sections (12): `ncv` `ncv-2col` `ncv-checks` `ncv-dot` `ncv-eta` `ncv-h` `ncv-img` `ncv-lens` `ncv-sub` `ncv-trust` `ncv-vs` `ncv-wrap`
- Visor before/after slider (18): `ncvba` `ncvba-after` `ncvba-before` `ncvba-box` `ncvba-crop` `ncvba-eyebrow` `ncvba-full` `ncvba-h` `ncvba-handle` `ncvba-hint` `ncvba-layer` `ncvba-line` `ncvba-range` `ncvba-sub` `ncvba-tag` `ncvba-tag--a` `ncvba-tag--b` `ncvba-wrap`
- FAQ cards (Custom Liquid, product pages) (12): `qna-a` `qna-card` `qna-card--center` `qna-grid` `qna-head` `qna-icon` `qna-pill` `qna-q` `qna-sub` `qna-tag` `qna-title` `qna-wrap`
- Visor FAQ cards (11): `vqna-a` `vqna-card` `vqna-grid` `vqna-head` `vqna-icon` `vqna-pill` `vqna-q` `vqna-sub` `vqna-tag` `vqna-title` `vqna-wrap`
- Product page heading blocks (4): `rf-line` `rf-sub` `rf-title` `rf-wrap`
- Featured review/story blocks (main product) (23): `vivian-card` `vivian-details` `vivian-excerpt` `vivian-full` `vivian-highlight` `vivian-name` `vivian-origin` `vivian-quote` `vivian-rating` `vivian-read-less` `vivian-read-more` `vivian-review-type` `vivian-stars` `vivian-story` `vivian-story-copy` `vivian-story-date` `vivian-story-heading` `vivian-story-label` `vivian-story-meta` `vivian-story-title` `vivian-tp-cta` `vivian-tp-rating` `vivian-tp-star`
- Christmas gift block (main product) (17): `xmas-card` `xmas-ck` `xmas-cta` `xmas-foot` `xmas-highlight` `xmas-kit-name` `xmas-kit-sub` `xmas-list` `xmas-photo` `xmas-stock` `xmas-story` `xmas-story-copy` `xmas-story-date` `xmas-story-heading` `xmas-story-label` `xmas-story-meta` `xmas-story-title`
- AI-generated "glow button" sections/blocks (27): `ai-glow-button` `ai-glow-button-<block id>` `ai-glow-button-container` `ai-glow-button-container-<block id>` `ai-glow-button-wrapper` `ai-glow-button-wrapper-<block id>` (one set per block id)
- Generic state / helper classes used by merchant JS+CSS (7): `active` `full` `is-open` `n` `open` `show` `sub` - the theme must not style these names unscoped (theme drawers toggle `is-open` too: keep it scoped as `.is-open > .nc-overlay`, merchant keeps `.qna-card.is-open`)
- Classes pasted into article/page/product bodies from other tools (Tailwind-style utilities, Word, chat exports) (45): `MsoNormal` `[&:not(:last-child)_ol]:pb-1` `[&:not(:last-child)_ul]:pb-1` `[li_&]:gap-1` `[li_&]:mb-0` `[li_&]:mt-1` `_animating_6ta1u_10` `_animating_yu34g_10` `_chunkWrapper_6ta1u_30` `_chunkWrapper_yu34g_39` `border-border-200` `border-l-[3px]` `border-l-transparent` `border-t-0.5` `break-all` `break-words` `flex` `flex-1` `flex-col` `font-bold` `font-claude-response-body` `font-mono` `for-adult-children` `gap-1` `group-data-[scrollable]/overlay:pr-6` `group/line` `items-start` `leading-[1.7]` `list-decimal` `mb-3` `min-w-0` `mt-3` `mx-1.5` `my-3` `pl-0` `pl-2` `pl-8` `pr-2` `quick-answer` `text-[1.125rem]` `text-text-100` `text-xs` `trust-signals` `whitespace-normal` `whitespace-pre-wrap`

## 3. Theme class names the merchant content targets ON PURPOSE (must exist and keep their names)

- `main-page-title` `page-title` - register-warranty body: `<style>.main-page-title, .page-title { display: none !important; }</style>`.
  The page title of `sections/main-page.liquid` (and any other section that prints `page.title` for a page) must carry both
  classes, otherwise "Product Authentication" shows above the merchant hero (pages agent: done).
- `nc-footer` `nc-footer__heading` `nc-footer__text` `nc-footer__copyright` `nc-footer__link` `.shopify-section-group-footer-group .nc-divider`
  and the custom property `--nc-footer-bg` - the visor page override (`specs/product-lower/content/...visor__ncv_faq.html`) was
  rewritten by the product-lower spec to target the theme footer: the global agent must keep these names stable.

## 4. Other global names in merchant content

- Custom properties defined by merchant CSS (22): `--b` `--bg` `--card` `--ink` `--line` `--n` `--nc-bg-soft` `--nc-footer-bg` `--nc-ink` `--nc-line` `--nc-muted` `--nc-navy` `--nc-navy-deep` `--nc-orange` `--nc-orange-dark` `--pos` `--qna-blue` `--qna-ink` `--qna-muted` `--qna-red` `--txt` `--y`. The theme must not define these names; theme tokens are `--nc-color-*`, `--nc-font-*`, `--nc-radius-*`... (`--qna-*` are set on `:root` by the FAQ Custom Liquid).
- `@keyframes` names (global namespace, last definition wins) (7): `breathe` `glow-pulse` `ncGeoSpin` `ncm-4min-breathe` `ncm-4min-glow-pulse` `ncm-5min-breathe` `ncm-5min-glow-pulse`. Theme keyframes must not use these names (theme: `nc-spin`, `nc-fade-in`, `nc-fade-up`, `nc-slide-in-right`, `nc-pulse` + section-specific `nc-*`).
- Element ids (33): `loox-reviews-feed` `looxReviews` `nc-4min-title-template--28546836693225__custom_liquid_9URDYT` `nc-consent` `nc-w-btn` `nc-w-email` `nc-w-name` `nc-w-order` `nc-xmas-gift` `ncGeoCombo` `ncGeoContinue` `ncGeoField` `ncGeoFlag` `ncGeoHint` `ncGeoInput` `ncGeoList` `ncGeoOverlay` `ncGeoPanel` `ncGeoSub` `ncGeoTitle` `ncm-4min-title-{{ section.id }}` `ncm-xmas-gift` `pc--optOutFormContainer` `qnaGrid` `qnaGrid-{{ section.id }}` `vivian-review-preview` `vivian-reviewer-name` `vivian-story-title` `vqnaGrid-{{ section.id }}` `warrantyForm` `warrantySuccess` `xmas-kit-name` `xmas-story-title`. Theme ids use `Nc...` PascalCase or `nc-`-prefixed section-scoped ids; never these.
- Top-level JS globals (classic `<script>` in register-warranty): `WORKER_URL`, `showError`. Theme scripts must not declare globals with these names (theme globals: `window.NC`, `window.NC_CONFIG`; custom elements `nc-*`).
- `data-*` attributes in merchant markup (23): `data-default-tab` `data-description` `data-diff-line` `data-diff-type` `data-email-label` `data-error` `data-form-button-text` `data-form-description` `data-form-email-label` `data-form-error` `data-form-opt-out-account-label` `data-form-opted-out` `data-form-success` `data-limit` `data-ncv-eta` `data-ncvba` `data-newtext-seq` `data-not-applicable` `data-product-id` `data-review-id` `data-reviews-to-display` `data-shopify` `data-success`. None starts with `data-nc-`, so the delegated `data-nc-*` hooks of `global.js` never act on merchant markup - keep all theme hooks `data-nc-*`.
- Unscoped merchant CSS: none hits theme markup (only `@media`, `@keyframes` and the FAQ `:root { --qna-* }`).

## 5. Collisions found in the theme (2026-12-11) and status

| name | theme file (owner) | where | effect | status |
|---|---|---|---|---|
| `is-open` | `assets/base.css` (core) | 1173 css selector | shared generic state class; both sides scope it (`.is-open > .nc-overlay` / `.qna-card.is-open`) - no visible effect | ok (scoped) |
| `is-open` | `assets/cart-drawer.js` (global) | 12 classList, 23 classList, 37 classList, 39 classList | shared generic state class; both sides scope it (`.is-open > .nc-overlay` / `.qna-card.is-open`) - no visible effect | ok (scoped) |
| `is-open` | `assets/header.js` (global) | 97 classList, 104 classList, 124 classList, 136 classList | shared generic state class; both sides scope it (`.is-open > .nc-overlay` / `.qna-card.is-open`) - no visible effect | ok (scoped) |
| `nc-badge` | `sections/main-addresses.liquid` (pages) | 22 class attribute | base.css `.nc-badge` adds `line-height 1.9` + `letter-spacing 1px` to the share-story hero badge (merchant rule `.nc-report-hero .nc-badge` does not set them) | fixed (renamed) |
| `nc-badge` | `assets/base.css` (core) | 1065 css selector | base.css `.nc-badge` adds `line-height 1.9` + `letter-spacing 1px` to the share-story hero badge (merchant rule `.nc-report-hero .nc-badge` does not set them) | REPORTED to core |
| `nc-badge` | `templates/gift_card.liquid` (pages) | 45 class attribute | base.css `.nc-badge` adds `line-height 1.9` + `letter-spacing 1px` to the share-story hero badge (merchant rule `.nc-report-hero .nc-badge` does not set them) | fixed (renamed) |
| `nc-contact` | `sections/main-contact.liquid` (pages) | 19 class attribute | merchant contact-us CSS (`.nc-contact`, `.nc-contact *`, max-width 720, system font) hit the theme contact form wrapper on the same page; theme `.nc-contact { margin-top: 4rem }` pushed the merchant block down | fixed (renamed) |
| `nc-contact` | `assets/section-main-page.css` (pages) | 22 css selector | merchant contact-us CSS (`.nc-contact`, `.nc-contact *`, max-width 720, system font) hit the theme contact form wrapper on the same page; theme `.nc-contact { margin-top: 4rem }` pushed the merchant block down | fixed (renamed) |
| `nc-form-row` | `sections/main-contact.liquid` (pages) | 38 class attribute | base.css `.nc-form-row + .nc-form-row { margin-top: 1.6rem }` adds 16px between the share-story form rows (merchant: margin-bottom 20 only) | fixed (renamed) |
| `nc-form-row` | `sections/main-article.liquid` (pages) | 66 class attribute | base.css `.nc-form-row + .nc-form-row { margin-top: 1.6rem }` adds 16px between the share-story form rows (merchant: margin-bottom 20 only) | fixed (renamed) |
| `nc-form-row` | `assets/base.css` (core) | 832 css selector | base.css `.nc-form-row + .nc-form-row { margin-top: 1.6rem }` adds 16px between the share-story form rows (merchant: margin-bottom 20 only) | REPORTED to core |
| `nc-form-row` | `snippets/customer-address-fields.liquid` (core) | 10 class attribute, 32 class attribute, 42 class attribute | base.css `.nc-form-row + .nc-form-row { margin-top: 1.6rem }` adds 16px between the share-story form rows (merchant: margin-bottom 20 only) | REPORTED to core |
| `nc-h2` | `sections/main-contact.liquid` (pages) | 21 class attribute | merchant contact-us CSS `.nc-h2 { 24px 800 centred navy, margin 40px 0 6px }` restyles any theme element with `nc-h2` shown on /pages/contact-us | fixed (renamed) |
| `nc-h2` | `sections/main-password.liquid` (pages) | 11 class attribute, 15 class attribute | merchant contact-us CSS `.nc-h2 { 24px 800 centred navy, margin 40px 0 6px }` restyles any theme element with `nc-h2` shown on /pages/contact-us | fixed (renamed) |
| `nc-h2` | `sections/featured-blog.liquid` (content) | 129 class attribute, 162 class attribute | merchant contact-us CSS `.nc-h2 { 24px 800 centred navy, margin 40px 0 6px }` restyles any theme element with `nc-h2` shown on /pages/contact-us | REPORTED to content |
| `nc-h2` | `assets/base.css` (core) | 118 css selector, 130 css selector, 356 css selector | merchant contact-us CSS `.nc-h2 { 24px 800 centred navy, margin 40px 0 6px }` restyles any theme element with `nc-h2` shown on /pages/contact-us | REPORTED to core |
| `nc-h2` | `templates/gift_card.liquid` (pages) | 34 class attribute, 39 class attribute | merchant contact-us CSS `.nc-h2 { 24px 800 centred navy, margin 40px 0 6px }` restyles any theme element with `nc-h2` shown on /pages/contact-us | fixed (renamed) |
| `nc-trust` | `sections/main-product.liquid` (product) | 445 class attribute | latent: merchant contact-us CSS `.nc-trust` / `.nc-trust div` would restyle the product trust row if both ever share a page | REPORTED to product |
| `nc-trust` | `assets/section-main-product.css` (product) | 538 css selector, 942 css selector | latent: merchant contact-us CSS `.nc-trust` / `.nc-trust div` would restyle the product trust row if both ever share a page | REPORTED to product |

Fixes recommended to other owners (they own the files):
- core / `assets/base.css`: rename the `.nc-badge` utility (e.g. `.nc-tag-badge`) and the `.nc-form-row` helpers (e.g. `.nc-field-row`, `.nc-field-row--split`; also `snippets/customer-address-fields.liquid`), and consider renaming `.nc-h2` (merchant contact-us CSS defines it). Until then no section may put `nc-h2` on markup that can render on /pages/contact-us (header, footer, cart drawer, main-page, main-contact).
- product / `sections/main-product.liquid` + `assets/section-main-product.css`: rename `nc-trust` (latent).
- content / `sections/featured-blog.liquid`: replace `nc-h2` with the `h2` element / own class (latent; not on the contact page today).

Pages-agent renames (done): `nc-contact*` -> `nc-contact-form*`; `nc-form-row` -> `nc-fields-row` (own CSS in each section); `nc-badge` -> section-local badge classes; `nc-h2` -> `h2` element or the section's own heading class.
