# Build contracts between theme builders (read with CONVENTIONS.md and CORE.md)

Several agents build the theme at the same time. These rules keep them from overwriting each other.

## 1. File ownership
Only the owner writes a file. If you need a change in a file you do not own, put a note in your report.

| Owner (agent) | Files |
|---|---|
| core (done first) | layout/*, config/settings_schema.json, assets/base.css, assets/global.js, snippets image/video/price/stars/icon-*/meta-tags/pagination, all template files until a later owner takes them |
| global | sections announcement-bar, header, footer, section-divider, cart-drawer, scroll-to-top; sections/header-group.json, footer-group.json; their assets (section-header.css, cart-drawer.js, ...) |
| content | sections image-with-text, image-slider, rich-text, testimonials, image-banner, featured-blog, cta-glow, custom-liquid, horizontal-ticker (+ assets section-*.css, slider.js / ticker.js); templates/index.json |
| product | sections/main-product.liquid and its snippets (product-media-gallery, product-info pieces, variant-picker, bundle-offer, sticky-atc, product-tabs) and assets (section-main-product.css, component-bundle-offer.css, product-form.js, media-gallery.js, bundle-offer.js) |
| reviews | sections/reviews.liquid, snippets review-badge.liquid + review-summary.liquid, assets reviews.js / section-reviews.css / reviews-data-*.js, tools in novacare-build/reviews/ |
| pages | snippets/product-card.liquid (after core), sections main-cart-items, main-cart-footer, featured-collection, newsletter, main-collection-banner, main-collection-product-grid, main-list-collections, main-search, main-404, main-page, main-contact, main-track-order, main-blog, main-article, page-scroll-progress, main-password, main-gift-card, customer sections; templates other than index/product*; their assets |
| templates (runs last) | templates/product*.json (all product templates), visor custom sections (sections/visor-*.liquid) |

Shared JSON (locales/en.default.json, config/settings_data.json): only through
`python3 /home/user/test/novacare-build/scripts/merge-json.py <target> <fragment>`. Locale key prefixes: global → `general.*`,
`header.*`, `footer.*`, `cart_drawer.*`; content → `sections.*`; product → `products.*`, `offer.*`; reviews → `reviews.*`;
pages → `cart.*`, `collections.*`, `search.*`, `blogs.*`, `customer.*`, `templates.*`, `newsletter.*`, `track_order.*`.

## 2. Bundle offer → cart (product, global and pages agents)
- The offer adds the main product's FIRST available variant × tier quantity with line-item properties
  `_nc_bundle` = tier title (e.g. "Buy 2"). Free gifts (only when the block setting "add gifts to cart" is on and the
  gift product exists on the store) are added as separate lines with properties `_nc_gift` = "1" and
  `_nc_bundle` = tier title. Properties starting with `_` are hidden by Shopify at checkout; the cart drawer and the cart
  page must not print them either, but must show a small "FREE GIFT" tag on lines with `_nc_gift` (and print a line's
  price as "FREE" when its final line price is 0).
- After adding: if the block's "skip cart" setting is on → `window.location = routes.root_url + 'checkout'`;
  otherwise dispatch `nc:cart:updated` (detail = cart JSON from /cart.js) and `nc:cart:open`.
- The gifts become free through native automatic Buy X Get Y discounts created in the admin tomorrow; the theme
  never fakes prices in the cart.

## 3. Reviews (reviews, product, pages, content agents)
- `{% render 'review-badge', product: product, style: 'card' %}` (collection/product cards) and
  `{% render 'review-badge', product: product, style: 'main' %}` (under the product title; links to `#reviews`).
  Renders nothing when the product has no reviews. Data comes from `snippets/review-summary.liquid`
  (`{% render 'review-summary', handle: product.handle %}` is NOT used directly by others).
- The product page reviews section is `sections/reviews.liquid` with `id="reviews"` on its wrapper.
- Live handle `novacare-one-button-anti-choking-device` = Nova handle `novacare-anti-choking-device`: review data must be
  found under both.
- Until the reviews agent delivers, `snippets/review-badge.liquid` is a stub that renders nothing.

## 4. Testing
Every builder renders its work in the offline harness (novacare-build/harness/README.md) at 1440px and 390px,
compares with the live crops in `/tmp/claude-0/s/025389632190/scratchpad/build/specs/<area>/shots/`, and runs
`node /home/user/test/novacare-build/scripts/lint.js <your files>` until there are no errors in its files.
