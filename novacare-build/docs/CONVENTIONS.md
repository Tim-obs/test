# NovaCare clone theme — build conventions (read fully before writing any theme file)

Goal: an original Online Store 2.0 Shopify theme, uploadable as a ZIP to the store **Nova** (novahcare.us), that
reproduces the look and behaviour of the live store **novacareus.com** as closely as possible (desktop and mobile).
Features that the live store gets from apps (Loox reviews, Kaching bundle offer, Annify announcement bar,
Synctrack tracking page) are rebuilt natively in this theme. Klaviyo is out of scope.

## Licensing rule (strict)
The live store runs the paid theme "Shrine PRO". Do NOT copy Shrine's code: no copying of its CSS/JS/Liquid files
(e.g. anything under novacareus.com/cdn/shop/t/16/assets/), class-name systems or scripts. Write original code.
You MAY: measure the live site (computed styles, sizes, colours, fonts, spacing, screenshots), and reuse the
merchant's own CONTENT verbatim (texts, images, videos, and the HTML/CSS inside the merchant's "Custom Liquid"
sections and AI-generated sections, which are merchant content).

## Paths
- Theme root (the deliverable): `/home/user/test/novacare-theme/` (layout, templates, templates/customers, sections,
  snippets, assets, config, locales, blocks).
- Build tooling and docs: `/home/user/test/novacare-build/` (harness/, docs/, scripts/).
- Big work files (specs, screenshots, crawl): `/tmp/claude-0/s/025389632190/scratchpad/`
  - crawled live HTML: `src/html/*.html` (home.html, products__<handle>.html, pages__<handle>.html, cart.html, ...)
  - public product JSON: `src/json/product_*.js.json`, `src/json/products.json`, blog feeds `src/json/blog_*.atom`
  - baseline screenshots of the live site: `src/shots/{desktop,mobile}/<slug>.png` (+ `src/shots/manifest.json`)
  - app captures: `src/apps/{reviews,offers,widgets}/...` and `src/apps/shots/`
  - section specs: `build/specs/<template>/...`
- Media map (already uploaded to Nova's CDN):
  - images: `novacare-build/docs/image_map.json` = { source filename (as in the live URL after /files/) : Nova filename }.
    Nova image URL = `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/<Nova filename>`;
    in theme settings use `shopify://shop_images/<Nova filename>`.
  - videos: `novacare-build/docs/nova_videos.json` = list of { video_id (32-hex id used in the LIVE url
    `/videos/c/vp/<video_id>/...`), sources [{url, format, height, width}], original_url, preview_url }.
    Use the Nova `sources` URLs (mp4; prefer the 1080p rendition for large slots, 480p for small slots;
    add the m3u8 source first when present) and `preview_url` as poster.

## Store facts for Nova (today)
- Currency USD, money format `${{amount}}`. Shop name shown on the live site: "NovaCare".
- The only product that exists on Nova today: handle **`novacare-anti-choking-device`** (variants 1PCS / 2PCS / 3PCS;
  the offer uses the first variant). On the live store the same product is `novacare-one-button-anti-choking-device`.
  Every link/setting that points to the main product must use the Nova handle. Other products (masks, guide tube,
  pouch, visor, fire guard, ...) will be created tomorrow with the SAME handles as on the live store — reference them by
  their live handles; the theme must render gracefully (hide the block/row) while they do not exist.
- Menus are read from `linklists` (`main-menu`, `footer`); they get updated tomorrow.
- Product title/price/description on Nova still come from the supplier import; the main product section therefore has
  optional overrides (see main-product spec) that are pre-filled with the live store's content.

## File and code conventions
- Section files: descriptive kebab-case names (`image-with-text.liquid`, `main-product.liquid`, ...). Snippets for
  shared parts (`image.liquid`, `video.liquid`, `price.liquid`, `product-card.liquid`, `review-badge.liquid`, `icon-*.liquid`).
- CSS: global tokens/utilities in `assets/base.css`. Each section has its own `assets/section-<name>.css`, included at
  the top of the section with `{{ 'section-<name>.css' | asset_url | stylesheet_tag }}`. Shared components:
  `assets/component-<name>.css`. Per-instance values (colours, paddings from settings) go in a `{% style %}` block
  scoped to `#shopify-section-{{ section.id }}`. Prefix every class with `nc-` (BEM-ish: `nc-iwt__media`).
- Breakpoints: mobile `< 750px`, tablet `750–989px`, desktop `>= 990px` (use min-width media queries 750px and 990px)
  unless a spec measures something different for a specific element.
- CSS custom properties from global settings (defined in layout/theme.liquid): `--nc-font-body-family`,
  `--nc-font-body-weight`, `--nc-font-heading-family`, `--nc-font-heading-weight`, `--nc-color-text`,
  `--nc-color-background`, `--nc-color-accent`, `--nc-color-button`, `--nc-color-button-text`,
  `--nc-color-border`, `--nc-color-sale`, `--nc-page-width`, `--nc-radius-button`, `--nc-radius-card`.
- JS: vanilla, no frameworks, no external CDNs. `assets/global.js` (loaded deferred on every page) exposes
  `window.NC = { routes, money(cents), cart: { add(items), change(key, qty), get() }, debounce }` and dispatches
  `document` events `nc:cart:updated` (detail = cart json) and listens for `nc:cart:open`. Components are custom
  elements in their own assets loaded with `defer`: `<nc-slider>`, `<nc-cart-drawer>`, `<nc-product-form>`,
  `<nc-bundle-offer>`, `<nc-reviews>`, `<nc-ticker>`, `<nc-popup>`. Accordions use `<details>`.
- Images: always through `{% render 'image', image: ..., widths: '...', sizes: '...', loading: 'lazy'|'eager', class: '...' %}`
  which uses `image_url` + `image_tag` with srcset. Hero/LCP images eager + fetchpriority high.
- Videos: settings `video_url` (text, mp4 URL), optional `video_hls_url`, `video_poster` (image_picker), flags
  autoplay/loop/muted/controls; render through `{% render 'video', ... %}` (autoplay => muted + playsinline,
  `preload="metadata"`, lazy start with IntersectionObserver).
- Section schema: plain English labels (no translation keys needed in schemas). Every non-main section has a
  `presets` entry. Repeated items are blocks. Header/footer/announcement live in section groups
  (`sections/header-group.json`, `sections/footer-group.json`).
- Storefront strings: `{{ 'key' | t }}` with keys in `locales/en.default.json` (add your keys there; keep JSON valid).
- Allowed Liquid (the offline harness supports exactly this; ask before using anything else): standard Liquid tags
  (if/unless/case/for/cycle/capture/assign/increment/comment/raw/liquid/echo/render with/for/as, tablerow),
  `{% section %}`, `{% sections %}`, `{% schema %}`, `{% style %}`, `{% form %}` ('product', 'contact', 'customer',
  'localization', 'cart'), `{% paginate %}`, `{% layout %}`; filters: all standard ones plus `asset_url`, `image_url`,
  `image_tag`, `img_url`, `money`, `money_with_currency`, `money_without_trailing_zeros`, `t`, `json`, `handleize`,
  `url_escape`, `stylesheet_tag`, `script_tag`, `placeholder_svg_tag`, `font_face`, `font_url`, `font_modify`,
  `color_to_rgb`, `color_modify`, `color_brightness`, `color_mix`, `within`, `link_to`, `default_pagination`,
  `structured_data`, `time_tag`, `date`, `strip_html`, `truncate`, `truncatewords`, `escape`, `newline_to_br`, `pluralize`,
  `payment_type_svg_tag` (payment icons) and `payment_terms` (`{{ form | payment_terms }}` inside a product form: the
  Shop Pay Installments line; the harness prints a fixed-height placeholder).
  Do not use `{% include %}`, `{% stylesheet %}` or `{% javascript %}`.
- Never hardcode the old domain `novacareus.com` in links; use relative URLs or Liquid routes. Text content that names
  the domain should say `novahcare.us` (the support e-mail address support@novacareus.com stays unchanged).
- Accessibility: alt texts, aria-labels on icon buttons, focus states, `<button>` for actions.

## Validation (every builder must do this before reporting done)
1. `cd /home/user/test/novacare-build && npx --yes @shopify/theme-check-node ... ` (or the wrapper
   `node scripts/lint.js`) — no errors in your files.
2. Render your section in the offline harness (`node harness/render.js ...`, see harness/README.md), screenshot it at
   1440px and 390px, and compare with the live crop in the spec. Fix until it matches.

## Template names (fixed; tomorrow's admin work assigns products/pages to these)
Products (template_suffix in parentheses; live handle -> template):
- `product.json` (default): novacare-anti-choking-device (Nova handle of the live novacare-one-button-anti-choking-device),
  christmas-gift-service-🎁
- `product.accessory.json` (accessory): adult-mask-child-mask, universal-guide-tube, express-shipping-protection, free-2-years-warranty
- `product.fire-guard.json`: novacare-fire-guard
- `product.family-hero-kit.json`: novacare-family-hero-kit
- `product.pouch.json`: novacare-emergency-access-pouch
- `product.fire-blanket.json`: novacare-emergency-fire-blanket
- `product.first-aid-kit.json`: novacare-first-aid-kit
- `product.xl-mask.json`: xl-mask-extended-coverage
- `product.visor.json`: novacare-2-in-1-day-night-anti-glare-visor
Pages: `page.json` (default, renders page.content - used by about-us, contact-us, legal pages, register-warranty,
share-your-life-saved-story), `page.contact.json` (contact form), `page.track-order.json` (native order-tracking page,
handle `track-order`, replaces the live /apps/track-my-order app page).
Blogs: `blog.json`, `article.json` (blogs `saved-lives` "Life Saved Stories" and `news` "News").
