# NovaCare theme - CORE reference (read with CONVENTIONS.md and CONTRACTS.md)

Theme root: `/home/user/test/novacare-theme` (theme_info: NovaCare / NovaCare / 1.0.0). All code is original; live
values were measured on the public storefront (measurements: `/tmp/claude-0/s/025389632190/scratchpad/build/specs/global/`,
tokens in `tokens.json` there).

State at hand-off: every template renders in the harness (`node harness/render.js --all` -> 29/29 ok, no Liquid errors,
no missing translations); `node scripts/lint.js` -> 0 errors, 8 warnings (see section 11).

Quick commands (run from `/home/user/test/novacare-build`):
```
node harness/render.js --template product --handle novacare-anti-choking-device   # one page -> harness/out/*.html
node harness/render.js --template cart --cart device2gifts                         # cart states: empty | device1 | device2gifts
node harness/render-section.js --section header --from header-group:header        # one section
node harness/shoot.js --url /cart --cart device2gifts --mobile --out x.png          # screenshot (390px with --mobile)
node scripts/lint.js sections/my-section.liquid                                   # theme check + conventions
python3 -I scripts/merge-json.py ../novacare-theme/locales/en.default.json my-fragment.json   # add locale keys (locked merge)
```

---------------------------------------------------------------------------------------------------------------------

## 1. Files (who owns them now, per CONTRACTS section 1)

Status: **final** = core API, change only through the core owner; **starter** = working, live-measured implementation
the owner may refine or replace; **placeholder** = minimal stand-in until its owner delivers.

| File(s) | What | Owner | Status |
|---|---|---|---|
| layout/theme.liquid, layout/password.liquid | page skeleton, NC_CONFIG, header/footer groups, static cart drawer | core | final |
| config/settings_schema.json | global settings (section 9) | core | final |
| config/settings_data.json | defaults + live logo/favicon/fonts/cart-drawer content (edit only via merge-json.py) | shared | final |
| snippets/theme-styles.liquid | @font-face + all `--nc-*` tokens from settings | core | final |
| assets/base.css | reset, type, layout, buttons, forms, media, price, a11y, shared UI, animations | core | final |
| assets/global.js | `window.NC`, cart API, events, declarative hooks | core | final |
| snippets image, video, price, stars, meta-tags, pagination, icon-* (25) | shared snippets (section 6) | core | final |
| snippets cart-line-item, cart-free-shipping, form-errors, customer-address, customer-address-fields + assets/component-cart-item.css | shared helpers made by core (section 6); cart-line-item + its css are used by both the drawer and the cart page | core | final |
| snippets/product-card.liquid + assets/component-product-card.css | collection card (live-measured) | pages | starter |
| snippets/review-badge.liquid | stub, renders nothing | reviews | placeholder |
| sections announcement-bar, header, footer, section-divider, scroll-to-top, cart-drawer (+ their section-*.css, announcement-bar.js, header.js, cart-drawer.js) | global chrome, pre-filled with live content | global | starter |
| sections/header-group.json, sections/footer-group.json | section groups (section 7) | global | starter |
| sections main-page, main-contact, main-404, newsletter, main-track-order, main-collection-banner, main-collection-product-grid, main-list-collections, main-search, main-blog, main-article, main-cart-items, main-cart-footer, main-password, customer sections (main-login, main-register, main-account, main-addresses, main-order, main-activate-account, main-reset-password) + their css | page sections | pages | starter |
| templates/gift_card.liquid + assets/template-gift-card.css | self-contained gift card page (`{% layout none %}`); must stay a .liquid template (Shopify has no JSON gift_card template) | pages | starter |
| sections/main-product.liquid + section-main-product.css + product-basic.js | BASIC product page (gallery thumbs, variant select, qty, ATC, description, JSON-LD) | product | placeholder |
| templates/index.json | only a newsletter section | content | placeholder |
| templates/product*.json (product + accessory, fire-guard, family-hero-kit, pouch, fire-blanket, first-aid-kit, xl-mask, visor) | each = main-product only | templates | placeholder |
| all other templates (404, article, blog, cart, collection, list-collections, page, page.contact, page.track-order, password, search, customers/*) | wired to the sections above | pages | starter |
| locales/en.default.json | all storefront strings (section 10; edit only via merge-json.py) | shared | final |

---------------------------------------------------------------------------------------------------------------------

## 2. Page skeleton (layout/theme.liquid)

```
<html class="no-js|js">  <head> preconnect + font preloads, meta-tags, NC_CONFIG, global.js (defer),
                                content_for_header, theme-styles (tokens), base.css </head>
<body class="nc-body nc-template-<name> [nc-template-<name>--<suffix>] [nc-buttons--arrow [nc-buttons--arrow-touch]] [nc-reveal-on] [nc-hover-on] [nc-protect]">
  a.nc-skip-link -> #MainContent
  {% sections 'header-group' %}        announcement-bar, header
  <main id="MainContent" class="nc-main" tabindex="-1"> {{ content_for_layout }} </main>
  {% sections 'footer-group' %}        section-divider, footer, scroll-to-top
  {% section 'cart-drawer' %}          only when settings.cart_type == 'drawer'; prints nothing on the cart page
  <ul hidden><li id="nc-a11y-new-window">  (aria-describedby target for target=_blank links)
```
- `html { font-size: 62.5% }` -> **1rem = 10px** (like the live site). Body text 15px mobile / 16px >= 750px, line-height 1.8,
  letter-spacing .06em, Poppins 400; headings Poppins 700 (settings_data).
- Breakpoints: mobile < 750, tablet 750-989, desktop >= 990 (min-width queries at 750px and 990px).
- Body classes from settings: `nc-reveal-on` (Animations > reveal on scroll), `nc-hover-on` (hover effects),
  `nc-buttons--arrow` (button hover arrow), `nc-buttons--arrow-touch` (setting `button_arrow_touch`, only with the
  hover arrow on: on touch screens the arrow shows at rest, as on the live phones; `.nc-button--no-touch-arrow` opts a
  button out), `nc-protect` (setting `content_protection`, never in the theme editor: base.css turns off text
  selection and the iOS long-press menu outside form fields, and layout/theme.liquid loads the deferred
  `assets/content-protection.js`, which blocks the context menu, selection start and image dragging. A deterrent only.)
- `<head>` also renders `snippets/structured-data.liquid` (JSON-LD: Organization everywhere, WebSite + SearchAction on
  the home page, BreadcrumbList on product / collection / blog / article / page). Product JSON-LD comes from
  `snippets/product-structured-data.liquid` and the reviews section, which share the `@id` `<shop url><product url>#product`.
- layout/password.liquid: same head, no header/footer groups, `content_for_layout` only (templates/password.json uses it).
- Section stylesheets are loaded by each section itself: `{{ 'section-x.css' | asset_url | stylesheet_tag }}` at the top;
  scripts with `<script src="{{ 'x.js' | asset_url }}" defer="defer"></script>`.

---------------------------------------------------------------------------------------------------------------------

## 3. CSS custom properties (tokens)

Defined in `snippets/theme-styles.liquid` (:root, from theme settings; defaults = live values). Use these, never hard-code
the colours.

| Variable | Default (live) | Notes |
|---|---|---|
| `--nc-font-body-family` / `-style` / `-weight` / `-weight-bold` | Poppins, sans-serif / normal / 400 / 700 | |
| `--nc-font-heading-family` / `-style` / `-weight` | Poppins / normal / 700 | |
| `--nc-font-body-size` | 15px, 16px >= 750 | |
| `--nc-body-line-height`, `--nc-body-letter-spacing` | 1.8, 0.06em | |
| `--nc-heading-scale`, `--nc-heading-line-height`, `--nc-heading-letter-spacing` | 1.3, calc(1 + .3/scale), calc(scale * .6px) | |
| `--nc-h0-size` ... `--nc-h6-size` (base.css) | h0 42.25/55.25px, h1 29.25/39px, h2 26/31.2px, h3 22.1/23.4px, h4 19.5px, h5 13/16.9px, h6 13px (mobile/>=750) | |
| `--nc-color-text`, `--nc-color-text-rgb` | #121212 | `rgba(var(--nc-color-text-rgb), .5)` for tints |
| `--nc-color-body-text` | text at 90% | body copy |
| `--nc-color-text-muted` | text at 70% | captions, meta |
| `--nc-color-heading` | #121212 | |
| `--nc-color-background`, `--nc-color-background-rgb` | #FFFFFF | |
| `--nc-color-background-2` | #F3F3F3 | light grey sections (`.nc-section--bg-2`) |
| `--nc-color-accent`, `--nc-color-accent-rgb` | #1F4F7A | brand blue (announcement, footer, CTA pill, badges) |
| `--nc-color-link` | #1F4F7A | |
| `--nc-color-price` | #1F4F7A | current price |
| `--nc-color-sale`, `--nc-color-sale-text` | #1F4F7A, #FFFFFF | "SAVE x%" badge |
| `--nc-color-star`, `--nc-color-star-empty` | #EBBF20, text at 15% | |
| `--nc-color-error`, `--nc-color-success` | #D72C2C, #1E7B4F | form messages |
| `--nc-color-button`, `--nc-color-button-text` | #1F4F7A, #FFFFFF | primary button |
| `--nc-color-button-secondary` | #1F4F7A | outline button (`.nc-button--secondary`); `.nc-button--dark` = text colour bg |
| `--nc-color-border` | text at 8% | hairlines |
| `--nc-color-overlay` | black at 50% | drawers/modals |
| `--nc-page-width`, `--nc-page-width-narrow` | 1400px, 726px | |
| `--nc-page-padding` | 15px, 50px >= 750 | container side padding |
| `--nc-grid-gap` | 20px, 40px >= 990 | |
| `--nc-radius-media`, `--nc-radius-card` | 12px; card 6px mobile / 12px >= 990 | |
| `--nc-radius-button`, `--nc-button-height`, `--nc-button-padding`, `--nc-button-font-size`, `--nc-button-text-transform` | 8px, 49px, 30px, 16px, none | |
| `--nc-radius-input`, `--nc-input-height`, `--nc-input-border` | 6px, 45px, text at 60% | |
| `--nc-card-shadow` | 2px 6px 15px text at 10% | product cards |
| `--nc-logo-width` | 130px mobile, 200px >= 750 (settings) | |
| `--nc-header-height` | 65px, 162px >= 990 | approximate sticky offset |
| `--nc-duration-short`, `--nc-duration-default`, `--nc-duration-reveal` | .1s, .3s, .65s | |

(Exact colour defaults are in config/settings_schema.json; check `settings_data.json` "current" for what the store uses.)

Per-instance variables read by base.css:
- `--nc-section-pt` / `--nc-section-pb` (px, desktop values) on an element with `.nc-section`; mobile = 75 % automatically.
  Pattern: `{% style %}#shopify-section-{{ section.id }} .nc-x { --nc-section-pt: {{ section.settings.padding_top }}px; ... }{% endstyle %}`
- `--nc-cols`, `--nc-cols-tablet`, `--nc-cols-mobile` on `.nc-grid` (and `.nc-product-grid`), `--nc-grid-gap-x/-y` optional.
- `--nc-ratio` on `.nc-media` (aspect-ratio, e.g. 1, 0.8, 1.5, 16 / 9).
- `--nc-reveal-index` on `.nc-reveal` items (stagger .15s per index).
- `--nc-btn-bg` / `--nc-btn-color` on a `.nc-button` to recolour one button.

## 4. Utility classes (assets/base.css)

- Containers: `.nc-page-width` (max 1400 + side padding), `--narrow` (726), `--full`, `--flush`, `--flush-mobile`.
- Sections: `.nc-section` (+ the padding vars above), `.nc-section--bg-2` (#F3F3F3), `.nc-section--accent` (blue bg, white
  text and headings), `.nc-pt-section` / `.nc-pb-section` (36px / 50px).
- Grid / flex: `.nc-grid` + `.nc-grid--1..6` (tablet falls back to 2-3 cols) + `.nc-grid--mobile-1..3`, `.nc-grid--gap-0/10/20`;
  `.nc-split` (+ `--reverse`) two columns >= 990 (gap 60px); `.nc-flex`, `--wrap`, `--column`, `--center`, `--between`,
  `--middle`; `.nc-gap-5/10/20/30` (rem: 5 = 0.5rem = 5px).
- Spacing: `.nc-m-0`, `.nc-mt-0/10/20/30/40`, `.nc-mb-0/10/20/30/40` (values in px).
- Visibility: `.nc-hidden-mobile` (< 750), `.nc-hidden-tablet-up` (>= 750), `.nc-hidden-below-desktop` (< 990),
  `.nc-hidden-desktop` (>= 990), `.nc-visually-hidden` (+ `--focusable`), `.nc-skip-link`.
- Typography: `h1-h6` / `.nc-heading-h0` ... `.nc-heading-h6` (renamed from `.nc-h0`...`.nc-h6`: merchant contact-us CSS owns `.nc-h2`), `.nc-rte` (rich text: page/article/description/richtext settings; lists,
  tables, images, links; headings keep the browser margins as live (h1 .67em ... h4 1.33em, h5 1.67em, h6 2.33em),
  only a non-heading first / last child loses its outer margin; links stay underlined, a deliberate accessibility
  deviation from live), `.nc-caption`, `.nc-caption-upper`, `.nc-text-small`, `.nc-text-large`, `.nc-text-muted`,
  `.nc-text-accent`, `.nc-text-error`, `.nc-text-success`, `.nc-text-bold`, `.nc-text-uppercase`, `.nc-text-heading`,
  `.nc-text-body`, `.nc-text-center|left|right` (+ `-mobile` variants), `.nc-link`, `.nc-link--plain`, `.nc-list-unstyled`.
- Buttons: `.nc-button` (49px, radius 8, blue; live hover: grows 30px + white arrow slides in when body has
  `nc-buttons--arrow`), modifiers `--secondary` (outline), `--dark`, `--light`, `--full`, `--large`, `--small`, `--pill`,
  `--icon`, `--link`, `--no-arrow`, `--no-touch-arrow` (keeps the hover arrow, none at rest on touch screens: full-row buttons such as the newsletter); `.nc-button.is-loading` (spinner; set by global.js during cart requests);
  `.nc-icon-button` (+ `--filled`: grey 30px square close button like the live drawer).
- Forms: `.nc-input`, `.nc-select`, `.nc-textarea`, `.nc-label`, `.nc-checkbox`, `.nc-field-row` (+ `--split`; renamed from `.nc-form-row`, a merchant class),
  `.nc-form-message` (+ `--error`, `--success`); floating label field:
  `<div class="nc-field"><input class="nc-field__input" id="x" placeholder="Email"><label class="nc-field__label" for="x">Email</label></div>`
  (placeholder required, label floats), `.nc-field--with-button` + `.nc-field__button` (inline arrow submit);
  quantity: `<div class="nc-quantity"><button class="nc-quantity__button">-</button><input class="nc-quantity__input"><button class="nc-quantity__button">+</button></div>` (96 x 32px min).
- Images: every `img` is `vertical-align: bottom`, as live (no baseline gap under inline images).
- Media: `.nc-media` ratio box (+ `--square`, `--portrait` 0.8, `--landscape` 1.5, `--wide` 16/9, `--contain`, `--flat`,
  `--transparent`; children img/video/svg/iframe fill it; ALWAYS give a ratio, otherwise it has no height),
  `.nc-radius`, `.nc-radius-card`, `.nc-video`, `.nc-placeholder`, `.nc-icon`, `.nc-hover-zoom` (image zoom on hover).
- Price / badges / stars: `.nc-price` (+ `--card`, `--small`, `--large`, `--on-sale`, `--sold-out`), `__current`,
  `__compare`, `__badge`, `__sold-out`; `.nc-pill` (+ `--outline`; renamed from `.nc-badge`, a merchant class); `.nc-stars`, `__icons`, `__star`, `__empty`.
- Shared UI: `.nc-overlay` (fixed, z-index 90; visible with `.is-visible` or inside an `.is-open` parent), `.nc-scroll-lock` (on body while a drawer is
  open), `.nc-accordion` (`<details class="nc-accordion"><summary class="nc-accordion__summary">..</summary><div class="nc-accordion__content">..</div></details>`),
  `.nc-pagination` (snippet), `.nc-spinner`, `.is-loading`, `.nc-empty-state`, `.nc-table-scroll`, `.nc-social`,
  `.nc-payment-icons` / `.nc-payment-icon` (38 x 24).
- Focus: `:focus-visible` outline everywhere; `.nc-focus-inset` (inset ring for menu links), `.nc-focus-none`.
- Animations: `.nc-reveal` (+ `--up`) -> `.is-revealed` (opacity 0 + blur 1px -> visible, .65s, delay .15s + index * .15s);
  disabled with `prefers-reduced-motion`, in the theme editor and when the setting is off.
- Product grid (component-product-card.css): `.nc-product-grid` (2 / 3 / 4 columns via `--nc-cols-mobile` /
  `--nc-cols-tablet` / `--nc-cols`), card `.nc-card` (`__media`, `__badge`, `__content`, `__info`, `__title`, `__link`
  (stretched), `__actions`).
- Cart lines (component-cart-item.css): `.nc-cart-item` (+ `--drawer`, `--page`, `--gift`) and `.nc-free-shipping`.

---------------------------------------------------------------------------------------------------------------------

## 5. JavaScript: `window.NC` (assets/global.js, deferred on every page)

```js
NC.routes                      // { root, cart, cart_add, cart_change, cart_update, search, predictive_search } from routes.*
NC.strings                     // { cartError, cartQuantityError, loading } (translated, from NC_CONFIG)
NC.money(cents[, format])      // "$59.99" with shop.money_format (amount, amount_no_decimals, *_with_comma_separator, ...)
NC.debounce(fn, ms)            // default 250 ms
NC.dispatch(name, detail)      // CustomEvent on document
NC.cart.get()                  // Promise<cart json> (/cart.js)
NC.cart.add(items[, opts])     // items: {id, quantity, properties, selling_plan} or an array of them (one request).
                               // Resolves with the FULL cart (/cart.js) + .added (line items) + .sections (rendered HTML).
                               // Dispatches nc:cart:updated (unless opts.silent). Does NOT open the drawer: call NC.cart.open().
NC.cart.change(key, qty[, opts])   // line key (or variant id); qty 0 removes. opts.properties optional.
NC.cart.update(updates[, opts])    // updates {key|variantId: qty} or null; opts.note, opts.attributes
NC.cart.open()                 // dispatches nc:cart:open (drawer opens; without a drawer -> goes to /cart)
// opts for add/change/update: { sections: ['id', ...] (default: every [data-nc-refresh-section] on the page, max 5),
//                               silent: true (no nc:cart:updated) }
NC.refreshSections(ids | sectionsJson)   // re-render [data-nc-refresh-section="id"] via ?sections= (or from a response)
NC.updateCartCount(cartJson)   // updates every [data-nc-cart-count]
NC.trapFocus(container[, el]), NC.releaseFocus()
NC.init(root)                  // re-run reveal + lazy-video observers inside root (also runs on shopify:section:load)
```
Errors: rejected promises carry `.message` (Shopify description, e.g. sold-out quantity) and `.status`; `nc:cart:error`
is dispatched too.

Events (on `document`):
| Event | detail | Fired by / listened by |
|---|---|---|
| `nc:cart:updated` | cart JSON (/cart.js shape; may carry `.sections`, `.added`) | NC.cart.* fire it; global.js updates counts + refreshes sections; anything may listen |
| `nc:cart:open` | - | dispatch to open the drawer (cart-drawer.js listens; fallback: navigate to /cart) |
| `nc:cart:error` | `{ message, status }` | NC.cart.* on failure |
| `nc:sections:refreshed` | `{ ids }` | after [data-nc-refresh-section] HTML was replaced (re-bind your listeners here or use delegation) |

Bundle flow (CONTRACTS section 2): `NC.cart.add([main, ...gifts]).then(() => NC.cart.open())`; skip-cart ->
`window.location = NC.routes.root + 'checkout'`.

Declarative hooks (no JS needed in sections; all delegated, so they survive re-renders):
- `<form data-nc-ajax-cart>` (a `{% form 'product' %}` with `name="id"`, `quantity`, `properties[...]`): AJAX add,
  submit button gets `.is-loading`, errors go to `[data-nc-form-error]` inside the form, then the cart opens
  (`data-nc-ajax-cart="stay"` = do not open).
- `[data-nc-cart-open]` on a link/button: opens the drawer (normal navigation when there is no drawer).
- `[data-nc-cart-count]`: text = item count (99+), hidden at 0.
- `[data-nc-refresh-section="{{ section.id }}"]` on a section's inner wrapper: its innerHTML is replaced after every cart change
  (used by cart-drawer, main-cart-items, main-cart-footer, header cart icon is updated through the count hook).
- Cart lines: wrapper `[data-nc-line-key="{{ item.key }}"]` containing `[data-nc-qty-step="-1|1"]`, `[data-nc-qty-input]`,
  `[data-nc-line-remove]`; errors in the nearest `[data-nc-cart-error]`.
- `textarea[data-nc-cart-note]`: saves the cart note (debounced, no re-render).
- `[data-nc-autosubmit]` on select/checkbox/radio (number inputs: on blur): submits its form (filters, sort, country).
- `details[data-nc-close-outside]`: closes on outside click / Escape.
- `.nc-reveal`: reveal on scroll; `video[data-nc-autoplay]` (+ `source[data-src]`): plays only while in view.
- `[data-nc-scroll-top]`: gets `.is-visible` after scrolling max(600px, 75 % of the viewport height), scrolls to top on click.

Custom elements already defined: `<nc-cart-drawer>` (cart-drawer.js), `<nc-menu-drawer>`, `<nc-sticky-header>`
(header.js), `<nc-announcement>` (announcement-bar.js). Names reserved by CONVENTIONS for other agents: `<nc-slider>`,
`<nc-product-form>`, `<nc-bundle-offer>`, `<nc-reviews>`, `<nc-ticker>`, `<nc-popup>`.

---------------------------------------------------------------------------------------------------------------------

## 6. Snippets (full parameter docs in each file's header comment)

Render arguments cannot take filters: `assign` first, then pass the variable.

| Snippet | Parameters (default) |
|---|---|
| `image` | image*, widths ('375, 550, 750, 1100, 1500, 1780, 2000, 2500'), sizes ('100vw'), loading ('lazy' / 'eager' -> fetchpriority high), fetchpriority, class ('nc-image'), alt (image.alt; '' = decorative), width + height + crop (fixed crop), placeholder (placeholder_svg_tag name when blank), attributes (raw extra attrs). When the original is narrower than the largest width, the widths above it are dropped and the original width is the last candidate (as Dawn). `image_url` and `image_tag` stay in one output (Theme Check RemoteAsset); `attributes` are spliced into that `<img`. |
| `video` | video_url* (mp4) or video (Shopify video object), video_hls_url, poster (image or URL), poster_width (1500), autoplay (false; implies muted + playsinline, starts in view), loop, muted, controls (true unless autoplay), preload ('metadata'; product gallery videos with a poster use 'none': play() loads them), class ('nc-video'), label, width, height |
| `price` | product or variant, use_variant (false; false + varying prices -> "From x"), price / compare_at_price (cents overrides), quantity (1), show_badge (false; text from setting card_sale_badge_text "SAVE [percent]%", [amount] also works), badge_text, show_sold_out, size ('small' / 'medium' / 'large' / 'card'), class, id. Uses money_with_currency when setting currency_code_enabled is on. Never prints NaN. |
| `product-card` | product*, image_ratio (setting card_image_ratio: square / portrait / adapt), show_rating, show_quick_add, show_badge, show_secondary_image (theme settings), sizes, loading, heading_tag ('h3'), reveal_index, class. Needs `component-product-card.css` in the section. Quick add = `form[data-nc-ajax-cart]` when the product has one variant, otherwise a "Choose options" link. |
| `pagination` | paginate*, anchor, class |
| `meta-tags` | none (title, description, canonical, OG/Twitter). og:image chain: `page_image`, then the product / article / collection image, then setting `share_image`; linked at width 1200 with its real width/height. |
| `structured-data` | none (site JSON-LD, see section 2) |
| `theme-styles` | none (fonts + tokens; rendered in layouts and gift_card) |
| `icon-<name>` | size (24), class. Names: account, arrow-left, arrow-right, check, chevron-down/left/right/up, close, error, facebook, instagram, minus, pinterest, plus, search, tag, tiktok, trash, twitter, youtube (cart, menu, play, star and the `stars` snippet were unused and removed in R6b; product pages use `product-icon`, review stars come from `review-badge`). All `currentColor`, `aria-hidden`. |
| `cart-line-item` | item*, index, context ('drawer' / 'page'), image_width (75). The first line image on the cart page is eager (LCP). Hides `_` properties, FREE GIFT tag for `_nc_gift` (a discount with the same name is not repeated), "FREE" when the final price is 0, "(You save x)", vendor when setting cart_show_vendor. |
| `cart-free-shipping` | none (settings cart_free_shipping_threshold / _text with [amount] / _success; renders nothing at 0 or empty cart) |
| `form-errors` | form*, id (replacement for default_errors) |
| `customer-address` | address* (replacement for format_address) |
| `customer-address-fields` | form*, prefix (country select from localization.available_countries, province as text) |
| `review-badge` | product, style ('card' / 'main') - reviews agent; stub prints nothing |

---------------------------------------------------------------------------------------------------------------------

## 7. Section groups and static sections

`sections/header-group.json` (type header): order `announcement-bar`, `header`.
- announcement-bar blocks `announcement` {text (`inline_richtext`, printed unescaped: bold / italic / links), link,
  paths (comma list; a message shows on every page whose lowercased `request.path` contains one entry, so a product
  entry also matches `/collections/x/products/...`; `/` alone = home page only; a trailing `*` is ignored), countries
  (comma ISO list vs `localization.country.iso_code`)}; several matching blocks rotate (autoplay_speed 5 s). Pre-filled:
  device text (paths = the device product URLs; US, IE, CA, NZ, AU), UK text (GB), fire-guard text (fire-guard URLs).
  Colours #1F4F7A / #FFF, 21px bold.
- header: menu `main-menu`, last menu item as pill CTA ("Share your life saved story": blue desktop, red #DC3545 glowing
  pill in the mobile drawer), centered logo (settings.logo), search modal, account (>= 750), cart icon with
  `[data-nc-cart-count]` bubble, mobile menu drawer with country selector, sticky (setting). `desktop_menu_from`
  (990-1600 px, default 1280): the full desktop menu shows from this width, narrower screens use the menu button.
`sections/footer-group.json` (type footer): order `section-divider` (shape `waves_animated`: four drifting wave layers
fitted to the live `waves-animated-1` footer, still under reduced motion; #FFF -> #1F4F7A, 60/30px), `footer` (blocks:
image "logo" -> shopify://shop_images/novacore_3.jpg, link_list "Customer Care" menu `footer`, link_list "Terms" menu
`terms`; payment icons; copyright "© 2026, NovaCare, Top C Group LLC® All rights reserved." with [year] support),
`scroll-to-top`.
Static: `{% section 'cart-drawer' %}` in layout/theme.liquid; its settings live in settings_data
`current.sections.cart-drawer` (social proof avatars x5 + "65+ orders / in the last 24h", free-shipping bar uses theme settings).

Adding a section to a group: new keys go into the group JSON (`sections` + `order`); group JSONs are owned by the
global agent.

## 8. Templates

| Template | Sections (order) |
|---|---|
| index.json | newsletter (placeholder; content agent replaces) |
| product.json and product.{accessory, fire-guard, family-hero-kit, pouch, fire-blanket, first-aid-kit, xl-mask, visor}.json | main (main-product) |
| collection.json | banner (main-collection-banner), product-grid (main-collection-product-grid: filters, sort, 24 per page) |
| list-collections.json, search.json, blog.json, article.json, page.json | one main-* section each |
| page.contact.json | main-contact; page.track-order.json: main-track-order (17track URL with [number]; contact-form fallback) |
| cart.json | cart-items (main-cart-items), cart-footer (main-cart-footer) |
| 404.json | main (main-404), newsletter |
| password.json | `"layout": "password"`, main-password |
| customers/{login, register, account, addresses, order, activate_account, reset_password}.json | matching main-* section |
| gift_card.liquid | Liquid template, `{% layout none %}`, own HTML + base.css + template-gift-card.css |

## 9. Theme settings (`settings.<id>`)

- Logo and favicon: logo, logo_width (200), logo_width_mobile (130), favicon, share_image.
- Colors: color_text, text_opacity, color_heading, color_background, color_background_2, color_accent, color_link,
  color_price, color_sale, color_sale_text, color_star, color_error, color_success, color_button, color_button_text,
  color_button_secondary, color_border, border_opacity, color_overlay, overlay_opacity.
- Typography: type_heading_font (poppins_n7), heading_scale (130), type_body_font (poppins_n4), body_font_size (16),
  body_font_size_mobile (15), body_letter_spacing (60 = .06em).
- Layout: page_width, page_width_narrow, page_padding_desktop, page_padding_mobile, grid_gap_desktop, grid_gap_mobile,
  media_radius.
- Buttons: button_radius, button_height, button_padding, button_font_size, button_uppercase, button_hover_arrow,
  button_arrow_touch (arrow shown at rest on touch screens; needs button_hover_arrow).
- Inputs: input_radius, input_border_opacity.
- Product cards: card_image_ratio, card_show_secondary_image, card_show_rating, card_show_quick_add,
  card_show_sale_badge, card_sale_badge_text ("SAVE [percent]%"), card_radius, card_radius_mobile, card_shadow_opacity.
- Cart: cart_type (drawer / page), cart_empty_link (device product), cart_empty_button_label,
  cart_free_shipping_threshold (0 = off), cart_free_shipping_text, cart_free_shipping_success, cart_show_vendor,
  cart_show_payment_icons.
- Search: predictive_search_enabled, predictive_search_show_price (not wired yet, see section 11).
- Social: social_facebook_link, social_instagram_link, social_tiktok_link, social_youtube_link, social_twitter_link,
  social_pinterest_link.
- currency_code_enabled; animations_reveal_on_scroll, animations_hover.
- content_protection (default on; body.nc-protect + assets/content-protection.js, off in the theme editor).
Section-level settings use the usual ids: padding_top / padding_bottom (px, desktop), color_background, color_text ...

## 10. Locale keys (locales/en.default.json)

Prefixes per CONTRACTS: global -> `general.*`, `header.*`, `footer.*`, `cart_drawer.*`; content -> `sections.*`;
product -> `products.*`, `offer.*`; reviews -> `reviews.*`; pages -> `cart.*`, `collections.*`, `search.*`, `blogs.*`,
`customer.*`, `templates.*`, `newsletter.*`, `track_order.*`. Core also created `gift_card.*` (pages may extend),
`products.card.*` (product-card) and `products.basic.*` (placeholder main-product; the product agent may delete it).
Rules: add keys with merge-json.py only; nest by section (`sections.image_with_text.heading`); pluralised strings use
`{ "one": ..., "other": ... }` with `count:`; strings with HTML end in `_html`; aria labels live next to their component.

Shared keys everybody can reuse:
- `general.accessibility.{skip_to_content, loading, new_window, scroll_to_top}`
- `general.price.{regular_price, sale_price, from, sold_out}`; `general.stars.{rating, count_label, count_reviews}`
- `general.pagination.{label, previous, next, page}`; `general.search.{title, label, open, submit, close}`
- `general.cart.{error, quantity_error, free ("FREE"), free_gift, you_save, remove, decrease, increase, quantity, free_shipping_progress}`
- `products.card.{add_to_cart, add_to_cart_label, choose_options, choose_options_label}`

---------------------------------------------------------------------------------------------------------------------

## 11. Placeholders, gaps and notes for owners

- **index.json** = newsletter only (content agent).
- **main-product** = basic placeholder (no bundle offer, sticky ATC, tabs, video gallery); the product agent replaces
  sections/main-product.liquid, section-main-product.css and product-basic.js (delete product-basic.js and
  `products.basic.*` when no longer used). It already uses `form[data-nc-ajax-cart]`, `render 'price'`,
  `render 'review-badge', style: 'main'` and prints Product JSON-LD via `structured_data`.
- **review-badge** stub prints nothing (reviews agent).
- Product templates `product.*.json` all hold only main-product (templates agent).
- Header search is a plain search form; `predictive_search_enabled` / `_show_price` exist but are not wired (live has
  predictive results: global agent, `NC.routes.predictive_search` is ready).
- Menus expected on the store: `main-menu`, `footer` (Customer Care), `terms` (Terms). A link_list block whose menu has no
  links is hidden outside the editor, so a missing `terms` menu does not break the footer.
- Product-card hover: image scale 1.03 + title underline (live). Badge text from setting "SAVE [percent]%".
- Cart: drawer and cart page share `cart-line-item`; prices print "FREE" at 0 as CONTRACTS asks (the live shop
  prints $0.00). Subtotal uses `money` (or `money_with_currency` when currency_code_enabled).
- Gift card stays a Liquid template (layout none); main-password captures the storefront_password form so
  `<details open>` works after a wrong password.
- Lint warnings left on purpose (8): AssetPreload on the two font preloads (theme.liquid, password.liquid - `preload_tag`
  is not in the allowed Liquid list), OrphanedSnippet for icon-play, icon-star, stars, video (for content/reviews/product
  agents), RemoteAsset on image.liquid (Shopify CDN image via image_url, benign). Harness warning: `payment_type_svg_tag`
  (permitted by the core task; footer, cart drawer, cart page payment icons).
- Liquid gotchas met while building: no filters inside `render` arguments or inside `t:` arguments (assign first); test
  optional params with `!= blank`; `form.errors` only exists inside the `{% form %}` tag.
