# image_with_text_8CQteV - "One Button. 3 Seconds. Airway Clear." (blue band, autoplay video right)

Live: product page, after section_divider_6XB8Bw. Build with **`image-with-text`** (home INDEX A + additions INDEX 3.A).
Shots: `shots/image_with_text_8CQteV_desktop.png`, `shots/image_with_text_8CQteV_mobile.png`.

## 1. Content (verbatim)
- Heading block (h1 scale overridden to 25px): `<strong>One Button. 3 Seconds. Airway Clear.</strong>`
- Text block (rich text): `<h5>No training. No thinking. Just press.</h5>`
- Media: video, autoplay + muted + loop + playsinline, NO play button, no controls, square.
  - mp4 1080x1080: https://cdn.shopify.com/videos/c/vp/541edea98cf24bd491b2fb9916cbe1e5/541edea98cf24bd491b2fb9916cbe1e5.HD-1080p-2.5Mbps-104727769.mp4
    (720p: `...HD-720p-1.6Mbps-104727769.mp4`, 480p: `...SD-480p-0.9Mbps-104727769.mp4`)
  - HLS: https://cdn.shopify.com/videos/c/vp/541edea98cf24bd491b2fb9916cbe1e5/541edea98cf24bd491b2fb9916cbe1e5.m3u8
  - poster: `shopify://shop_images/3d01098b9f36493d84374a8dff6a0610.thumbnail.0000000000.jpg`
    (= https://cdn.shopify.com/s/files/1/0868/9988/4268/files/3d01098b9f36493d84374a8dff6a0610.thumbnail.0000000000.jpg)
  - aria-label (new): "NovaCare mask pressed on a training manikin"

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 2684.8, **h 722** | y 2767.3, **h 542.3** |
| background | #1F4F7A (whole section, text box transparent on it) | #1F4F7A |
| padding top / bottom | 36 / 36 | 16 / 0 |
| container | page-width 1400, side padding 50 -> grid 1300 | side padding 15 -> 360 |
| grid | 2 x 650, no gap, **media RIGHT** (row-reverse) | stacked, media first |
| media | 650 x 650 (1:1), radius 12, overflow hidden, video `object-fit: cover` | 360 x 360, radius 12 |
| text box | 650 x 650, padding 60 / 70 / 70 / 70, content vertically centred, centred | 360 x 166.3, padding 20 / 0 |
| heading | 1 line, 508.4 x 27.5, margin-top 0, margin-bottom 0 | 2 lines, 55 high |
| text block | h5 with margins 28.22 above and below inside the block (block 77.2 high) | h5 margins 26.05 (block 71.3) |
| check | 36 + 650 + 36 = 722 | 16 + 360 + (20 + 55 + 71.3 + 20) = 542.3 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| heading (h2 tag) | Poppins **25px / 27.5px (1.1)**, letter-spacing 0.78px, centred | 25px / 27.5px |
| heading `<strong>` | 900, **#FAFBFC**, inline-block | same |
| text `<h5>` | Poppins 700, **16.9px / 20.8px**, letter-spacing 0.78px, #FFFFFF, margin 1.67em (28.22px) top+bottom | **15.6px / 19.2px**, margin 26.05px |

The 25px / 1.1 size comes from the merchant's section custom CSS on live (`h2 {font-size:25px; line-height:1.1; margin-bottom:0}`);
it is used on both breakpoints.

## 4. Behaviour
- Reveal (C3): the whole grid fades in (opacity 0 + blur 1px -> 1, 0.65 s, delay 0.15 s).
- Video (C5 `autoplay` mode): starts muted when in view, loops; no button; live keeps playing off-screen (pause when out of view is fine).
- No hover states.

## 5. Implementation (`image-with-text`)
Needs (INDEX 3.A): heading block `custom_size` / `custom_line_height`; rte headings in the text block keep their own margins
(h5 = 1.67em even as first/last child) and take the section text colour (white).

```json
"image_with_text_8CQteV": {
  "type": "image-with-text",
  "blocks": {
    "heading": { "type": "heading", "settings": { "heading": "<strong>One Button. 3 Seconds. Airway Clear.</strong>", "heading_size": "h1", "custom_size": 25, "custom_line_height": 110, "heading_color": "", "highlight_color": "#fafbfc", "highlight_2_color": "", "em_italic": true, "effect": "none", "margin_top": 15, "margin_bottom": 0 } },
    "text": { "type": "text", "settings": { "text": "<h5>No training. No thinking. Just press.</h5>", "text_size": 16, "text_size_mobile": 15, "font": "body", "text_color": "", "strong_color": "", "em_color": "", "margin_top": 0, "margin_bottom": 0 } }
  },
  "block_order": ["heading", "text"],
  "settings": {
    "media_type": "video",
    "image_alt": "NovaCare mask pressed on a training manikin",
    "video_url": "https://cdn.shopify.com/videos/c/vp/541edea98cf24bd491b2fb9916cbe1e5/541edea98cf24bd491b2fb9916cbe1e5.HD-1080p-2.5Mbps-104727769.mp4",
    "video_hls_url": "https://cdn.shopify.com/videos/c/vp/541edea98cf24bd491b2fb9916cbe1e5/541edea98cf24bd491b2fb9916cbe1e5.m3u8",
    "video_poster": "shopify://shop_images/3d01098b9f36493d84374a8dff6a0610.thumbnail.0000000000.jpg",
    "video_autoplay": true, "video_loop": true, "video_muted": true, "video_controls": false, "video_play_button": false, "play_button_size": 50,
    "media_ratio": "square", "media_ratio_custom": 100, "media_radius": 12,
    "media_position": "right", "mobile_media_position": "top",
    "content_vertical_alignment": "middle", "content_alignment": "center", "content_alignment_mobile": "center",
    "content_padding_top": 60, "content_padding_bottom": 70, "content_padding_inner": 70, "content_padding_outer": 70,
    "content_padding_mobile_y": 20, "content_padding_mobile_x": 0,
    "content_background": "",
    "background_color": "#1f4f7a", "text_color": "#ffffff",
    "padding_top": 36, "padding_bottom": 36, "padding_top_mobile": 16, "padding_bottom_mobile": 0,
    "image_loading": "lazy", "reveal": true
  }
}
```
Fallback if `custom_size` is not added: Shopify section `custom_css` in the template entry
`"custom_css": [".nc-iwt__heading { font-size: 25px; line-height: 1.1; }"]` (selector must match the builder's heading class).

## 6. Notes
- Core base.css: `.nc-rte > :first-child / :last-child` margins 0 and `.nc-rte h5 { margin: 1.33em 0 }` would collapse this block to
  20.8px and shift the text 14px / shrink mobile by 52px -> see INDEX "requests to core" (h5 margin 1.67em, keep heading margins)
  or add the section-scoped override described in INDEX 3.A.
- Mobile h5 must be 15.6px (core currently 13px - INDEX "requests to core").
