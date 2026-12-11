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
  `_nc_bundle` = tier title (e.g. "Buy 2"). The visor tiers add "1 Visor" × tier quantity the same way.
- Free gifts are added only when the block setting "Add free gifts to the cart" is on (OFF in every shipped
  template) and the gift product exists on the store. Then the main line also gets `_nc_bundle_id` (a short id per
  bundle; a second add of the same tier reuses the id of that tier's line already in the cart, so the lines merge),
  and each gift is a separate line with `_nc_gift` = "1", `_nc_bundle` = tier title and the same `_nc_bundle_id`.
  Gifts from the unlocked reward cards (e.g. the warranty) also get `_nc_reward` = "1" and are added at most once per
  cart. Add-ons are lines with `_nc_addon` = "1" (never touched by the gift rules).
- Properties starting with `_` are hidden by Shopify at checkout; the cart drawer and the cart page never print them.
- Gift lines in the cart (drawer and cart page, snippets/cart-line-item.liquid):
  - final line price 0 → small "FREE GIFT" tag (the discount title is not repeated) and the price prints "FREE";
  - final line price > 0 (no discount, or only some units free) → a neutral "Gift" label, the line's discount
    titles if any, and the real price; never the word "free" for money that is charged;
  - no quantity stepper: the quantity is plain text (plus a hidden `updates[]` input so the no-JS cart form keeps
    its line order); the remove button stays.
- Removing a bundle line (remove button, "−" at 1, or typing 0) also removes, in the same /cart/update.js request,
  the gift lines with the same `_nc_bundle_id` (lines without an id: same `_nc_bundle` and no id). Reward gifts are
  removed with it only when no other bundle line stays in the cart.
- Changing a bundle line's quantity never adds gifts. The safety net (`NC.cart.trimGifts`, run after every cart
  change/update and after the offer's add) removes the gift units that are no longer free: per variant it counts
  the free units on ALL lines of that variant (free units of a line = line discount ÷ unit price, rounded down; a
  $0 variant counts as free) and, when the gift units of that variant exceed them, lowers the gift lines (gifts of
  a bundle that is gone first, then the most charged lines). So an add-on line that took the native discount's free
  unit does not cost the customer a gift. The offer logs `[bundle offer] Removed gift lines that were still charged
  (create the automatic "Buy X get Y" discounts first):` with the titles; the cart shows a polite notice
  (`general.cart.gifts_removed`).
- After adding: if the block's "skip cart" setting is on → `window.location = routes.root_url + 'checkout'`;
  otherwise dispatch `nc:cart:updated` (detail = cart JSON from /cart.js) and `nc:cart:open`.
- The gifts become free through native automatic Buy X Get Y discounts created in the admin tomorrow; the theme
  never fakes prices in the cart. Native discounts cannot read line properties: a free unit can land on an add-on
  line of the same product, which is why the safety net counts per variant over all lines.
- Cart line controls (drawer and cart page): "−", the quantity box, "+" and remove carry
  `data-nc-focus-id` = `<line key>-dec|-qty|-inc|-remove`. After every re-render global.js puts focus back on the
  element with the same `data-nc-focus-id` (else the same id). Enter in a quantity box (`[data-nc-qty-input]`)
  updates that line (one global keydown handler) and never submits the cart form, whose default button is
  "Check out". Errors go to `[data-nc-cart-error]` (role="alert"), the gift safety-net message to
  `[data-nc-cart-notice]` (role="status"). In the theme editor the drawer opens on section select / re-render
  without taking focus.
- Harness: `serve.js`/`render.js --discounts props|none|bxgy|bxgy-reverse` simulates the discounts
  (harness/lib/cart.js); carts `giftCharged` (a charged gift line) and `pouchMix` (an add-on pouch and gift pouches).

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
