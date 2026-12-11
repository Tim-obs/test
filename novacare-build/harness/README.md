# NovaCare offline preview harness

Renders the theme in `/home/user/test/novacare-theme` with LiquidJS the way Shopify does (JSON templates, sections,
section groups, layout, schema defaults, settings objects), with mock store data taken from the live site, so pages and
single sections can be screenshotted and compared with the live crops without a Shopify login.

All commands below are run from `/home/user/test/novacare-build`. Node deps are installed in `harness/node_modules`
(liquidjs, pngjs, pixelmatch, image-size); Playwright is preinstalled globally. Nothing here talks to Shopify.

## The builder loop (CONVENTIONS "Validation", CONTRACTS section 4)

```bash
cd /home/user/test/novacare-build
# 1. lint your files (Theme Check + NovaCare convention checks), until 0 errors
node scripts/lint.js sections/image-banner.liquid assets/section-image-banner.css
# 2. render your section alone (preset data, or your own settings) inside layout/theme.liquid
node harness/render-section.js --section image-banner --settings my-settings.json --out harness/out/image-banner.html
# 3. screenshot just the section at 1440 and 390 px
node harness/shoot.js --url harness/out/image-banner.html --selector '#shopify-section-template--1__image_banner' --out harness/shots/image-banner-desktop.png
node harness/shoot.js --url harness/out/image-banner.html --selector '#shopify-section-template--1__image_banner' --mobile --out harness/shots/image-banner-mobile.png
# 4. compare with the live crop from the spec and read the composite PNG
node harness/compare.js /tmp/claude-0/s/025389632190/scratchpad/build/specs/home/shots/image_banner_iLGH9A_desktop.png harness/shots/image-banner-desktop.png --out harness/shots/cmp-image-banner-desktop.png
```

Then open (Read) `harness/shots/cmp-image-banner-desktop.png`: `[A live | B harness | diff in red]`, with the diff % and
height difference printed on top and in the terminal. Fix until it matches. Whole pages work the same way
(`render.js` / storefront paths in `shoot.js`, see below).

## render.js: render a template

```bash
node harness/render.js --template index
node harness/render.js --template product --handle novacare-anti-choking-device
node harness/render.js --template product --handle novacare-anti-choking-device --variant 68781809926380   # 3PCS selected
node harness/render.js --template product.accessory          # handle defaults to the first product with that suffix
node harness/render.js --template collection --handle all --page 2
node harness/render.js --template list-collections
node harness/render.js --template cart --cart device2gifts
node harness/render.js --template cart --cart device2gifts --missing-gifts   # Nova today: gift products absent
node harness/render.js --template page --handle about-us
node harness/render.js --template page.contact               # contact-us page context
node harness/render.js --template page.track-order           # page "track-order"
node harness/render.js --template blog --handle saved-lives
node harness/render.js --template article --article news/baby-gag-reflex-explained-why-babies-gag
node harness/render.js --template search --q choking
node harness/render.js --template 404
node harness/render.js --template password
node harness/render.js --template customers/login
node harness/render.js --template gift_card
node harness/render.js --all                                  # every file in templates/ (smoke test)
node harness/render.js --template product --eval "{{ product.price | money }} {{ 'products.add_to_cart' | t }}"
```

Options: `--handle`, `--article <blog>/<handle>`, `--variant <id>`, `--cart empty|device1|device2gifts|giftCharged|pouchMix`, `--discounts props|none|bxgy|bxgy-reverse`,
`--cart-json <file>` (lines `[{ "variant_id": 68781809860844, "quantity": 1, "properties": {} }]`), `--missing-gifts`,
`--q`, `--page`, `--path`, `--out <file>`, `--theme <dir>`, `--no-layout` (template content only, in a minimal shell
with base.css + global.js), `--no-groups` (skip header-group/footer-group), `--strict` (exit 2 on warnings), `--quiet`.
Output defaults to `harness/out/<template>[--<handle>][--cart-<state>].html`; the command prints the section ids it
rendered and every warning once (missing translations, unknown settings, missing assets, links to missing products...).

How it renders (as Shopify): `templates/<name>.json` -> each section in `order` with schema defaults merged into
`settings`, blocks as `{ id, type, settings, shopify_attributes: '' }` in `block_order`, wrapped in
`<div id="shopify-section-template--1__<key>" class="shopify-section [schema class]">` (or the schema `tag`);
`custom_css` scoped to the section; `{% sections 'header-group' %}` ids `shopify-section-sections--1__<key>`
(footer-group `--2__`); layout from the template's `"layout"` key (`false` = none) or `{% layout %}` in .liquid
templates, default `layout/theme.liquid`. `section` and `block` are not visible inside `{% render %}`ed snippets
(pass them explicitly, like on Shopify).

## render-section.js: one section in isolation

```bash
node harness/render-section.js --section <name> [--settings <json file>] [--template product --handle <h>] --out <file>
node harness/render-section.js --section announcement-bar                       # preset data
node harness/render-section.js --section main-product --template product --handle novacare-anti-choking-device
node harness/render-section.js --from product:main --template product            # data of section "main" in templates/product.json
node harness/render-section.js --section rich-text --settings '{"heading":"Hello"}' --preset   # preset + overrides
```

`--settings` accepts the section data exactly as a JSON template stores it, or a flat settings object:

```json
{
  "settings": { "image": "shopify://shop_images/01_Shopify_Hero.png", "heading": "Save a life", "padding_top": 40 },
  "blocks": { "b1": { "type": "button", "settings": { "label": "Shop now", "link": "shopify://products/novacare-anti-choking-device" } } },
  "block_order": ["b1"]
}
```

(`"blocks"` may also be an array `[{ "type": "button", "settings": {...} }]`). The section is rendered inside
`layout/theme.liquid` (header/footer groups included unless `--no-groups`; `--no-layout` for a bare shell) with the page
context of `--template` (product, collection, cart, article...). It prints the DOM id to screenshot:
`#shopify-section-template--1__<key>` (`--key` changes `<key>`, default = section name with `-` -> `_`).

## Setting values (what the harness understands)

| type | JSON value | in Liquid |
|---|---|---|
| image_picker | `"shopify://shop_images/<file name on the Nova CDN>"` (names: docs/image_map.json values) | image object (width/height/alt/src, works with image_url/image_tag) |
| video (Shopify-hosted) | not resolved: `nil` + warning (CONVENTIONS: use `video_url` text settings with an mp4 URL) | |
| url | `"shopify://products/<h>"`, `collections/<h>`, `pages/<h>`, `blogs/<h>`, `/relative`, `https://...` | path string (`nil` + warning when the target does not exist) |
| product / collection / blog / page (+ `_list`) | handle (article: `<blog>/<article>`) | mock object (`nil` + warning when missing) |
| link_list | `"main-menu"`, `"footer"`, `"customer-care"`, `"terms"` | linklist object |
| color | `"#e4572e"` | color object, prints the hex; `.red .green .blue .alpha .rgb .hue .saturation .lightness` |
| color_scheme(_group) | scheme id | scheme with `.settings` |
| font_picker | `"poppins_n4"` | font object; `font_face` / `font_url` / `font_modify` use Google Fonts (cached) |
| text, richtext, html, range, checkbox, select, number, video_url, liquid, inline_richtext | as-is | as-is (`liquid` settings are rendered) |

Unknown setting ids (not in the schema) produce a warning, as Shopify would reject them.

## Mock store (harness/mock, generated by `node harness/build-mock.js` from the crawl; do not edit by hand)

- Products (handle -> template_suffix): `novacare-anti-choking-device` (default; variants 1PCS $59.99 `68781809860844`,
  2PCS $119.98 `68781809893612`, 3PCS $169.97 `68781809926380`; options "Specifications" / "quantity"; 13 media),
  `christmas-gift-service-🎁` (default), `adult-mask-child-mask`, `universal-guide-tube`,
  `express-shipping-protection`, `free-2-years-warranty` (accessory), `novacare-fire-guard` (fire-guard),
  `novacare-family-hero-kit` (family-hero-kit), `novacare-emergency-access-pouch` (pouch),
  `novacare-emergency-fire-blanket` (fire-blanket), `novacare-first-aid-kit` (first-aid-kit),
  `xl-mask-extended-coverage` (xl-mask), `novacare-2-in-1-day-night-anti-glare-visor` (visor). Images are on the Nova CDN.
- `all_products['<handle>']` returns `nil` for unknown handles; with `--missing-gifts` only the main product exists.
- Collections `all` (13), `frontpage`; blogs `news` (30 articles), `saved-lives` (24); pages about-us, contact-us,
  data-sharing-opt-out, legal-disclaimer, register-warranty, regulatory-notice, share-your-life-saved-story,
  shipping-refund-policy, terms-conditions, track-order (suffix track-order); policies; menus main-menu, footer,
  customer-care, terms.
- Carts: `empty`, `device1` (1 x 1PCS), `device2gifts` (2 x 1PCS with `_nc_bundle: "Buy 2"` + 4 gift lines with
  `_nc_gift: "1"`; gift lines are $0 through a simulated automatic "FREE GIFT" discount allocation, like the admin
  discount will do; `--missing-gifts` drops them). Any cart line whose properties contain a truthy `*gift*` key is free.
- Gift-line carts (CONTRACTS section 2): `giftCharged` (Buy 1 device + its gifts with `_nc_bundle_id` "b1", plus a
  2-unit pouch gift line of a removed "Buy 2"; default discounts `bxgy` → the pouch gift line is charged) and
  `pouchMix` (Buy 2 + gifts + an add-on pouch and Express Shipping Protection with `_nc_addon`; default discounts
  `bxgy-reverse` → the add-on pouch takes a free unit and one gift pouch unit is charged).
- Discount simulation (lib/cart.js; `--discounts`, `&discounts=` or a cart state's `"discounts"`): `props` (default,
  the rule above), `none` (no discounts: gifts are charged), `bxgy` (tomorrow's native D1-D4 by product handle:
  per device 1 mask + 1 guide tube, per 2 devices 2 pouches, 1 warranty once per order; free units go to lines in
  cart order) and `bxgy-reverse` (same, last lines first = worst case).
- `payment_type_svg_tag` prints a stub icon; `{{ form | payment_terms }}` prints `<shopify-payment-terms>` with a
  fixed-height (24px) one-line placeholder; `country | image_url` returns Shopify's flag SVG
  (`https://cdn.shopify.com/static/images/flags/<iso>.svg`).
- shop (money format `${{amount}}`, USD, domain novahcare.us), request (`design_mode` false, locale en), routes,
  localization (US/USD), template, page_title, canonical_url, settings (config/settings_data.json `current` over
  settings_schema.json defaults), recommendations, predictive_search.

## serve.js: browse it, with a working cart

```bash
node harness/serve.js [--port 8787] [--theme <dir>] [--cart device1]
```

- `http://127.0.0.1:8787/__harness/` index; `/<file>.html` serves `harness/out/*.html`; `/assets/*` the theme assets.
- Any storefront URL is rendered live with the in-memory cart: `/`, `/products/<h>[?variant=]`, `/collections/<h>`,
  `/cart`, `/pages/<h>`, `/blogs/<b>[/<a>]`, `/search?q=`, `/account/login`, `/password`, unknown -> 404 template.
  Edits to theme files show on reload (no restart needed).
- Ajax Cart API: `GET /cart.js`, `POST /cart/add.js` (JSON, form or multipart; `items[]`; unknown variant -> 422
  `{"status":422,"message":"Cart Error","description":"Cannot find variant"}`), `/cart/change.js` (line or id/key),
  `/cart/update.js`, `/cart/clear.js`, `sections` + `sections_url` params (Section Rendering API in the response),
  `/products/<h>.js`, `/search/suggest.json`, `/recommendations/products.json`.
- Section Rendering API on any page: `?section_id=template--1__main` or `?sections=sections--1__header,template--1__main`
  (a section file name such as `?section_id=cart-drawer` renders that file with defaults; a bare template key 404s).
- `/__harness/cart?state=device2gifts` resets the cart (`&discounts=bxgy` picks the discount simulation; `serve.js --discounts <mode>` sets the default).

## shoot.js: screenshots (harness or live)

```bash
node harness/shoot.js --url harness/out/index.html --full --out harness/shots/index-desktop.png
node harness/shoot.js --url /products/novacare-anti-choking-device --mobile --full --cart device1   # in-process server
node harness/shoot.js --url harness/out/section--header.html --cart device2gifts --click '[data-nc-cart-open]' --wait 1200   # cart drawer open
node harness/shoot.js --url harness/out/x.html --selector '#shopify-section-template--1__x' --hover '.nc-button'
node harness/shoot.js --url https://novacareus.com/pages/about-us --full --freeze --out harness/shots/live_about.png
```

Desktop = 1440x900 at device scale 1; `--mobile` = iPhone 13 emulation (390 px wide) at scale 1. The page is scrolled
through to trigger lazy content and waits for fonts and visible images. Options: `--full`, `--selector`, `--click`
(comma list), `--hover`, `--hide <css>`, `--freeze` (no animations, paused videos), `--wait <ms>`, `--width/--height`,
`--no-scroll`, `--theme/--cart/--missing-gifts` (in-process server). A rendered file remembers which theme rendered it,
so its assets are served from that theme. The output lists console errors, HTTP errors with URLs, failed requests and
**horizontal overflow** (elements sticking out of the mobile viewport). Live site: anonymous shopper only, never submit forms or
checkout. Live loads are serialized across processes (lock `harness/cache/live.lock`, >= 1.5 s between loads); HTTP 429
or a Cloudflare challenge -> waits 30 s and retries, after 3 attempts it exits 1 without writing a PNG. The live site
often answers 429 to headless loads: compare against the spec crops in
`/tmp/claude-0/s/025389632190/scratchpad/build/specs/<area>/shots/` instead of re-shooting it.

## compare.js: side by side + diff

```bash
node harness/compare.js <a.png> <b.png> --out <side-by-side.png> [--slice 1200] [--crop 0:900] [--json]
```

Both images are scaled to the same width (the smaller, or `--width`), then pixelmatch runs on the overlapping height.
The composite is `[A | B | diff]` with labels (shorter image hatched, missing rows pink in the diff). Prints the diff %,
the height difference and the worst 100 px bands (where to look). `--slice <px>` also writes readable parts
`<out>-1.png ...` for tall pages. Expect a few % from font anti-aliasing even for a good match; look at the bands.

## scripts/lint.js

```bash
node scripts/lint.js                                  # whole theme
node scripts/lint.js sections/header.liquid snippets/ # only offenses in these files/dirs
node scripts/lint.js --strict --theme <dir> --json
```

Shopify Theme Check (`@shopify/theme-check-node`, local install in `tools/theme-check`) plus NovaCare checks: hardcoded
`novacareus.com` (except support@novacareus.com), `{% include/stylesheet/javascript %}`, invalid section schema JSON,
non-main sections without presets (except sections rendered with `{% section %}` or placed in a section group /
`enabled_on.groups`), invalid JSON files. Output is grouped per file (`line:col severity check message`). Exit 1 on
errors (warnings too with `--strict`). Until `locales/en.default.json` exists every `| t` key is a
TranslationKeyExists error.

## Liquid support and errors

Everything in CONVENTIONS "Allowed Liquid" is implemented (standard tags/filters with Shopify/Ruby semantics, e.g.
integer `divided_by`; `section(s)`, `schema`, `style`, `form` (product, cart, contact, customer, customer_login,
create_customer, recover/reset password, localization, storefront_password...), `paginate`, `layout`; `asset_url`,
`image_url`, `image_tag`, `img_url`, money filters, `t` with interpolation/pluralization/`_html`, `json`, `handleize`,
`font_*`, `color_*`, `structured_data`, `time_tag`, `default_pagination`, `placeholder_svg_tag`, `link_to`, `within`...).

- Unknown filter or tag -> hard error with file/line (`Unknown filter "x" ... see CONVENTIONS "Allowed Liquid"`).
  `{% include %}`, `{% stylesheet %}`, `{% javascript %}` -> error. Real Shopify filters outside the allowed list render
  but warn once.
- Missing snippet / static section -> Shopify's inline text (`Liquid error: Could not find asset snippets/x.liquid`) +
  warning; a JSON template naming a missing section type -> red placeholder box + warning (so pages render while other
  agents are still writing their files). Missing translation -> `translation missing: en.key` + warning.
- `HARNESS_DEBUG=1` prints stack traces.

## Known differences from Shopify

Template ids are `template--1__<key>` (Shopify uses a numeric template id); no apps/app blocks, metafields, customer
accounts, discounts other than the simulated gift discount, real search ranking or real recommendations; prices are
the live prices at crawl time; fonts come from Google Fonts instead of fonts.shopifycdn.com; `payment_type_svg_tag`
draws simple labelled placeholder cards (not the brand logos); `content_for_header` only defines `window.Shopify`
basics (plus `window.__HARNESS__` and `<meta name="harness-theme">`). Two LiquidJS quirks are patched to behave like
Shopify: an undefined top-level variable named `size` is nil, and `default` returns the input object itself (not its
string form). Number output follows JavaScript (`{{ 60.0 }}` prints `60`; Shopify prints `60.0`).

## Self-test

```bash
cd harness && npm test            # unit + integration tests against harness/test-theme (about 1 s)
node test/run-tests.js --shots    # plus a Playwright screenshot + compare
```

`harness/test-theme/` is a small throwaway theme used only by these tests. Generated folders: `harness/out/`,
`harness/shots/`, `harness/cache/` (image sizes, fonts).
