# product-main - INDEX

Area: the main product section of `/products/novacare-one-button-anti-choking-device`. On Nova this is `/products/novacare-anti-choking-device`, template `templates/product.json`, section key `main`.

## A. Sections in page order

| # | live key | spec | proposed type | crops |
|---|---|---|---|---|
| 1 | `main` (theme main-product + Kaching Bundles app block) | `main.md` | `main-product` | `shots/main_desktop.png` (1440 x 1556), `shots/main_mobile.png` (390 x 1940) |

The other sections of this page (reviews, image-with-text, FAQ, footer and so on) belong to other areas.

Supporting files:
- `content/main_instance.json`: the exact section JSON for this page.
- `content/main-product.schema.json`: the schema below, as a file.
- `content/main_tab_product_specification.html`, `content/main_tab_shipping_returns.html`: verbatim tab bodies.
- `content/visor_custom_liquid_*.html`: verbatim merchant Custom Liquid of the visor page, for the templates agent. None of them contains `novacareus.com`.
- `data/`: raw measurements. `tools/`: the measuring scripts. They only read the live site and are not theme code.

## B. Section type `main-product` (full schema)
File: `sections/main-product.liquid` (product agent).

**Behaviour and rendering rules**: main.md §4–§5.

**Blocks**

| kind | blocks | where they render |
|---|---|---|
| media | `media_image`, `media_video` | gallery column; they replace `product.media` when at least one applies to the product |
| info | `title`, `rating`, `price`, `variant_picker`, `description`, `image`, `buy_buttons`, `collapsible_tab`, `custom_liquid`, `@app` | info column, in block order |
| bundle anchor | `bundle_offer` | info column |
| bundle data | `bundle_tier`, `bundle_upsell`, `bundle_reward` | nothing on their own; they belong to the nearest `bundle_offer` above them, up to the next block of another type |

**`only_handles`** is on every product-specific block: comma-separated handles, blank = all products. On `title` it limits only the override.

**`hide_when_offer`** on `price` and `variant_picker` hides them while an offer renders.

**Money values** in settings are integer cents and are rendered with `money`.

```json
{
 "name": "Product information", "tag": "section", "class": "nc-section-main-product", "max_blocks": 50,
 "settings": [
  {"type": "header", "content": "Layout"},
  {"type": "select", "id": "media_width", "label": "Media column width (desktop)", "options": [{"value": "45", "label": "45%"}, {"value": "50", "label": "50%"}, {"value": "55", "label": "55%"}, {"value": "60", "label": "60%"}], "default": "55"},
  {"type": "range", "id": "column_gap", "label": "Space between columns (desktop)", "min": 0, "max": 80, "step": 2, "default": 50, "unit": "px"},
  {"type": "range", "id": "info_max_width", "label": "Info column max width", "min": 400, "max": 700, "step": 10, "default": 600, "unit": "px"},
  {"type": "checkbox", "id": "sticky_columns", "label": "Sticky columns on desktop", "default": true},
  {"type": "range", "id": "sticky_top", "label": "Sticky offset from top", "min": 0, "max": 60, "step": 2, "default": 30, "unit": "px"},
  {"type": "range", "id": "padding_top", "label": "Top padding (desktop)", "min": 0, "max": 100, "step": 2, "default": 36, "unit": "px"},
  {"type": "range", "id": "padding_bottom", "label": "Bottom padding (desktop)", "min": 0, "max": 100, "step": 2, "default": 36, "unit": "px"},
  {"type": "range", "id": "padding_top_mobile", "label": "Top padding (mobile)", "min": 0, "max": 60, "step": 2, "default": 0, "unit": "px"},
  {"type": "range", "id": "padding_bottom_mobile", "label": "Bottom padding (mobile)", "min": 0, "max": 60, "step": 2, "default": 16, "unit": "px"},
  {"type": "header", "content": "Colors"},
  {"type": "paragraph", "content": "Leave blank to use the theme colors."},
  {"type": "color", "id": "color_background", "label": "Background"},
  {"type": "color", "id": "color_text", "label": "Text"},
  {"type": "color", "id": "color_heading", "label": "Headings"},
  {"type": "color", "id": "color_accent", "label": "Accent (prices, video button)"},
  {"type": "color", "id": "color_border", "label": "Borders and dividers"},
  {"type": "header", "content": "Media gallery"},
  {"type": "range", "id": "media_radius", "label": "Corner radius (desktop)", "min": 0, "max": 24, "step": 1, "default": 12, "unit": "px"},
  {"type": "checkbox", "id": "show_thumbnails", "label": "Show thumbnails (tablet and desktop)", "default": true},
  {"type": "range", "id": "thumbnails_per_view", "label": "Visible thumbnails", "min": 3, "max": 7, "step": 1, "default": 5},
  {"type": "checkbox", "id": "mobile_full_bleed", "label": "Full-width media on mobile", "default": true},
  {"type": "checkbox", "id": "mobile_arrows", "label": "Arrows on mobile", "default": true},
  {"type": "checkbox", "id": "mobile_dots", "label": "Dots on mobile", "default": true},
  {"type": "header", "content": "Sticky add to cart"},
  {"type": "checkbox", "id": "sticky_atc", "label": "Show sticky add-to-cart bar", "default": true},
  {"type": "checkbox", "id": "sticky_atc_image", "label": "Show product image (desktop)", "default": true},
  {"type": "checkbox", "id": "sticky_atc_variant_select", "label": "Show variant dropdown", "default": false},
  {"type": "select", "id": "sticky_atc_price", "label": "Price in the bar", "options": [{"value": "unit", "label": "Selected variant price"}, {"value": "selection", "label": "Selected bundle total"}], "default": "unit"}
 ],
 "blocks": [
  {"type": "@app"},
  {"type": "media_image", "name": "Media: image", "settings": [
   {"type": "image_picker", "id": "image", "label": "Image"},
   {"type": "text", "id": "alt", "label": "Alt text", "info": "Blank = image alt, then the displayed title."},
   {"type": "text", "id": "only_handles", "label": "Only for products (handles)", "info": "Comma-separated handles. When at least one media block applies to the product, media blocks replace the product's own media."}
  ]},
  {"type": "media_video", "name": "Media: video", "settings": [
   {"type": "text", "id": "video_url", "label": "MP4 URL"},
   {"type": "text", "id": "video_hls_url", "label": "HLS (.m3u8) URL"},
   {"type": "image_picker", "id": "video_poster", "label": "Poster image"},
   {"type": "text", "id": "alt", "label": "Accessible title"},
   {"type": "checkbox", "id": "autoplay", "label": "Autoplay (muted)", "default": false},
   {"type": "checkbox", "id": "loop", "label": "Loop", "default": false},
   {"type": "checkbox", "id": "muted", "label": "Start muted", "default": false},
   {"type": "checkbox", "id": "controls", "label": "Native controls", "default": false},
   {"type": "text", "id": "only_handles", "label": "Only for products (handles)", "info": "Comma-separated handles. When at least one media block applies to the product, media blocks replace the product's own media."}
  ]},
  {"type": "title", "name": "Title", "limit": 1, "settings": [
   {"type": "text", "id": "title_override", "label": "Title override"},
   {"type": "text", "id": "only_handles", "label": "Override only for products (handles)", "info": "Blank = the override applies to every product using this template."},
   {"type": "range", "id": "size_desktop", "label": "Size (desktop)", "min": 20, "max": 60, "step": 1, "default": 39, "unit": "px"},
   {"type": "range", "id": "size_mobile", "label": "Size (mobile)", "min": 18, "max": 44, "step": 1, "default": 28, "unit": "px"}
  ]},
  {"type": "rating", "name": "Rating", "limit": 1, "settings": [
   {"type": "paragraph", "content": "Real review count and average from the theme's reviews. Hidden when the product has no reviews."}
  ]},
  {"type": "price", "name": "Price", "limit": 1, "settings": [
   {"type": "checkbox", "id": "hide_when_offer", "label": "Hide when a bundle offer is shown", "default": true},
   {"type": "range", "id": "size_desktop", "label": "Size (desktop)", "min": 14, "max": 40, "step": 1, "default": 25, "unit": "px"},
   {"type": "range", "id": "size_mobile", "label": "Size (mobile)", "min": 14, "max": 36, "step": 1, "default": 22, "unit": "px"},
   {"type": "checkbox", "id": "show_compare", "label": "Show compare-at price", "default": true},
   {"type": "checkbox", "id": "show_sale_badge", "label": "Show sale badge", "default": true},
   {"type": "text", "id": "note", "label": "Text under the price", "info": "Optional plain text, e.g. a pay-later note."}
  ]},
  {"type": "variant_picker", "name": "Variant picker", "limit": 1, "settings": [
   {"type": "select", "id": "picker_type", "label": "Style", "options": [{"value": "pills", "label": "Pills"}, {"value": "dropdown", "label": "Dropdown"}], "default": "pills"},
   {"type": "checkbox", "id": "hide_when_offer", "label": "Hide when a bundle offer is shown", "default": true}
  ]},
  {"type": "description", "name": "Description", "settings": [
   {"type": "richtext", "id": "text_override", "label": "Text override"},
   {"type": "text", "id": "only_handles", "label": "Only for products (handles)", "info": "Comma-separated product handles. Blank = every product using this template."}
  ]},
  {"type": "image", "name": "Image", "settings": [
   {"type": "image_picker", "id": "image", "label": "Image"},
   {"type": "text", "id": "alt", "label": "Alt text"},
   {"type": "url", "id": "link", "label": "Link"},
   {"type": "range", "id": "width", "label": "Width", "min": 20, "max": 100, "step": 5, "default": 100, "unit": "%"},
   {"type": "range", "id": "margin_top", "label": "Space above", "min": 0, "max": 60, "step": 1, "default": 15, "unit": "px"},
   {"type": "range", "id": "margin_bottom", "label": "Space below", "min": 0, "max": 60, "step": 1, "default": 15, "unit": "px"},
   {"type": "text", "id": "only_handles", "label": "Only for products (handles)", "info": "Comma-separated product handles. Blank = every product using this template."}
  ]},
  {"type": "bundle_offer", "name": "Bundle offer", "settings": [
   {"type": "paragraph", "content": "Put Bundle tier, Bundle upsell and Bundle reward blocks directly after this block: they belong to this offer until the next other block."},
   {"type": "text", "id": "only_handles", "label": "Only for products (handles)", "info": "Comma-separated product handles. Blank = every product using this template."},
   {"type": "text", "id": "title", "label": "Heading", "default": "BUNDLE & SAVE"},
   {"type": "checkbox", "id": "title_lines", "label": "Lines beside the heading", "default": true},
   {"type": "range", "id": "preselected_tier", "label": "Preselected tier", "min": 1, "max": 4, "step": 1, "default": 2},
   {"type": "checkbox", "id": "add_gifts_to_cart", "label": "Add gift products to the cart", "default": true, "info": "Gifts are added at their real price. An automatic Buy X get Y discount in Shopify admin must make them free; gift lines still charged after adding are removed again."},
   {"type": "checkbox", "id": "skip_cart", "label": "Go straight to checkout after adding", "default": true},
   {"type": "checkbox", "id": "show_rewards", "label": "Show rewards", "default": true},
   {"type": "text", "id": "rewards_title", "label": "Rewards heading", "default": "🎁 Unlock Your FREE Gifts"},
   {"type": "checkbox", "id": "show_savings", "label": "Show savings line", "default": true},
   {"type": "text", "id": "savings_text", "label": "Savings text", "default": "You're saving [amount] on this order", "info": "[amount] = computed saving."},
   {"type": "select", "id": "savings_icon", "label": "Savings icon", "options": [{"value": "check", "label": "Check"}, {"value": "arrow", "label": "Arrow"}, {"value": "none", "label": "None"}], "default": "check"},
   {"type": "header", "content": "Colors"},
   {"type": "color", "id": "color_accent", "label": "Accent (selected ring, radio, checkbox)", "default": "#1F4F7A"},
   {"type": "range", "id": "border_opacity", "label": "Unselected border strength", "min": 0, "max": 100, "step": 5, "default": 30, "unit": "%"},
   {"type": "color", "id": "color_bar", "label": "Tier background", "default": "#EFF3F6"},
   {"type": "color", "id": "color_bar_selected", "label": "Selected tier background", "default": "#FFFFFF"},
   {"type": "color", "id": "color_title", "label": "Titles and prices", "default": "#000000"},
   {"type": "color", "id": "color_subtitle", "label": "Subtitles and struck prices", "default": "#555555"},
   {"type": "color", "id": "color_badge", "label": "Badge background", "default": "#1F4F7A"},
   {"type": "color", "id": "color_badge_text", "label": "Badge text", "default": "#FFFFFF"},
   {"type": "color", "id": "color_gift", "label": "Gift row background", "default": "#BCCAD7"},
   {"type": "color", "id": "color_gift_text", "label": "Gift row text", "default": "#000000"},
   {"type": "color", "id": "color_gift_selected", "label": "Gift row background (selected tier)", "default": "#1F4F7A"},
   {"type": "color", "id": "color_gift_selected_text", "label": "Gift row text (selected tier)", "default": "#FFFFFF"},
   {"type": "color", "id": "color_pill", "label": "Reward label background", "default": "#DDE5EB"},
   {"type": "color", "id": "color_lock", "label": "Lock icon", "default": "#667085"},
   {"type": "color", "id": "color_savings_bg", "label": "Savings background", "default": "#F5FCF7"},
   {"type": "color", "id": "color_savings_border", "label": "Savings border", "default": "#457757"},
   {"type": "color", "id": "color_savings_text", "label": "Savings text", "default": "#1B5933"},
   {"type": "color", "id": "color_savings_icon", "label": "Savings icon", "default": "#1C5632"}
  ]},
  {"type": "bundle_tier", "name": "Bundle tier", "settings": [
   {"type": "text", "id": "title", "label": "Title", "default": "Buy 1"},
   {"type": "text", "id": "subtitle", "label": "Subtitle"},
   {"type": "text", "id": "badge", "label": "Badge"},
   {"type": "number", "id": "quantity", "label": "Quantity added to cart", "default": 1},
   {"type": "number", "id": "variant_position", "label": "Variant position", "default": 0, "info": "0 = the variant selected on the page (first available by default). 1, 2, 3 = always that variant."},
   {"type": "number", "id": "units", "label": "Units for the full price", "info": "Blank = quantity. Full price = units x first-variant price + gift values marked below."},
   {"type": "select", "id": "price_mode", "label": "Price shown", "options": [{"value": "multiply", "label": "Variant price x quantity"}, {"value": "percent_off", "label": "Percent off"}, {"value": "fixed_total", "label": "Fixed total"}], "default": "multiply", "info": "Percent off and fixed total only change the displayed price. An automatic discount in Shopify admin must give the same price in the cart."},
   {"type": "range", "id": "percent_off", "label": "Percent off", "min": 0, "max": 90, "step": 1, "default": 0, "unit": "%"},
   {"type": "number", "id": "fixed_total_cents", "label": "Fixed total (cents)"},
   {"type": "header", "content": "Gift 1"},
   {"type": "text", "id": "gift_1_text", "label": "Text"},
   {"type": "image_picker", "id": "gift_1_image", "label": "Image"},
   {"type": "text", "id": "gift_1_handle", "label": "Gift product handle", "info": "Row is hidden while the product does not exist."},
   {"type": "number", "id": "gift_1_qty", "label": "Quantity added to cart", "default": 1},
   {"type": "number", "id": "gift_1_value_cents", "label": "Value shown struck through (cents)"},
   {"type": "checkbox", "id": "gift_1_in_full_price", "label": "Include value in the struck full price", "default": false},
   {"type": "header", "content": "Gift 2"},
   {"type": "text", "id": "gift_2_text", "label": "Text"},
   {"type": "image_picker", "id": "gift_2_image", "label": "Image"},
   {"type": "text", "id": "gift_2_handle", "label": "Gift product handle", "info": "Row is hidden while the product does not exist."},
   {"type": "number", "id": "gift_2_qty", "label": "Quantity added to cart", "default": 1},
   {"type": "number", "id": "gift_2_value_cents", "label": "Value shown struck through (cents)"},
   {"type": "checkbox", "id": "gift_2_in_full_price", "label": "Include value in the struck full price", "default": false},
   {"type": "header", "content": "Gift 3"},
   {"type": "text", "id": "gift_3_text", "label": "Text"},
   {"type": "image_picker", "id": "gift_3_image", "label": "Image"},
   {"type": "text", "id": "gift_3_handle", "label": "Gift product handle", "info": "Row is hidden while the product does not exist."},
   {"type": "number", "id": "gift_3_qty", "label": "Quantity added to cart", "default": 1},
   {"type": "number", "id": "gift_3_value_cents", "label": "Value shown struck through (cents)"},
   {"type": "checkbox", "id": "gift_3_in_full_price", "label": "Include value in the struck full price", "default": false}
  ]},
  {"type": "bundle_upsell", "name": "Bundle upsell", "settings": [
   {"type": "text", "id": "handle", "label": "Product handle", "info": "Hidden while the product does not exist or is sold out."},
   {"type": "text", "id": "title", "label": "Title", "info": "Blank = product title."},
   {"type": "text", "id": "subtitle", "label": "Subtitle"},
   {"type": "image_picker", "id": "image", "label": "Image", "info": "Blank = product image."},
   {"type": "checkbox", "id": "preselected", "label": "Checked by default", "default": false}
  ]},
  {"type": "bundle_reward", "name": "Bundle reward", "settings": [
   {"type": "text", "id": "title", "label": "Title"},
   {"type": "text", "id": "locked_title", "label": "Title while locked", "default": "Buy [quantity] to unlock", "info": "[quantity] = quantity of the unlocking tier."},
   {"type": "image_picker", "id": "image", "label": "Image"},
   {"type": "select", "id": "icon", "label": "Icon when no image", "options": [{"value": "gift", "label": "Gift"}, {"value": "truck", "label": "Truck"}, {"value": "shield", "label": "Shield"}, {"value": "none", "label": "None"}], "default": "gift"},
   {"type": "text", "id": "label", "label": "Label", "default": "FREE"},
   {"type": "number", "id": "value_cents", "label": "Value shown struck through (cents)"},
   {"type": "range", "id": "unlock_tier", "label": "Unlocked from tier", "min": 1, "max": 4, "step": 1, "default": 1},
   {"type": "text", "id": "handle", "label": "Gift product handle", "info": "Optional. Added to the cart like tier gifts."},
   {"type": "checkbox", "id": "in_savings", "label": "Count in the savings line", "default": true}
  ]},
  {"type": "buy_buttons", "name": "Buy buttons", "limit": 1, "settings": [
   {"type": "text", "id": "label", "label": "Button label", "info": "Blank = Add to cart."},
   {"type": "checkbox", "id": "show_price", "label": "Show price in the button", "default": false},
   {"type": "checkbox", "id": "uppercase", "label": "Uppercase label", "default": false},
   {"type": "checkbox", "id": "show_quantity", "label": "Show quantity selector", "default": false, "info": "Never shown while a bundle offer is shown."},
   {"type": "select", "id": "after_add", "label": "After adding (products without a bundle offer)", "options": [{"value": "drawer", "label": "Open cart drawer"}, {"value": "cart", "label": "Go to cart page"}, {"value": "checkout", "label": "Go to checkout"}], "default": "drawer"},
   {"type": "color", "id": "color_button", "label": "Button color", "info": "Blank = theme button color."},
   {"type": "color", "id": "color_button_text", "label": "Button text color"},
   {"type": "select", "id": "hover", "label": "Hover effect", "options": [{"value": "collapse", "label": "Fill shrinks to outline"}, {"value": "theme", "label": "Theme button hover"}], "default": "collapse"}
  ]},
  {"type": "collapsible_tab", "name": "Collapsible tab", "settings": [
   {"type": "text", "id": "heading", "label": "Heading", "default": "Collapsible tab"},
   {"type": "image_picker", "id": "icon_image", "label": "Icon image"},
   {"type": "select", "id": "icon", "label": "Icon when no image", "options": [{"value": "none", "label": "None"}, {"value": "bag", "label": "Bag"}, {"value": "truck", "label": "Truck"}, {"value": "box", "label": "Box"}, {"value": "info", "label": "Info"}, {"value": "shield", "label": "Shield"}], "default": "none"},
   {"type": "richtext", "id": "content", "label": "Content"},
   {"type": "page", "id": "page", "label": "Content from page"},
   {"type": "checkbox", "id": "open", "label": "Open by default", "default": false},
   {"type": "text", "id": "only_handles", "label": "Only for products (handles)", "info": "Comma-separated product handles. Blank = every product using this template."},
   {"type": "select", "id": "style", "label": "Colors", "options": [{"value": "theme", "label": "Theme"}, {"value": "custom", "label": "Custom"}], "default": "theme"},
   {"type": "color", "id": "color_border", "label": "Border", "default": "#2E2E2E"},
   {"type": "color", "id": "color_border_active", "label": "Border (hover and open)", "default": "#FFC629"},
   {"type": "color", "id": "color_header_bg", "label": "Header background", "default": "#161616"},
   {"type": "color", "id": "color_content_bg", "label": "Content background", "default": "#161616"},
   {"type": "color", "id": "color_icon", "label": "Icon and caret", "default": "#FFC629"},
   {"type": "color", "id": "color_heading", "label": "Heading", "default": "#FFFFFF"},
   {"type": "color", "id": "color_text", "label": "Text", "default": "#C9CED6"}
  ]},
  {"type": "custom_liquid", "name": "Custom Liquid", "settings": [
   {"type": "liquid", "id": "custom_liquid", "label": "Custom Liquid"},
   {"type": "text", "id": "only_handles", "label": "Only for products (handles)", "info": "Comma-separated product handles. Blank = every product using this template."}
  ]}
 ]
}
```

### Setting notes

**Section**
- `media_width` is the media column's share of the 1300 content width. `column_gap` becomes the info column's padding-left.
- `sticky_columns` / `sticky_top` apply from 990 up.
- `media_radius` applies to desktop slides and thumbs. Mobile slides are always radius 0 when `mobile_full_bleed` is on.
- The colour settings fall back to `--nc-color-*`.

**`title`**
- Line-height 1.2308 (48/39, 34.46/28).
- ls 0.78px, colour `--nc-color-text` / heading.

**`rating`**
- Renders `{% render 'review-badge', product: product, style: 'main' %}` (reviews agent).
- The look it must have is in main.md §3.

**`price`**
- Uses core's `price` snippet. The sale percentage is computed only when compare-at > price (Liquid error fix).

**`bundle_tier`**
- `price_mode`:
  - `multiply`: variant price x quantity.
  - `percent_off`: that total x (100 − percent) / 100, rounded to the cent.
  - `fixed_total`: `fixed_total_cents`.
- `variant_position` = 0 means the variant selected in the form, which defaults to the first available variant.
- `units` is blank by default, which means the same as `quantity`.

**`bundle_reward`**
- The locked title replaces `[quantity]` with the unlocking tier's quantity.
- `unlock_tier` counts tiers in block order.

**`buy_buttons`**
- `hover: collapse` = the fill shrinks to an outline (main.md §4.5). `theme` = the global button hover.
- Height 49, radius 8.

**`collapsible_tab`**
- `style: custom` uses the colour settings and the visor paddings: summary 12 10, content 10.
- `style: theme` uses the main.md §4.6 look.
- `icon_image` takes the merchant's Nova SVG. If the image picker does not accept SVG files, fall back to the `icon` select, drawn with our own SVGs.

**`media_video`**
- Rendered with core's `video` snippet: `video_url`, `video_hls_url`, `video_poster` plus the flags.
- Product-media videos (no blocks) use the same defaults: no autoplay or loop, sound on, no controls, play overlay.

## C. Snippets and custom elements (product agent, per CONTRACTS)

### Snippets

| snippet | parameters | renders |
|---|---|---|
| `product-media-gallery` | `product`, `section`, `title` (displayed title, for the alt fallback) | `<nc-media-gallery>`: the viewer track, the thumbnail strip (750+) with prev/next, mobile arrows and dots, and video slides via core `video`. It collects the applicable `media_*` blocks itself. |
| `bundle-offer` | `product`, `section`, `block` (the anchor), `form_id` | `<nc-bundle-offer>`: a fieldset of tier radios (bars, badges, gift rows), upsell checkboxes, the rewards grid and the savings line. Also a `<script type="application/json">` holding the resolved config, all money in cents: `tiers` [{title, qty, variant_id, units, price, full_price, gifts [{variant_id, qty, value, in_full}]}], `upsells` [{variant_id, price}], `rewards` [{unlock_tier, variant_id, value, in_savings}], `preselected`, `add_gifts`, `skip_cart`, `savings_text`. |
| `variant-picker` | `product`, `block`, `form_id` | pills (radio) or a dropdown. Nothing for a single default variant. |
| `product-tabs` | `block` | `<details class="nc-tab">`: summary (icon, h2, caret) and an animated content wrapper. Body = `block.settings.content`, else the page content. |
| `sticky-atc` | `product`, `section`, `title`, `form_id`, `image` | `<nc-sticky-atc>`: image, title, price, optional variant select, button (main.md §4.7). |
| core `image`, `video`, `price`, `stars`; reviews `review-badge` | per their owners | |

### Custom elements and JS

**`<nc-product-form data-after-add="drawer|cart|checkout">`** (`product-form.js`)
- Wraps the product `form` (variant id, quantity, properties).
- On submit:
  - If it contains an `<nc-bundle-offer>`, it asks the offer for `getLines()`. Otherwise it builds one line.
  - It does one `/cart/add.js` call, then the gift safety check, then the redirect or events (main.md §5.3).
- Spinner and disabled state while adding. Error text with `role="alert"`.
- Emits `nc:variant:change` {variant}. Listens for `nc:sticky:submit`.

**`<nc-bundle-offer>`** (`bundle-offer.js`)
- Holds the state: the selected tier and the checked upsells.
- On every change it:
  - sets the form's hidden `quantity` and `id`
  - toggles the selected styles and reward lock states
  - recomputes the savings (main.md §4.4)
  - emits `nc:bundle:change` {tier, total_cents}
- `getLines()` returns the `items` array of main.md §5.3.
- A click on a locked reward selects its tier.

**`<nc-media-gallery>`** (`media-gallery.js`; may extend core's `<nc-slider>` if core provides one)
- Scroll-snap viewer.
- Thumbs: active ring, `aria-current`, smooth scroll to the slide on click.
- Strip arrows scroll by 3 thumbs; arrows disabled at the ends.
- Mobile arrows and dots.
- Video play/pause overlay; pauses when the slide leaves view.
- Listens for `nc:variant:change` to jump to the variant's featured media, if it is in the gallery.

**`<nc-sticky-atc>`** (in `product-form.js`)
- An IntersectionObserver on the main submit button shows or hides the bar (`translateY(100%)`, .15s).
- Its button dispatches `nc:sticky:submit`, and the form calls `requestSubmit()`.
- The price follows `sticky_atc_price` (unit price, or `nc:bundle:change` total_cents).
- The variant select syncs with the form both ways.

**Events used**: `nc:cart:updated`, `nc:cart:open` (CONTRACTS); `nc:variant:change`, `nc:bundle:change`, `nc:sticky:submit` (internal to this area).

**CSS files**:
- `section-main-product.css`: layout, gallery, info, tabs, sticky bar, ATC hover.
- `component-bundle-offer.css`: the offer. Measured values are in main.md §4.4. Do not copy the app's CSS.

**Fonts**: Poppins 400, 500 and 700 (`poppins_n4`, `poppins_n5`, `poppins_n7`). Weight 500 is loaded with `font_modify: 'weight', '500'` on the body font. The offer badge uses system `sans-serif`.

## D. Fixes (from main.md §8)
1. Remove the hidden "Liquid error (snippets/price line 119): Computation results in '-Infinity' %" (sticky-bar sale badge). Guard the percentage.
2. Show the real rating (884 reviews, average 4.7) instead of the hard-coded "(5,241 Reviews)" / 4.4. The same goes for the hard-coded counts on fire-guard (3,543) and adult-mask (1,522).
3. Empty media alts fall back to the displayed title. The promo image gets an alt.
4. Use our own truck, lock and gift icons instead of the Kaching app assets. The empty surprise-gift image gets the gift icon.
5. Add `only_handles` guards so the christmas gift product (same template) no longer shows the anti-choking offer and spec.
6. Gift lines still charged after adding are removed (admin Buy X get Y discounts must exist). Gift, upsell and reward items whose product does not exist yet are hidden.
7. Optional: the sticky bar shows the selected bundle total instead of the unit price.
8. The rating links to `#reviews`. The video click toggles pause.
9. Use US prices, not the CA capture in `src/apps/offers/`.
10. Merchant question: the tube gift text (2/4/8) does not match the cart quantity (1/2/4).
