# main - Main product section ("NovaCare™ One-Button Anti-Choking Device")

- Live page `/products/novacare-one-button-anti-choking-device`, US market, USD. Live section key `main` = theme main-product section + Kaching Bundles app block. Nova handle `novacare-anti-choking-device`, template `templates/product.json` (that template is also used by `christmas-gift-service-🎁`).
- Proposed type: `main-product` (full schema: INDEX.md §B, also `content/main-product.schema.json`; snippets and custom elements: INDEX.md §C).
- Reference crops: `shots/main_desktop.png` (1440 x 1556), `shots/main_mobile.png` (390 x 1940). State crops: §7.
- Live markup: `../../inventory/products__novacare-one-button-anti-choking-device/main.html`. Raw measurements: `data/info_desktop.txt`, `data/info_mobile.txt`, `data/gallery_*.txt`, `data/interact_*.json`, `data/main_*.json`. Other pages: `data/others_*.json`, `data/tree_<handle>.txt`.
- Instance JSON: §5.4 and `content/main_instance.json`. Tab bodies: `content/main_tab_product_specification.html`, `content/main_tab_shipping_returns.html`.

## 1. Content (verbatim)

### 1.1 Gallery media (13, in this order)
Image setting value `shopify://shop_images/<file>`; CDN `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/<file>`. All images 1946 x 1946 (1:1). "-" = empty alt on live; use the displayed title as fallback (§8).

| # | type | Nova file | alt |
|---|---|---|---|
| 1 | image | `Product_Hero_Image_2.jpg` | NovaCare anti-choking device with a clear face mask attached, shown on a white background with promotional text reading 'World's First One Button Anti-Choking Device' and 'Engineered in Germany'. |
| 2 | image | `vs_0919906b-0bd2-4761-8ef2-c049daa32795.png` | - |
| 3 | image | `vs_2_33a8ed43-6440-479f-8c5e-d98acc001bbb.png` | Medical alert message about brain damage and ambulance response time on a black background. |
| 4 | image | `vs_3_c81717f7-c5c9-45cc-8142-a66a77dc9fb7.png` | Child using a NovaCare device in a living room with text about its quick use. |
| 5 | video 1080 x 1080 | see below | - |
| 6 | image | `vs_eaedb05e-094e-41b7-b898-6b14bb83349c.png` | - |
| 7 | image | `CERTIFIED_BY_BV_2.png` | - |
| 8 | image | `CERTIFIED_BY_BV.png` | - |
| 9 | image | `vs_2_1.png` | - |
| 10 | image | `vs_3_1.png` | - |
| 11 | image | `NovaCare_Festive_Product_Collection_71d27dd6-03cb-495f-8573-6cdfd5be6329.jpg` | - |
| 12 | image | `Storage_f8f925ff-10c6-4ff1-b307-96cc6764bea7.png` | - |
| 13 | image | `doctor_review_1_60066fff-8d84-4404-84a1-a715c91e7c5c.png` | - |

Video #5 = Nova file `8520a9148d8e49dfb2a1a836118dbe38.mp4` (gid://shopify/Video/47670513631468), 1:1:
- HLS: `https://cdn.shopify.com/videos/c/vp/354b43f57ab74285adb91d4b52d1fc8c/354b43f57ab74285adb91d4b52d1fc8c.m3u8`
- MP4 for the gallery slot (large): `…/354b43f57ab74285adb91d4b52d1fc8c.HD-1080p-2.5Mbps-104727762.mp4`. Also available: `HD-720p-1.6Mbps`, `SD-480p-0.9Mbps` (full URLs in `/home/user/test/novacare-build/docs/nova_videos.json`).
- Poster: `shopify://shop_images/8520a9148d8e49dfb2a1a836118dbe38.thumbnail.0000000000.jpg` (= preview_url `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/preview_images/354b43f57ab74285adb91d4b52d1fc8c.thumbnail.0000000000.jpg?v=1796942256`).
- Flags on live: autoplay off, loop off, muted off, controls off, `playsinline`, `preload="metadata"`, `disablepictureinpicture`.

Nova's own product media today is the supplier's 7 images. The 13 live media are rebuilt as media blocks limited to `novacare-anti-choking-device`; they replace `product.media` for that handle only.

### 1.2 Info column (top to bottom)
| block | content |
|---|---|
| title (h1) | `NovaCare™ One-Button Anti-Choking Device`. Nova's product title is still the supplier's, so use `title_override`. |
| rating | Live hard-codes 4.4 stars + `(5,241 Reviews)`. The real data is 884 reviews, average 4.7. Render `review-badge` (style `main`) as `(884 Reviews)` with 4.7 stars; format `({count} Reviews)` with a thousands separator. |
| image | `ChatGPT_Image_Jun_1_2026_11_49_23_PM.jpg` (1500 x 207). Artwork: "Buy now, Pay later / 0% interest installments with Shop Pay" plus the shop logo. Live alt is empty; ours: `Buy now, pay later: 0% interest installments with Shop Pay`. No link. |
| bundle offer | §1.3 |
| button | `Add to cart` |
| tab 1 | `Product Specification`. Icon `shopping_bag_24dp_1F1F1F_FILL0_wght400_GRAD0_opsz24.svg` (24 x 24, Nova file). Body: `content/main_tab_product_specification.html`. "📦 What's In the Box" is its 2nd paragraph, not a tab. |
| tab 2 | `Shipping & Returns`. Icon `delivery_truck_speed_24dp_1F1F1F_FILL0_wght400_GRAD0_opsz24.svg`. Body: `content/main_tab_shipping_returns.html`. `support@novacareus.com` stays as plain text, not a link. |

Not in this section on live:
- No badge above the title or on the media, and no visible sale badge.
- No price block (the prices are inside the offer).
- No variant picker, quantity selector or description.
- No dynamic checkout / Shop Pay button.
- No trust or payment icons.
- No delivery date, countdown or stock urgency.
- No pickup availability and no share button.

### 1.3 Bundle offer (US prices)
Do not use the numbers in `src/apps/offers/` (that capture is the CA market). Heading: `BUNDLE & SAVE`.

| tier | title | subtitle | badge | price | struck full price | gift rows: text, struck value, gift product |
|---|---|---|---|---|---|---|
| 1 | Buy 1 | Every Home Needs One | - | $59.99 | - | `+ FREE 1 Adult + Child Mask` $18.00 (adult-mask-child-mask); `+ FREE 2 Universal Guide Tube` $12.00 (universal-guide-tube) |
| 2 (preselected) | Buy 2 | Kitchen + Living Room | Most Popular | $119.98 | $139.96 | `+ FREE 2 NovaCare Pouch` $19.98 (novacare-emergency-access-pouch); `+ FREE 2 Adult + Child Mask` $36.00; `+ FREE 4 Universal Guide Tube` $24.00 |
| 3 | Buy 4 | Full Home Protection | Best Value | $239.96 | $279.92 | `+ FREE 4 NovaCare Pouch` $39.96; `+ FREE 4 Adult + Child Mask` $72.00; `+ FREE 8 Universal Guide Tube` $48.00 |

- Gift images (alts = product titles):
  - mask `3_dce23d91-1c71-43bc-be2b-8d600d1cd72f.jpg` ("Adult Mask + Child Mask")
  - tube `4_5ef28dc0-5448-4942-9bf4-5db4b2d2cdba.jpg` ("Universal Guide Tube")
  - pouch `NovaCareEmergencyAccessPouch.jpg` ("NovaCare Emergency Access Pouch")
- Price = tier quantity x first-variant price ($59.99; Nova variant 1PCS, 5999 cents).
- Full price = quantity x $59.99 + the values of gifts flagged "in full price" (only the pouch). It is hidden when equal to the price (Buy 1).
- Cart quantity of every gift = the tier quantity (1/2/4), although the tube text says twice that. This is reproduced from live and flagged in §8.

Checkbox upsells (both unchecked by default):

| title | subtitle | price | image | product |
|---|---|---|---|---|
| Protect Your Family Sooner | Priority 3–5 day shipping + free replacement if anything goes wrong. | $3.99 | `0dd25e5d-7641-4961-bf5a-b9510f3d33c9_afd8ae17-8754-4e3f-a9d4-c4f3d7c1988f_1.png` | express-shipping-protection |
| NovaCare Emergency Access Pouch | - | $9.99 | `NovaCareEmergencyAccessPouch.jpg` | novacare-emergency-access-pouch |

Rewards heading `🎁 Unlock Your FREE Gifts`. Cards:

| card | title | pill | unlocked from | image | product |
|---|---|---|---|---|---|
| 1 | Lifetime Warranty | `FREE` + struck `$49.99` | Buy 1 | `1_0ef1b788-42ab-4aa8-922e-718a3c81e296.jpg` | free-2-years-warranty |
| 2 | Free shipping | `FREE` + struck `$3.99` | Buy 2 | live uses Kaching's own truck picture (not reusable), so draw our own truck icon | - |
| 3 | Surprise Gift for Your Loved One | `FREE` | Buy 4 | none on live (empty box), so use our gift icon | - |

- Locked titles: `Buy 2 to unlock`, `Buy 4 to unlock`.
- Savings line: `You're saving {amount} on this order`, where amount is $79.99 (Buy 1), $129.97 (Buy 2) or $209.95 (Buy 4).

### 1.4 Links
- Gift-row images in the selected tier link to the gift product. Live uses `/products/<handle>?variant=…`; ours uses `/products/<handle>`.
- Nothing else in the offer is a link.
- Title and images: no link.
- Rating: no link on live. Ours links to `#reviews` (CONTRACTS).
- There are no `novacareus.com` links in this section.

## 2. Layout
- Section background #FFFFFF. All tabs closed.
- Total height: **1555.2 px at 1440** (live doc y 202.3–1757.5, below the 162 px header group) and **1938.6 px at 390** (doc y 150.6–2089.2).
- The info column sets the height at both widths.
- The info column is block flow, so margins collapse. The gaps below are the visible ones.

### 2.1 Desktop 1440 (x from the page left, y from the section top)
- Padding 36 top / 36 bottom. Page-width container: max 1400 with 50 px side padding, so content spans x 70–1370 (1300).
- Two columns with no grid gap:
  - Media column: 55% = 715 (x 70–785).
  - Info column: 45% = 585 with padding-left 50, so the content is 535 wide (x 835–1370). max-width 600 is not reached.
- Both columns are `position: sticky; top: 30px`. The info column is taller, so the gallery stays pinned 30 px under the viewport top while the info column scrolls. At scrollY 800 the gallery top measured 30 in the viewport, so the live header was not covering it. If Nova's header stays visible on scroll, add its height to the offset.

| element | x, y, w, h | gap to previous |
|---|---|---|
| gallery viewer | 70, 36, 715, 715 | - |
| thumbnail row | 70, 751, 715, 130.4 | padding-top 5. Arrows 44 x 44 at x 70 and x 741, vertically centred on the thumbs. Thumb list x 114–741 (627), padding 5, gap 10. 5 thumbs of 115.4 x 115.4. |
| title | 835, 36, 535, 96 | 2 lines |
| rating | 835, 132, 535, 33.1 | 0 |
| image | 835, 180.1, 535, 73.9 | 15 |
| bundle offer | 835, 269, 535, 1017 | 15 |
| Add to cart | 835, 1296, 535, 49 | 10 |
| tab 1 | 835, 1369, 535, 55.6 | 24 |
| tab 2 | 835, 1448.6, 535, 55.6 | 24, then 15 below, then the 36 padding |

Offer, internal positions (y from the offer top; desktop):

| part | y | height | notes |
|---|---|---|---|
| heading | 0 | 18.2 | margin-bottom 10 |
| tier container | 28.2 | 609.5 | bars at y 31.4 (h 158), 195.9 (h 215, selected), 417.4 (h 217); margin 3.25 0, so 6.5 between bars |
| upsell container | 637.7 | 145.8 | rows at 640.9 and 712.2 (h 68 each) |
| rewards | 789.9 | 175 | heading 28, gap 10.5, cards 136.5 tall: 3 x 174 wide at x 835 / 1015.5 / 1196, gap 6.5 |
| savings | 971.4 | 45.6 | margin-top 6.5 |

### 2.2 Mobile 390
- Padding 0 top / 16 bottom. Container side padding 15 (content 360).
- Gallery is full-bleed: 0, 0, 390, 390 (margin 0 -15), radius 0, no thumbnails.
- The info column has padding-top 15.

| element | x, y, w, h |
|---|---|
| title | 15, 405, 360, 103.4 (3 lines) |
| rating | 15, 508.3, 360, 28.8 |
| image | 15, 552.1, 360, 49.7 |
| bundle offer | 15, 616.8, 360, 1072.5 |
| Add to cart | 15, 1699.4, 360, 49 |
| tab 1 | 15, 1772.4, 360, 55.6 |
| tab 2 | 15, 1852, 360, 55.6, then 15 + 16 to the end (1938.6) |

Offer on mobile (y from the offer top):
- Tiers: same as desktop (28.2, h 609.5; bars 158/215/217).
- Upsells: 637.7, h 181.7. Row 1 is 103.9 (the subtitle wraps); row 2 is 68.
- Rewards: 825.9, h 194.6. Cards are 115.7 x 156.1 (titles wrap to 2 lines), gap 6.5.
- Savings: 1026.9, h 45.6.

### 2.3 Tablet 750–989
Not measured. Proposal:
- Stack like mobile, with the page-width padding from the global tokens.
- Use the desktop-style gallery: thumbnails, radius 12.
- Use two columns from 990.

## 3. Typography
All text is Poppins from the Shopify font library: `poppins_n4` (400), `poppins_n5` (500), `poppins_n7` (700). The offer badge is the only exception: it uses the generic system `sans-serif`.

| element | desktop | mobile | other |
|---|---|---|---|
| title h1 | 700 39px / 48px | 700 28px / 34.46px | ls 0.78px, #121212, left |
| rating label | 400 18.4px / 33.12px | 400 16px / 28.8px | ls 0.96 (0.9 mobile), rgba(18,18,18,.9), margin-left 2.3 (2). Stars 18.4 (16) with gaps 2.3 (2); filled #FFCC00, empty #ECECEC. Row margin-bottom 9. |
| offer heading | 700 13px / 18.2px | same | #000, centred, 2px lines rgba(31,79,122,.3) both sides, gap 8 |
| tier title, tier price | 700 17px / 23.8px | same | #000 |
| tier subtitle, struck full price | 400 13px / 18.2px | same | #555; full price line-through |
| tier badge | 700 12px / 12px, system sans-serif | same | #FFF on #1F4F7A |
| gift row text | 700 13px / 18.2px | same | #000 (unselected tier), #FFF (selected tier) |
| gift row value | 400 12px / 16.8px, line-through | same | same colour as the row text |
| upsell title / subtitle / price | 700 13 / 400 13 / 700 17px (lh 1.4) | same | #000 / #555 / #000 |
| rewards heading | 700 20px / 28px | same | #000, centred |
| reward title | 500 14px / 19.6px | same | #000; locked #555; centred |
| reward pill | 9px / 9px, weight 450 (use 500) | same | #000, nowrap; struck value line-through |
| savings text | 500 14px / 19.6px | same | #1B5933; amount #000 |
| Add to cart | 700 19px / 22.8px | same | ls 1px, #FFF |
| tab heading (h2) | 700 18.2px / 22.4px | same | ls 0.78, #121212 |
| tab body | 400 14px / 25.2px | same | ls 0.96 (0.9), rgba(18,18,18,.9), paragraph gap 14 |
| sticky title (h4) | 700 19px / 23.38px | 700 15px / 18.46px | ls 0.78, #121212 |
| sticky price | 700 22px / 24.2px | 700 20px / 22px | ls 1, #1F4F7A |
| sticky button | 700 19px | 700 15px | #FFF |

## 4. Behaviour

### 4.1 Gallery: desktop (and 750+)
- **Viewer**
  - One slide visible. Horizontal track with `scroll-snap-type: x mandatory`, smooth scrolling and a hidden scrollbar.
  - Slide gap 40 (seen only mid-scroll). Slide radius 12, bg #FFF, image `object-fit: cover`.
  - The first image is eager with high fetch priority; the rest are lazy.
  - Images fade in: opacity .4s cubic-bezier(.25,.46,.45,.94).
  - No arrows or dots on the viewer.
- **Thumbnail strip**
  - prev/next buttons 44 x 44, transparent, with a 10 x 6 chevron (#121212) rotated ±90°.
  - Disabled arrow: rgba(18,18,18,.3), cursor not-allowed. Hover: the chevron scales to 1.1.
  - Thumbs have radius 12 and are images with `object-fit: cover`.
  - Active thumb: `box-shadow: 0 0 0 1px #121212` and `aria-current="true"`. Thumb hover: opacity .7.
  - The strip scroll-snaps. next/prev scroll it smoothly by 3 thumbs (376 px). scrollWidth is 1630 for 13 media. prev is disabled at the start and next at the end.
- **Thumb click**: the viewer smooth-scrolls to that media (~700 ms) and the thumb becomes active. The strip does not move.
  - Proposal: when the viewer is scrolled another way (trackpad), also update the active thumb and scroll it into view (`nearest`).
- **Video thumb**: the poster plus a 30 x 30 white circle badge (1px rgba(18,18,18,.1) border) with a 12 px play icon, 4 px from the top-right corner.
- **Zoom / lightbox**: none on live. The cursor is default and clicking an image does nothing. Do not build one.
- Crops: `main_gallery_desktop`, `main_thumbs_hover_desktop`, `main_thumbs_after_next_desktop`, `main_thumbs_end_desktop`, `main_gallery_thumb3_desktop`.

### 4.2 Gallery: mobile (<750)
- **Slides**: full-bleed 390 x 390, radius 0, gap 0. Native swipe with snap, one slide per swipe.
- **Arrows**
  - 30 x 30 circles, bg #121212, with an 18 px white chevron.
  - Placed left/right 10, vertically centred (top 50%, translateY(-50%)).
  - Opacity .7; .3 when disabled (first/last slide). A tap scrolls ±390.
- **Dots**
  - A centred row overlaid on the bottom of the image: row height 30, padding 0 3.
  - 13 buttons with a 20 x 20 hit area.
  - Inactive dot: 6 px #121212, opacity .5. Active dot: 9 px, opacity 1.
  - Tapping a dot goes to that slide.
- No thumbnails and no counter.
- Crops: `main_gallery_mobile`, `main_gallery_slide2_mobile`, `main_gallery_last_mobile`.

### 4.3 Video slide
- **Idle**: the poster (cover) with a centred 50 px circle in #1F4F7A (accent) holding a 25 px white play triangle. The whole slide is the click target.
- **Click**: plays inline, unmuted, without native controls. The overlay is hidden while playing.
- Live has no pause UI. Proposal:
  - A click toggles pause and shows the overlay again.
  - Pause when the slide leaves view.
- Use HLS where it plays natively, otherwise the MP4.
- Crops: `main_video_poster_*`, `main_video_playing_*`.

### 4.4 Bundle offer (crops: `main_offer_buy1_*`, `main_offer_buy2_*` = default, `main_offer_buy4_*`, `main_offer_upsell_checked_*`, `main_offer_upsell_row_checked_*`; `data/_zoom_badge.png`, `data/_zoom_radio.png`)

**Tier bars**
- Each whole bar is one radio option.
- Radius 8. Transition about .2s.

| state | background | inset ring |
|---|---|---|
| unselected | #EFF3F6 | 1px rgba(31,79,122,.3) |
| unselected, hover | #EFF3F6 | 2px, same colour |
| selected | #FFF | 2px #1F4F7A |

**Bar header**
- Padding 6.5 14.75.
- Inner row: min-height 55, radio 20 x 20, gap 18, then the content.
- Content: title over subtitle on the left; price over struck full price on the right; gap 8.
- If the bar has a badge, the inner row also gets margin 7 0, so the header is 82 tall instead of 68.

**Radio**
- 20 x 20 circle with a 3px white border.
- Unselected: white fill, outer ring `0 0 0 2px rgba(31,79,122,.3)`.
- Selected: #1F4F7A fill, ring `0 0 0 2px #1F4F7A`. This looks like a dot, a white gap, then a ring.

**Badge** ("Most Popular", "Best Value")
- Absolute: top -8, right 8. The wrapper has 8 px side margins, so the tab ends 16 px from the bar's right edge.
- Tab: 92 x 24 and 76.7 x 24, padding 6 8, radius 0 0 5 5, bg #1F4F7A.
- 8 x 8 triangular ears on both upper sides, in the badge colour, so it looks like a tab folded over the top edge.
- z-index 3. Shown in every state.

**Gift rows** (below the header; 1px dividers show the bar background)

| bar state | row height | padding | margin | background / text | last row |
|---|---|---|---|---|---|
| unselected | 44 | 7 14.75 7 8 | 0 1 | #BCCAD7 / #000 | radius 0 0 7 7, margin-bottom 1 |
| selected | 43 | 7 13.75 6 7 | 0 2 | #1F4F7A / #FFF | radius 0 0 6 6, margin-bottom 2 |

- Row content: image 30 x 30 (radius 4), gap 8.25, text; struck value on the right.
- Resulting bar heights:
  - Buy 1: 158 unselected, 157 selected.
  - Buy 2 / Buy 4: 217 unselected, 215 selected.

**Selecting a tier**
- Click anywhere on the bar, or use the arrow keys (radio group in a fieldset; the heading is the legend).
- On change, update:
  - the hidden form quantity
  - the gift rows' colours
  - the rewards' lock state
  - the savings amount
  - the sticky price, when set to `selection`
- The Add to cart label does not change.

**Upsells**
- Rows look like unselected bars. Checked: white with a 2px #1F4F7A ring.
- Padding 6.5 14.75. Row: checkbox, gap 10, image, text, price.
  - Checkbox: 24 x 24 square, white, 2px border rgba(31,79,122,.3).
  - Checked checkbox: border #1F4F7A plus a 14 x 10 check (stroke #1F4F7A, width 2).
  - Image: 50 x 50, radius 4.
  - Text column: title over subtitle. Price on the right.
- Clicking the row toggles it.
- Checking an upsell does not change the savings line.

**Rewards**
- Heading, then 3 equal columns with gap 6.5.
- Card: padding 6.5, radius 8, vertical flex with gap 3.9. It holds a 100-tall image box (image 100 x 100, `contain`, centred) and the title.
- Unlocked card: white with a 2px #1F4F7A ring.
- Locked card:
  - #EFF3F6 with a 1px rgba(31,79,122,.3) ring.
  - The image box shows a 100 x 100 lock drawing in #667085 (draw our own).
  - Title "Buy N to unlock" in #555. Cursor pointer.
  - Proposal: clicking a locked card selects the tier that unlocks it.
- Pill: absolute, top -8, centred; bg #DDE5EB, radius 8, padding 5.2, gap 3.25. Contents: `FREE` and the struck value.
- What each tier unlocks:
  - Buy 1: warranty.
  - Buy 2: warranty and shipping.
  - Buy 4: all three.

**Savings line**
- Margin-top 6.5, bg #F5FCF7, 1px #457757 border, radius 8, padding 12 16. Left-aligned flex, gap 8.
- Contents: a 16.8 px check-circle icon (stroke #1C5632), then the text. Height 45.6.
- Amount = (full price − price) + the values of shown tier gifts not counted in the full price + the values of unlocked rewards with `in_savings`.
- Shipping and upsells are excluded.
- The formula is checked against live: $79.99, $129.97, $209.95. It also matches fire-guard: $75.98 − $59.98 + $49.99 = $65.99.

### 4.5 Add to cart
- **Box**: 535 x 49 (360 x 49 on mobile), radius 8, padding 0 30, centred label.
- **Look**: a 2px inset #1F4F7A ring, plus a #1F4F7A fill layer (inset 0, radius 6, behind the label).
- **Hover**:
  - The fill layer shrinks horizontally from the centre: `scaleX(0)`, transform .3s.
  - The white underneath shows and the label turns #1F4F7A (color .3s). The ring stays, so the button ends up outlined.
  - No hover on touch. No idle animation.
  - This is NOT the global arrow-slide button hover (see `tokens.json`).
- **States**:
  - Proposal: disabled with a spinner while adding.
  - Sold out: disabled with the label "Sold out" (not observed live).
- Crops: `main_atc_*`, `main_atc_hover_*`.

### 4.6 Collapsible tabs
- `<details>`, closed by default. Tabs open independently.
- **Closed**: 55.6 tall (summary 53.6 + 2px border-bottom rgba(18,18,18,.12)). No top border. margin-top 24.
- **Summary**
  - Padding 12.5 0, flex.
  - Contents: icon image 28.6 x 28.6, gap 9.75, then the title.
  - Title: max-width calc(100% − 50px).
  - Caret on the right: an 18 x 18 box (margin-right 5) holding a 10 x 6 caret in #121212.
  - The caret rotates 180° when open (.4s ease-in-out).
- **Open/close**: animate the content height (grid rows 0fr to 1fr, .4s ease-in-out).
- **Content**: padding 0 10 10.
- **Open heights**:
  - Product Specification: 381.8 (desktop and mobile).
  - Shipping & Returns: 393.0 desktop, 443.4 mobile.
- Crops: `main_accordion1_open_*`, `main_accordion2_open_*`.

### 4.7 Sticky add to cart (crops: `main_sticky_atc_*`, `main_sticky_atc_viewport_*`)
- **Bar**
  - Fixed to the bottom, full width.
  - bg #FFF, `box-shadow: 0 -1px 10px rgba(0,0,0,.2)`. Above the page content, below drawers and modals.
  - Hidden state: `translateY(100%)`. The bar is 72.25 tall on desktop, 85.4 on mobile. Transition: transform .15s ease-in-out.
- **When it shows**
  - It appears once the main Add to cart button has scrolled out above the viewport.
  - Live probes: still hidden at scrollY 1448 (button bottom 99 px into the viewport); shown at 1557 (button 10 px above the top).
  - It stays shown down to the page bottom.
  - Proposal: hide it again when scrolling back up over the button.
- **Desktop layout**
  - Padding 10 0. Page-width container (x 70–1370), flex space-between, gap 15.
  - Left: image 52 x 52 (the first gallery media).
  - Middle: title (the displayed title) over the price.
    - The price is the selected variant's unit price, `$59.99`, even while Buy 2 is selected.
  - Right: button 175.9 x 52.25, padding 0 28.5, with the same fill and hover as the main button.
- **Mobile layout**
  - Padding 10 0 15. Container padding 0 15, gap 10. No image.
  - Button 116.2 x 41.25, padding 0 10.
- **Button action**: the live sticky button is `type=button` and was not clicked during measurement. Ours submits the main product form through the same bundle flow.
- With `sticky_atc_variant_select` on, show a variant `<select>` between the text and the button (visor). Changing it changes the main form's variant and selects the tier with that `variant_position`, if there is one.

### 4.8 Liquid error (remove)
- **What it says**: "Liquid error (snippets/price line 119): Computation results in '-Infinity'" followed by the `%` sign.
- **Where it is**: in the sticky bar's price block. It sits inside the hidden sale badge (`span.badge.price__badge-sale`, `display:none` → `span.badge__percentage-saved`). Path: `sticky-atc__price` > `.price` > hidden sale badge.
- It is in the HTML and the DOM but never visible.
- It also occurs on the fire-guard, adult-mask-child-mask and christmas pages.
- **Cause**: a percent-saved calculation that divides by a zero compare-at price.
- **Fix**: our price snippet computes the percentage only when `compare_at_price > price`, and renders no badge otherwise.

## 5. Implementation proposal

### 5.1 Type
- `sections/main-product.liquid`. Schema: INDEX.md §B (`content/main-product.schema.json`).
- Pieces: INDEX.md §C. The section, snippets and assets belong to the product agent (CONTRACTS). The image, video, price and stars snippets come from core; `review-badge` comes from reviews.
- Classes `nc-…`, breakpoints 750/990, CSS variables from CONVENTIONS.

### 5.2 Rendering rules
- **`only_handles`**
  - Comma-separated handles, trimmed. Blank means every product.
  - A block whose list does not contain `product.handle` is skipped.
  - On `title` the list only limits the override; the title itself always renders.
- **Gallery**: the media blocks that apply, in block order. If none apply, use `product.media`.
  - Alt fallback chain: block alt → image alt → displayed title.
  - A single media item: no thumbnails, arrows or dots.
- **Info column**: every other block, in order.
- **`bundle_offer`**
  - It collects the `bundle_tier`, `bundle_upsell` and `bundle_reward` blocks that follow it, up to the next block of another type. Those data blocks render nothing on their own.
  - Skip the offer if it does not apply or the product has no available variant.
  - While an offer renders:
    - `price` and `variant_picker` blocks with `hide_when_offer` are hidden.
    - The quantity selector is never shown.
- **Products from other handles** are looked up with `all_products[handle]`:
  - A gift row, reward or upsell whose product does not exist (or is unavailable) is hidden and left out of the full price and savings. Rewards without a handle always show.
  - On Nova today all of them are missing, so only the tiers, the free-shipping card and the surprise-gift card show. They appear tomorrow automatically, once the products exist (CONVENTIONS).
- **Prices**: always computed from variants with `money`, never typed in.
  - The tier price follows `price_mode`.
  - Full price = units x first-variant price + gift values flagged "in full price". It is shown only when greater than the price.
- **No JS**: the form posts the preselected tier's variant and quantity.

### 5.3 Add-to-cart flow
`<nc-product-form>` plus `<nc-bundle-offer>`, following CONTRACTS:
1. Build the main line: the tier variant (`variant_position`, or the selected / first available variant) x the tier quantity, with property `_nc_bundle` = tier title.
2. If `add_gifts_to_cart` is on, add one line per shown gift of the selected tier and per unlocked reward that has a product:
   - first available variant x the gift quantity
   - properties `_nc_gift` = "1" and `_nc_bundle` = tier title
3. Add each checked upsell: first available variant x 1, no properties.
4. Send all lines in a single `POST /cart/add.js` with `items`.
5. Safety check: `GET /cart.js`. Any `_nc_gift` line with `final_line_price > 0` (the admin Buy X get Y discount is missing) is set to 0 with `/cart/change.js`, and a console warning is logged. Customers are never charged for "FREE" items.
6. Then:
   - If `skip_cart` is on, go to `routes.root_url + 'checkout'` (live behaviour).
   - Otherwise dispatch `nc:cart:updated` and `nc:cart:open`.
7. On error, show the message under the button with `role="alert"`.

Products without an offer follow `buy_buttons.after_add`.

### 5.4 Instance JSON
`templates/product.json`, section `main`. It also exists as `content/main_instance.json` (pretty-printed).

```json
{
 "main": {
  "type": "main-product",
  "settings": {"media_width": "55", "column_gap": 50, "info_max_width": 600, "sticky_columns": true, "sticky_top": 30, "padding_top": 36, "padding_bottom": 36, "padding_top_mobile": 0, "padding_bottom_mobile": 16, "media_radius": 12, "show_thumbnails": true, "thumbnails_per_view": 5, "mobile_full_bleed": true, "mobile_arrows": true, "mobile_dots": true, "sticky_atc": true, "sticky_atc_image": true, "sticky_atc_variant_select": false, "sticky_atc_price": "unit"},
  "blocks": {
   "media_1": {"type": "media_image", "settings": {"image": "shopify://shop_images/Product_Hero_Image_2.jpg", "alt": "NovaCare anti-choking device with a clear face mask attached, shown on a white background with promotional text reading 'World's First One Button Anti-Choking Device' and 'Engineered in Germany'.", "only_handles": "novacare-anti-choking-device"}},
   "media_2": {"type": "media_image", "settings": {"image": "shopify://shop_images/vs_0919906b-0bd2-4761-8ef2-c049daa32795.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_3": {"type": "media_image", "settings": {"image": "shopify://shop_images/vs_2_33a8ed43-6440-479f-8c5e-d98acc001bbb.png", "alt": "Medical alert message about brain damage and ambulance response time on a black background.", "only_handles": "novacare-anti-choking-device"}},
   "media_4": {"type": "media_image", "settings": {"image": "shopify://shop_images/vs_3_c81717f7-c5c9-45cc-8142-a66a77dc9fb7.png", "alt": "Child using a NovaCare device in a living room with text about its quick use.", "only_handles": "novacare-anti-choking-device"}},
   "media_5": {"type": "media_video", "settings": {"video_url": "https://cdn.shopify.com/videos/c/vp/354b43f57ab74285adb91d4b52d1fc8c/354b43f57ab74285adb91d4b52d1fc8c.HD-1080p-2.5Mbps-104727762.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/354b43f57ab74285adb91d4b52d1fc8c/354b43f57ab74285adb91d4b52d1fc8c.m3u8", "video_poster": "shopify://shop_images/8520a9148d8e49dfb2a1a836118dbe38.thumbnail.0000000000.jpg", "alt": "", "autoplay": false, "loop": false, "muted": false, "controls": false, "only_handles": "novacare-anti-choking-device"}},
   "media_6": {"type": "media_image", "settings": {"image": "shopify://shop_images/vs_eaedb05e-094e-41b7-b898-6b14bb83349c.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_7": {"type": "media_image", "settings": {"image": "shopify://shop_images/CERTIFIED_BY_BV_2.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_8": {"type": "media_image", "settings": {"image": "shopify://shop_images/CERTIFIED_BY_BV.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_9": {"type": "media_image", "settings": {"image": "shopify://shop_images/vs_2_1.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_10": {"type": "media_image", "settings": {"image": "shopify://shop_images/vs_3_1.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_11": {"type": "media_image", "settings": {"image": "shopify://shop_images/NovaCare_Festive_Product_Collection_71d27dd6-03cb-495f-8573-6cdfd5be6329.jpg", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_12": {"type": "media_image", "settings": {"image": "shopify://shop_images/Storage_f8f925ff-10c6-4ff1-b307-96cc6764bea7.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "media_13": {"type": "media_image", "settings": {"image": "shopify://shop_images/doctor_review_1_60066fff-8d84-4404-84a1-a715c91e7c5c.png", "alt": "", "only_handles": "novacare-anti-choking-device"}},
   "title": {"type": "title", "settings": {"title_override": "NovaCare™ One-Button Anti-Choking Device", "only_handles": "novacare-anti-choking-device", "size_desktop": 39, "size_mobile": 28}},
   "rating": {"type": "rating", "settings": {}},
   "promo_image": {"type": "image", "settings": {"image": "shopify://shop_images/ChatGPT_Image_Jun_1_2026_11_49_23_PM.jpg", "alt": "Buy now, pay later: 0% interest installments with Shop Pay", "width": 100, "margin_top": 15, "margin_bottom": 15, "only_handles": ""}},
   "offer": {"type": "bundle_offer", "settings": {"only_handles": "novacare-anti-choking-device", "title": "BUNDLE & SAVE", "title_lines": true, "preselected_tier": 2, "add_gifts_to_cart": true, "skip_cart": true, "show_rewards": true, "rewards_title": "🎁 Unlock Your FREE Gifts", "show_savings": true, "savings_text": "You're saving [amount] on this order", "savings_icon": "check", "color_accent": "#1F4F7A", "border_opacity": 30, "color_bar": "#EFF3F6", "color_bar_selected": "#FFFFFF", "color_title": "#000000", "color_subtitle": "#555555", "color_badge": "#1F4F7A", "color_badge_text": "#FFFFFF", "color_gift": "#BCCAD7", "color_gift_text": "#000000", "color_gift_selected": "#1F4F7A", "color_gift_selected_text": "#FFFFFF", "color_pill": "#DDE5EB", "color_lock": "#667085", "color_savings_bg": "#F5FCF7", "color_savings_border": "#457757", "color_savings_text": "#1B5933", "color_savings_icon": "#1C5632"}},
   "tier_1": {"type": "bundle_tier", "settings": {"title": "Buy 1", "subtitle": "Every Home Needs One", "badge": "", "quantity": 1, "variant_position": 0, "price_mode": "multiply", "percent_off": 0, "gift_1_text": "+ FREE 1 Adult + Child Mask", "gift_1_image": "shopify://shop_images/3_dce23d91-1c71-43bc-be2b-8d600d1cd72f.jpg", "gift_1_handle": "adult-mask-child-mask", "gift_1_qty": 1, "gift_1_value_cents": 1800, "gift_1_in_full_price": false, "gift_2_text": "+ FREE 2 Universal Guide Tube", "gift_2_image": "shopify://shop_images/4_5ef28dc0-5448-4942-9bf4-5db4b2d2cdba.jpg", "gift_2_handle": "universal-guide-tube", "gift_2_qty": 1, "gift_2_value_cents": 1200, "gift_2_in_full_price": false}},
   "tier_2": {"type": "bundle_tier", "settings": {"title": "Buy 2", "subtitle": "Kitchen + Living Room", "badge": "Most Popular", "quantity": 2, "variant_position": 0, "price_mode": "multiply", "percent_off": 0, "gift_1_text": "+ FREE 2 NovaCare Pouch", "gift_1_image": "shopify://shop_images/NovaCareEmergencyAccessPouch.jpg", "gift_1_handle": "novacare-emergency-access-pouch", "gift_1_qty": 2, "gift_1_value_cents": 1998, "gift_1_in_full_price": true, "gift_2_text": "+ FREE 2 Adult + Child Mask", "gift_2_image": "shopify://shop_images/3_dce23d91-1c71-43bc-be2b-8d600d1cd72f.jpg", "gift_2_handle": "adult-mask-child-mask", "gift_2_qty": 2, "gift_2_value_cents": 3600, "gift_2_in_full_price": false, "gift_3_text": "+ FREE 4 Universal Guide Tube", "gift_3_image": "shopify://shop_images/4_5ef28dc0-5448-4942-9bf4-5db4b2d2cdba.jpg", "gift_3_handle": "universal-guide-tube", "gift_3_qty": 2, "gift_3_value_cents": 2400, "gift_3_in_full_price": false}},
   "tier_3": {"type": "bundle_tier", "settings": {"title": "Buy 4", "subtitle": "Full Home Protection", "badge": "Best Value", "quantity": 4, "variant_position": 0, "price_mode": "multiply", "percent_off": 0, "gift_1_text": "+ FREE 4 NovaCare Pouch", "gift_1_image": "shopify://shop_images/NovaCareEmergencyAccessPouch.jpg", "gift_1_handle": "novacare-emergency-access-pouch", "gift_1_qty": 4, "gift_1_value_cents": 3996, "gift_1_in_full_price": true, "gift_2_text": "+ FREE 4 Adult + Child Mask", "gift_2_image": "shopify://shop_images/3_dce23d91-1c71-43bc-be2b-8d600d1cd72f.jpg", "gift_2_handle": "adult-mask-child-mask", "gift_2_qty": 4, "gift_2_value_cents": 7200, "gift_2_in_full_price": false, "gift_3_text": "+ FREE 8 Universal Guide Tube", "gift_3_image": "shopify://shop_images/4_5ef28dc0-5448-4942-9bf4-5db4b2d2cdba.jpg", "gift_3_handle": "universal-guide-tube", "gift_3_qty": 4, "gift_3_value_cents": 4800, "gift_3_in_full_price": false}},
   "upsell_1": {"type": "bundle_upsell", "settings": {"handle": "express-shipping-protection", "title": "Protect Your Family Sooner", "subtitle": "Priority 3–5 day shipping + free replacement if anything goes wrong.", "image": "shopify://shop_images/0dd25e5d-7641-4961-bf5a-b9510f3d33c9_afd8ae17-8754-4e3f-a9d4-c4f3d7c1988f_1.png", "preselected": false}},
   "upsell_2": {"type": "bundle_upsell", "settings": {"handle": "novacare-emergency-access-pouch", "title": "NovaCare Emergency Access Pouch", "subtitle": "", "image": "shopify://shop_images/NovaCareEmergencyAccessPouch.jpg", "preselected": false}},
   "reward_1": {"type": "bundle_reward", "settings": {"title": "Lifetime Warranty", "locked_title": "Buy [quantity] to unlock", "image": "shopify://shop_images/1_0ef1b788-42ab-4aa8-922e-718a3c81e296.jpg", "icon": "shield", "label": "FREE", "value_cents": 4999, "unlock_tier": 1, "handle": "free-2-years-warranty", "in_savings": true}},
   "reward_2": {"type": "bundle_reward", "settings": {"title": "Free shipping", "locked_title": "Buy [quantity] to unlock", "icon": "truck", "label": "FREE", "value_cents": 399, "unlock_tier": 2, "handle": "", "in_savings": false}},
   "reward_3": {"type": "bundle_reward", "settings": {"title": "Surprise Gift for Your Loved One", "locked_title": "Buy [quantity] to unlock", "icon": "gift", "label": "FREE", "unlock_tier": 3, "handle": "", "in_savings": false}},
   "buy_buttons": {"type": "buy_buttons", "settings": {"label": "", "show_price": false, "uppercase": false, "show_quantity": false, "after_add": "drawer", "hover": "collapse"}},
   "tab_spec": {"type": "collapsible_tab", "settings": {"heading": "Product Specification", "icon_image": "shopify://shop_images/shopping_bag_24dp_1F1F1F_FILL0_wght400_GRAD0_opsz24.svg", "icon": "bag", "content": "<p>📏 Device<br>📐 Height: 16 cm / 6.3 in<br>🌀 Suction: 40 kPa<br>🔋 No batteries, no expiry — always ready<br>🧪 BPA-free medical-grade plastic<br>♻️ Fully reusable</p><p>📦 What's In the Box<br>🔵 1× Anti-Choking Device<br>🧑 1× Adult Mask<br>🧒 1× Child Mask<br>➖ 2× Universal Guide Tube<br>📖 1× Instruction Manual</p>", "open": false, "only_handles": "novacare-anti-choking-device", "style": "theme"}},
   "tab_shipping": {"type": "collapsible_tab", "settings": {"heading": "Shipping & Returns", "icon_image": "shopify://shop_images/delivery_truck_speed_24dp_1F1F1F_FILL0_wght400_GRAD0_opsz24.svg", "icon": "truck", "content": "<p>🚚 <strong>Shipping:</strong><br>Orders are processed within 2 business days. Most orders are delivered within 10 business days, depending on your location. Once shipped, you'll receive a tracking number to follow your order.<br><br>↩️<strong> Returns:</strong><br>We offer a 90-day return policy from the date of delivery. If you're not satisfied for any reason, simply contact us and we'll help you with the return or refund.<br><br>📩 Questions? Contact us:<br>support@novacareus.com</p>", "open": false, "only_handles": "", "style": "theme"}}
  },
  "block_order": ["media_1", "media_2", "media_3", "media_4", "media_5", "media_6", "media_7", "media_8", "media_9", "media_10", "media_11", "media_12", "media_13", "title", "rating", "promo_image", "offer", "tier_1", "tier_2", "tier_3", "upsell_1", "upsell_2", "reward_1", "reward_2", "reward_3", "buy_buttons", "tab_spec", "tab_shipping"]
 }
}
```

Notes:
- The free-shipping and surprise-gift cards have no product, so they are display-only:
  - Free shipping needs an admin free-shipping discount for 2+ units (task #3).
  - The surprise gift is fulfilled by the merchant.
- Tier-gift and warranty lines become free only through admin Buy X get Y discounts (task #3). Until then the safety check in §5.3 removes them.

## 6. Other live products on this section type (so the type stays generic)

**`novacare-fire-guard`** (`product.fire-guard.json`)
- Section height: desktop 1150.5, mobile 1520.3. Crops `shots/other_novacare-fire-guard_desktop.png`, `shots/other_novacare-fire-guard_mobile.png`.
- No price block. Rating `(3,543 Reviews)` (hard-coded).
- Offer heading `BUY MORE - SAVE MORE` (US):

| tier | subtitle | badge | price | struck |
|---|---|---|---|---|
| `Buy 1` | `Every Home Needs One` | - | $37.99 | - |
| `Buy 2` (preselected) | `Panel + Kitchen` | Most Popular | $59.98 | $75.98 |
| `BUY 4` | `Full Home Protection` | Best Value | $89.96 | $151.96 |

- The tier prices are below the unit price, so they need `price_mode` `percent_off` or `fixed_total` plus an admin discount.
- Red colours: accent, badge and button #CA2424; light pink bars.
- Upsell `Express Shipping Protection` / `Priority dispatch + lost/damage coverage included`, $3.99.
- Rewards heading `🎁 Our gift to your peace of mind`: Lifetime Warranty and Free shipping.
- Savings $65.99 with an arrow icon.
- Tabs: Product Specification (bold labels) and Shipping & Returns.
- 9 media, with thumbnails.
- Verbatim text: `data/tree_novacare-fire-guard.txt`.

**`adult-mask-child-mask`** (`product.accessory.json`)
- Section height: desktop 787, mobile 769.6.
- No offer, so the price block shows: $18.00, 700 ~25px #1F4F7A, ls .06em.
- The Shop Pay line "0% APR Pay over time for orders over $35.00 with shop" needs `payment_terms`, which is not allowed. Use the `note` setting or drop it.
- Rating `(1,522 Reviews)`.
- 1 media, so no thumbnails, arrows or dots.
- Add to cart, plus one tab: Shipping & Returns.

**`novacare-2-in-1-day-night-anti-glare-visor`** (`product.visor.json` and `sections/visor-*.liquid`, templates agent)
- Section height: desktop 1534.6. The mobile capture was blocked (proxy errors, then HTTP 429).
- **Colours**: dark custom colours: bg #0B0B0B, text #C9CED6, title #FFF, accent #FFC629.
- **Price**: $36.99 in yellow, with payment terms. Set `hide_when_offer` to false.
- **Custom liquid**: `content/visor_custom_liquid_checks.html`, `_protect_label.html`, `_trust.html`, `_eta.html` (ETA = today + 12 business days).
- **Offer**: dark style.

  | tier | subtitle | badge | price | struck |
  |---|---|---|---|---|
  | `1 Visor` | `Clear vision, day & night` | - | $36.99 | - |
  | `2 Visors` (preselected) | `Driver + passenger covered` | MOST POPULAR | $59.99 | $73.98 |
  | `3 Visors` | `Every car in the family` | BEST VALUE | $74.99 | $110.97 |

  - These map to the real variants: tiers with `variant_position` 1/2/3, `quantity` 1, `units` 1/2/3.
  - Rewards: Warranty and Free shipping. No savings line.
- **Button**: `ADD TO CART — $59.99`, i.e. `uppercase` and `show_price`, yellow.
- **Tabs**: 4 tabs with `style: custom`:
  - Shipping
  - What's In The Box
  - How To Use
  - 90-Day Money-Back Guarantee

  Their styling:
  - border 2px #2E2E2E, #FFC629 on hover/open
  - header and content bg #161616
  - icon #FFC629
  - summary padding 12 10, content padding 10
- **Variants**: the main-form picker is hidden. The sticky bar has a variant dropdown with:
  - "1 Visor"
  - "2 Visors (Most Popular – driver + passenger)"
  - "3 Visors (Best Value – one for every car)"
- 10 media.

**`christmas-gift-service-🎁`** (default template)
- On live it shows the anti-choking offer (with wrong prices), the spec tab and the hard-coded rating.
- On Nova the `only_handles` guards leave it with:
  - its own media
  - its own title
  - the rating, if it has reviews
  - the price (no offer, so it is not hidden)
  - the button
  - Shipping & Returns
  - the promo image

## 7. Reference crops (`shots/`)

| crop | what it shows |
|---|---|
| `main_desktop.png`, `main_mobile.png` | whole section |
| `main_gallery_*`, `main_thumbs_*`, `main_video_*` | gallery |
| `main_info_*` | info column |
| `main_offer_buy1_*`, `main_offer_buy2_*`, `main_offer_buy4_*` | each tier selected |
| `main_offer_upsell_checked_*`, `main_offer_upsell_row_checked_*` | upsell checked |
| `main_atc_*`, `main_atc_hover_*` | button |
| `main_accordion1_open_*`, `main_accordion2_open_*` | tabs open |
| `main_sticky_atc_*`, `main_sticky_atc_viewport_*` | sticky bar |
| `other_<handle>_desktop.png` / `_mobile.png` | other products (the visor has no mobile crop) |

## 8. Fixes / intended differences from live
1. Remove the hidden Liquid error (§4.8).
2. Show the real rating: 884 reviews, average 4.7, instead of the hard-coded 4.4 / "(5,241 Reviews)". The other pages' hard-coded counts (3,543 and 1,522) go too.
3. Fill empty alts with the displayed title, and give the promo image a real alt.
4. Use our own icons for free shipping, the lock and the surprise gift. Live's surprise-gift card has an empty image; the Kaching assets are not reused.
5. Add handle guards so other products on the default template (christmas gift) no longer show the anti-choking offer and spec.
6. Never charge for gifts (safety check, §5.3). Hide gift, upsell and reward items whose product does not exist yet.
7. Optional: `sticky_atc_price: selection`, so the bar shows the selected bundle total ($119.98) instead of the unit price ($59.99).
8. The rating links to `#reviews` (it is not a link on live). The video click toggles pause.
9. Use US prices. The offers capture in `src/apps/offers/` is CA.
10. Ask the merchant: the tube gift text says "2 / 4 / 8" while the cart quantity is 1 / 2 / 4 (reproduced as on live).
