# other-pages - build spec index

Area: cart, collection, list-collections, search, 404, pages (about-us, contact-us, share-your-life-saved-story, register-warranty), track-order,
blogs (saved-lives, news), articles (life-saved-170, lifevac-review), customers (login), newsletter, product card.
Measured on the live store 2026-12-11 with Playwright (1440x900 and 390x844, DPR 1, US market via the site's own country form; fonts ready,
slow scroll, fixed overlays hidden). Raw dumps: `data/*.json`; tools: `tools/`; reference crops: `shots/` (raw captures in `shots/raw/`,
interaction states in `shots/states/`). All links de-domained; main product = `/products/novacare-anti-choking-device`; support@novacareus.com kept.
Global tokens (fonts, type scale, buttons, inputs, reveal) are in the global/home specs; values quoted here were re-measured on these pages.

## 1. Templates and sections (live page order)
| template (Nova) | order | type | spec | shots |
|---|---|---|---|---|
| cart.json | 1 cart-items | main-cart-items | cart__cart-items.md | cart__cart-items_{desktop,mobile} (empty), cart__cart-items--filled_desktop |
| | 2 cart-footer | main-cart-footer | cart__cart-footer.md | cart__cart-footer_desktop |
| | 3 featured-collection | featured-collection (NEW) | cart__featured-collection.md | cart__featured-collection_{desktop,mobile} |
| | 4 newsletter | newsletter | newsletter.md | newsletter_{desktop,mobile} |
| collection.json (/collections/all) | 1 main-collection-banner | main-collection-banner | collection__main-collection-banner.md | collection__main-collection-banner_* |
| | 2 main-collection-product-grid | main-collection-product-grid | collection__main-collection-product-grid.md | collection__main-collection-product-grid_*, states/facet_* |
| (snippet) | product card | snippet product-card | product-card.md | product-card_{desktop,mobile}, product-card--sale_desktop, states/card_hover_desktop |
| list-collections.json | 1 main, 2 newsletter | main-list-collections, newsletter | list-collections__main.md, newsletter.md | list-collections__main_* |
| search.json | 1 main, 2 newsletter | main-search, newsletter | search__main.md, newsletter.md | search__main_* |
| 404.json | 1 main, 2 newsletter | main-404, newsletter | 404__main.md, newsletter.md | 404__main_* |
| page.json | 1 main | main-page | page__main.md (+ page__about-us.md, page__share-your-life-saved-story.md, page__register-warranty.md) | page__<handle>_* |
| page.contact.json | 1 main, 2 form (Nova addition) | main-page, main-contact | page__contact-us.md | page__contact-us_* |
| page.track-order.json (NEW page) | 1 main, 2 recommendations | main-track-order, featured-collection | page-track-order__main.md | page-track-order__live-loading_* (live widget blocked) |
| blog.json (saved-lives) | 1 main | main-blog | blog__main.md | blog__saved-lives_* |
| blog.news.json (news) | 1 main, 2 newsletter | main-blog, newsletter | blog__main.md, newsletter.md | blog__news_*, blog__news-newsletter_* |
| article.json | 1 page_scroll_progress, 2 main | page-scroll-progress (NEW), main-article | article__page_scroll_progress_frxPeK.md, article__main.md | article__life-saved-170_*, article__lifevac-review_* |
| customers/login.json (+ other customer templates) | 1 main | main-login etc. | customers__login.md | none (live = hosted new customer accounts) |
Below every template: footer group (divider 60 / 30 + footer) - owned by the global agent.

## 2. Section types (full proposed schemas; the spec files hold the measured reasons and the exact instance JSON)
- **main-cart-items**: empty_button_label (text; "Continue shopping"); empty_button_link (url; blank -> /collections/all; instance `shopify://products/novacare-anti-choking-device`);
  show_login_prompt (checkbox; true); padding_top / padding_bottom (range 0-100 step 2 px; 0 / 24).
- **main-cart-footer**: show_note (checkbox; false); show_tax_note (checkbox; false); show_dynamic_checkout (checkbox; true); padding_top / padding_bottom (0 / 24).
- **featured-collection** (NEW, also used on track-order): heading (inline_richtext; "Featured collection" / instance "You may also like"); heading_size (select h1/h2/h3; h2);
  heading_alignment (left/center; center); collection (collection; blank = all products); products_to_show (range 2-12; 4); columns_desktop (range 2-5; 4);
  slider_mobile (checkbox; true); slides_mobile (select 1/2; 2); show_view_all (checkbox; true); view_all_label (text; "View all"); show_rating (true);
  show_quick_add (false); show_secondary_image (true); image_ratio (adapt/square/portrait; square); background_color (color; #FFFFFF);
  padding_top / padding_bottom (range 0-120 step 4 px; 100 / 100). Mobile slider = `<nc-slider>`.
- **newsletter** (5 identical instances: cart, 404, list-collections, search, blog.news): heading (inline_richtext; "Subscribe to our emails"); heading_size (h0/h1/h2/h3; h1);
  text (richtext; "<p>Join our email list for exclusive offers and the latest news.</p>"); email_label (text; "Email"); button_label (text; "Sign up");
  button_style (solid_dark/primary; solid_dark); background_color (#F3F3F3); text_color (#121212); button_bg / button_text (#121212 / #F3F3F3);
  form_width (range 280-600 step 10 px; 360); full_width (true); padding_top / padding_bottom (range 0-120 step 2; 68 / 52, mobile 75%); padding_x (90, mobile 30).
- **main-collection-banner**: show_description (true); show_image (false); heading_size (h0/h1/h2; h1); padding_top / padding_bottom (range 0-100 step 2; 0 / 0).
- **main-collection-product-grid**: products_per_page (range 8-36 step 4; 16); columns_desktop (range 1-5; 4); columns_mobile (select 1/2; 2);
  enable_filtering (true); filter_type (horizontal/drawer; horizontal); enable_sorting (true); show_rating (true); show_quick_add (true);
  show_secondary_image (true); image_ratio (square); padding_top / padding_bottom (range 0-100 step 2; 0 / 36).
- **main-list-collections**: title (text; "Collections"); sort (alphabetical...; alphabetical); image_ratio (square); columns_desktop (range 1-4; 3);
  columns_mobile (1/2; 2); hide_collections (text; ""); padding_top / padding_bottom (48 / 36).
- **main-search**: results_per_page (range 8-36 step 4; 24); columns_desktop (1-5; 4); columns_mobile (1/2; 2); image_ratio (square); show_rating (true);
  show_quick_add (false); show_secondary_image (true); article_show_date (true); article_show_badge (true); enable_filtering (true); enable_sorting (true);
  padding_top / padding_bottom (36 / 36).
- **main-404**: subtext (text; "404"); heading (text; "Page not found"); button_label (text; "Continue shopping"); button_link (url; blank -> /collections/all);
  margin_top / margin_bottom (range 0-120 step 2; 70 / 70).
- **main-page**: show_title (true); narrow (true); padding_top / padding_bottom (range 0-100 step 4; 0 / 36, instance 0 / 0). Title MUST carry `main-page-title page-title`.
- **main-contact** (Nova addition on page.contact): existing section; rename its root class away from `nc-contact` (merchant class).
- **main-track-order**: heading ("Track Your Order"); text (richtext; ""); show_order_tab (true); order_tab_label ("Order Number"); tracking_tab_label ("Tracking Number");
  contact_label ("Email or Phone Number"); button_label ("Track"); tracking_url (text; "https://t.17track.net/en#nums=[number]");
  success_text ("Thanks! We will email you the latest status of your order within 24 hours."); note (richtext); progress_color (#27AE60);
  padding_top / padding_bottom (40 / 52).
- **main-blog**: articles_per_page (range 2-24; 6); columns_desktop (range 1-4; 2); image_height (adapt/small/medium/large; medium); show_date (true);
  show_excerpt (true); show_tags (false); padding_top / padding_bottom (range 0-100 step 4; 0 / 64, mobile 75%).
- **main-article**: show_image (true); image_container (page_width/full; page_width); show_header_band (true); header_color_scheme (color; #1F4F7A);
  show_date (true); show_author (false); show_tags (false); show_share (true); narrow (false); padding_top / padding_bottom (0 / 0).
- **page-scroll-progress** (NEW): bar_height (range 2-10; 4); corner_radius (range 0-10; 3); color (#6D388B); track_color (blank); position (top/bottom; top);
  show_on_mobile (true); show_percentage (false). enabled_on article/page/product.
- **main-login** + other customer sections: no settings (optional padding 52 / 52); used only with classic accounts.

## 3. Snippets and custom elements
- `product-card` (core snippet; requirements + FIX list in product-card.md): params product, image_ratio, show_rating, show_quick_add, show_badge,
  show_secondary_image, sizes, loading, heading_tag, reveal_index, class. Hover = crossfade to image 2 + scale 1.03; quick-add hover = fill wipe (`nc-button--wipe`).
- `article-card` (NEW, blog + search): article, image_ratio, image_height, show_date, show_excerpt, badge ("Blog" in search), title_truncate (50), reveal_index.
- `pagination` (collection, search, blog): paginate, anchor; 44 x 44 items, gap 10, current item underlined, caret prev/next, ellipsis.
- `<nc-slider>` (featured-collection mobile), `<nc-scroll-progress>` (page-scroll-progress), `<nc-track-order>` (tabs + validation),
  `<nc-facets>` (collection/search filters + sort + mobile drawer), share button (details + navigator.share + copy).

## 4. Cart drawer (owned by the global agent) - notes from these pages
- Product-card "Add to cart" (collection, search, featured-collection) must `NC.cart.add`, then dispatch `nc:cart:updated` + `nc:cart:open` (live opens the drawer).
- On /cart the drawer section exists but never opens; cart page and drawer share the line rendering rules (hide `_` properties, "FREE GIFT" for `_nc_gift`, "FREE" at price 0).
- The empty drawer button should use the same link as the cart page (`/products/novacare-anti-choking-device`).

## 5. Reserved merchant classes (never define these in the theme; full list `data/merchant_classes.json`)
contact-us (10): nc-contact nc-eyebrow nc-h2 nc-hero nc-hours nc-lead nc-mailbtn nc-plainmail nc-tip nc-trust.
share-story (17): nc-badge nc-checkbox-group nc-form nc-form-group nc-form-row nc-form-section nc-replacement-note nc-report-hero nc-report-page nc-req
nc-section-title nc-stat-item nc-stat-label nc-stat-num nc-stats-bar nc-submit-btn nc-tag.
register-warranty (36): nc-auth-badge nc-check-circle nc-geo-* (caret combo continue empty fflag field foot globe hint input list mini-spinner modal opt overlay
panel sub title) nc-order-note nc-req nc-shield nc-step nc-step-label nc-step-num nc-steps nc-w-error nc-w-group nc-w-row nc-w-submit nc-w-success
nc-warranty-footer nc-warranty-form-wrapper nc-warranty-hero nc-warranty-page.
Current theme collisions: `.nc-contact` (main-contact + `section-main-page.css` margin-top 4rem), `.nc-h2`, `.nc-badge`, `.nc-form-row` -> rename in the theme.

## 6. Fixes (proposed)
1. All main-product links -> `/products/novacare-anti-choking-device` (cart empty button + "Continue shopping", article bodies via the admin plan; redirects in tomorrow/redirects.json).
2. Login links -> `routes.account_login_url` (live uses the new-customer-accounts redirect URL).
3. /collections: the single "Home page" card stretches to 1300 x 1368 (desktop) -> keep the column width (406.7 / 172.5) and centre it.
4. share-your-life-saved-story: form posts to a Google Forms `YOUR_FORM_ID` placeholder (submissions lost) -> merchant provides a real form id, or native contact-form section.
5. register-warranty: theme title needs `main-page-title page-title` so the body CSS can hide it; external worker / geo redirect / placeholder
   your-uk-store.com + your-ca-store.com URLs need a merchant decision.
6. Rename theme classes that collide with merchant classes (section 5); remove `.nc-contact { margin-top: 4rem }`.
7. Inputs (search, newsletter, cart quantity) render Arial on live -> `font: inherit` (Poppins).
8. Product card: radius 12 -> 6 below 750, badge position, quick-add sizes, hover crossfade (product-card.md FIX list). Live rows are top-aligned with
   unequal card heights (474 / 495 / 516) - keep for fidelity; equal heights per row is an optional improvement.
9. Featured collection on /cart recommends shipping-protection / gift-service products from "all" on live -> faithful default; optional curated collection.
10. Article header excerpt: render `article.excerpt | strip_html` (life-saved-170's stored excerpt contains pasted diff-viewer HTML wrappers).
11. News blog needs `templateSuffix: "news"` (blog.news.json with newsletter); saved-lives stays on blog.json.
12. Track order: native page replaces the Track123 app (tracking number -> universal tracker; order number -> contact form + account link); app config typo "NovaCore" irrelevant.
13. Search & collection filters: enable Search & Discovery filters (availability, price) on Nova or the facet bar is empty.
14. contact-us: live uses the default page template; the admin plan's page.contact adds a native form (not on live) - accept or set templateSuffix null.
15. Progress bar colour #6D388B is off-brand (keep for fidelity; optional #1F4F7A).
16. Load Poppins 800 (merchant pages use 800) and 400 italic (article bodies) in addition to 400/600/700/900.

## 7. Blocked / not measured
- Storefront bot challenge (HTTP 429 + Cloudflare challenge) intermittently on 2026-12-11; a final re-capture run stopped at "429 at start" (no retries, no workarounds).
  Not captured: mobile cart with an item (cart-items/footer filled at 390), register-warranty without the merchant geo overlay, blog/article hover states,
  cart login-link hover.
- `/account/login` -> account.novacareus.com (new customer accounts) is blocked here and not theme-rendered.
- `/apps/track-my-order`: Track123 widget host shp.track123.com blocked -> only the loading state; layout of the live widget unknown (config used instead).
- Third-party hosts blocked (ignored): Klaviyo, Google Tag Manager, AppLovin, shop.app, Cloudflare radar, Shopify telemetry.
- Tablet (750-989) widths were not measured on these pages.
