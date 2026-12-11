# image_slider_WGfmQJ - "The Brain Starts Dying in 4 Minutes" (5 autoplay video cards)

Live: product page (template `product`, live key `template--28546836693225__image_slider_WGfmQJ`), first section after the
main product section. Build with **`image-slider`** (home INDEX B + additions in this folder's INDEX section 3.B).
Shots: `shots/image_slider_WGfmQJ_desktop.png`, `shots/image_slider_WGfmQJ_mobile.png`;
state after 2 "next" clicks (slide 3 ended, play button visible): `shots/states/image_slider_WGfmQJ_end_desktop.png` / `_mobile.png`.

## 1. Content (verbatim)
- Section heading (inline richtext, h3 size): `<strong>The Brain Starts Dying in 4 Minutes.</strong> <em>Do You Know What To Do?</em>`
  (keep ONE space between `</strong>` and `<em>`: the strong is inline-block, without the space the words touch).
- 5 slides, video only (no title/text/link). All: autoplay, muted, playsinline, no controls, `preload="metadata"`, square 1:1.

| # | Nova mp4 (`video_url`) | Nova HLS (`video_hls_url`) | poster (`video_poster`) | loop | aria-label (new, live has none) |
|---|---|---|---|---|---|
| 1 | https://cdn.shopify.com/videos/c/vp/57727b81b63a48c4acecfedcfc4c8892/57727b81b63a48c4acecfedcfc4c8892.HD-720p-1.6Mbps-104727763.mp4 (720x720; 1080p and 480p also exist, live plays 1080p) | .../57727b81b63a48c4acecfedcfc4c8892/57727b81b63a48c4acecfedcfc4c8892.m3u8 | shopify://shop_images/27f8bc310f5a4277a22536cd625ce66b.thumbnail.0000000000.jpg | yes | Home camera footage: a child chokes while a parent rushes to help |
| 2 | https://cdn.shopify.com/videos/c/vp/615f482e63534710a9298cdf4aa94d7f/615f482e63534710a9298cdf4aa94d7f.SD-480p-0.9Mbps-104727764.mp4 (480x480, only rendition) | - | shopify://shop_images/e7178e2ceeb64724bd4e577c73d4479e.thumbnail.0000000000.jpg | yes | Home camera footage: an adult chokes at the dinner table |
| 3 | https://cdn.shopify.com/videos/c/vp/02246ea63afc4d2ba75c221125e10175/02246ea63afc4d2ba75c221125e10175.SD-480p-0.9Mbps-104727765.mp4 (480x480) | .../02246ea63afc4d2ba75c221125e10175/02246ea63afc4d2ba75c221125e10175.m3u8 | shopify://shop_images/a4a57f9afc09468ab113a469d38a57a9.thumbnail.0000000000.jpg | **no** (8.6 s, plays once) | A parent tries to clear a baby's airway |
| 4 | https://cdn.shopify.com/videos/c/vp/13da9fc328404385acb14bbcf35dc72a/13da9fc328404385acb14bbcf35dc72a.HD-720p-1.6Mbps-104727767.mp4 (720x720; live 1080p) | .../13da9fc328404385acb14bbcf35dc72a/13da9fc328404385acb14bbcf35dc72a.m3u8 | shopify://shop_images/c1c377b0846a45df9c3d12d86f818d7b.thumbnail.0000000000.jpg | yes | Choking emergency caught on camera |
| 5 | https://cdn.shopify.com/videos/c/vp/a893e6ee9b964ef9b600b6ceee170f0f/a893e6ee9b964ef9b600b6ceee170f0f.SD-480p-0.9Mbps-104727768.mp4 (480x480) | .../a893e6ee9b964ef9b600b6ceee170f0f/a893e6ee9b964ef9b600b6ceee170f0f.m3u8 | shopify://shop_images/67597f2040a6463793f506dce153d7fb.thumbnail.0000000000.jpg | yes | An older man eating alone at his kitchen table |

(HLS base = `https://cdn.shopify.com/videos/c/vp/`.) Posters are the live preview frames uploaded to Nova Files (image_map.json).

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 2037.5, **h 507.5** | y 2354.2, **h 275.6** |
| background | #ffffff (scheme white, no gradient) | same |
| padding top / bottom | 0 / 0 | 0 / 0 |
| container | page-width: max 1400, side padding 50 -> content 1300 | side padding 15 -> track 360 (NOT full width) |
| heading box | 1300 x 28.8 (1 line), margin-bottom **30** | 360 x 81.6 (3 lines), margin-bottom **20** |
| slides per view / gap | 3 / 28 -> slide 414.67 x 414.67 | 2 / 12 -> slide 174 x 174 |
| slide radius / description box | 0 / none | 0 / none |
| dots row | 34px under the track (18x18 buttons), 3 dots | hidden |
| arrows | inside, 10px from the track edges, 30x30, centre at (track 414.7 + dots 34) / 2 = 224.3px from the track top | inside, 10px from the track edges, centred on the track (centre 87px) |
| height check | 28.8 + 30 + 414.7 + 34 = 507.5 | 81.6 + 20 + 174 = 275.6 |

Video element fills the square slide (`object-fit: cover`; live uses contain, identical for 1:1 sources). Hidden play button: 50x50 circle #1F4F7A, white triangle.

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| heading (h2 tag, h3 scale, centred) | Poppins 23.4px / 28.8px, letter-spacing 0.78px | 22.1px / 27.2px, 0.78px |
| `<strong>` | weight 900 (poppins_n9), #01396E, inline-block | same |
| `<em>` | weight 700 (heading weight), #FF0000, **not italic** (`em_italic: false`) | same |

## 4. Behaviour
- Slider = `<nc-slider>` transform mode (home C1): per move 1 slide (desktop step 442.66px = 414.66 + 28; mobile 186px = 174 + 12),
  400 ms cubic-bezier(0.25, 1, 0.5, 1); no loop, stop at the ends (desktop 3 positions, mobile 4); no autoplay; drag/swipe.
- Arrows (style solid): bg #121212, white 18x18 chevron; opacity 0.7, hover 0.9, disabled 0.3 + `disabled` (prev disabled at start, next at the end).
- Dots (desktop only): active 9px circle opacity 1, inactive 6px opacity 0.5, `aria-label` "Go to slide n".
- Videos: autoplay muted loop (slide 3 no loop) as soon as the slide is visible; sources of slides that are not visible yet are NOT
  loaded (live: slides 4-5 get their `src` only when they scroll into the track). When a non-looping video ends (slide 3) it stays
  on its last frame and the play button (opacity 0 -> 1) appears; clicking it replays (still muted). Live keeps off-screen videos
  playing; pausing them while out of view (C5) is fine.
- Reveal (C3): heading and each slide fade from opacity 0 + blur(1px), 0.65 s, stagger 150 ms (slides 0.15/0.30/0.45/0.60/0.75 s).
- a11y: region "carousel", slides "n of 5", arrows "Previous slide"/"Next slide", videos get `aria-label` from `image_alt`.

## 5. Implementation (`image-slider`)
Uses home schema B. Additions needed (INDEX 3.B): heading margin-bottom 20 on mobile; autoplay slide videos show the play button
when paused/ended; lazy video sources per slide; `image_alt` doubles as the video `aria-label`.

```json
"image_slider_WGfmQJ": {
  "type": "image-slider",
  "blocks": {
    "slide_1": { "type": "slide", "settings": { "image_alt": "Home camera footage: a child chokes while a parent rushes to help", "video_url": "https://cdn.shopify.com/videos/c/vp/57727b81b63a48c4acecfedcfc4c8892/57727b81b63a48c4acecfedcfc4c8892.HD-720p-1.6Mbps-104727763.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/57727b81b63a48c4acecfedcfc4c8892/57727b81b63a48c4acecfedcfc4c8892.m3u8", "video_poster": "shopify://shop_images/27f8bc310f5a4277a22536cd625ce66b.thumbnail.0000000000.jpg", "video_autoplay": true, "video_muted": true, "video_loop": true, "video_play_button": true, "title": "", "text": "" } },
    "slide_2": { "type": "slide", "settings": { "image_alt": "Home camera footage: an adult chokes at the dinner table", "video_url": "https://cdn.shopify.com/videos/c/vp/615f482e63534710a9298cdf4aa94d7f/615f482e63534710a9298cdf4aa94d7f.SD-480p-0.9Mbps-104727764.mp4", "video_hls_url": "", "video_poster": "shopify://shop_images/e7178e2ceeb64724bd4e577c73d4479e.thumbnail.0000000000.jpg", "video_autoplay": true, "video_muted": true, "video_loop": true, "video_play_button": true, "title": "", "text": "" } },
    "slide_3": { "type": "slide", "settings": { "image_alt": "A parent tries to clear a baby's airway", "video_url": "https://cdn.shopify.com/videos/c/vp/02246ea63afc4d2ba75c221125e10175/02246ea63afc4d2ba75c221125e10175.SD-480p-0.9Mbps-104727765.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/02246ea63afc4d2ba75c221125e10175/02246ea63afc4d2ba75c221125e10175.m3u8", "video_poster": "shopify://shop_images/a4a57f9afc09468ab113a469d38a57a9.thumbnail.0000000000.jpg", "video_autoplay": true, "video_muted": true, "video_loop": false, "video_play_button": true, "title": "", "text": "" } },
    "slide_4": { "type": "slide", "settings": { "image_alt": "Choking emergency caught on camera", "video_url": "https://cdn.shopify.com/videos/c/vp/13da9fc328404385acb14bbcf35dc72a/13da9fc328404385acb14bbcf35dc72a.HD-720p-1.6Mbps-104727767.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/13da9fc328404385acb14bbcf35dc72a/13da9fc328404385acb14bbcf35dc72a.m3u8", "video_poster": "shopify://shop_images/c1c377b0846a45df9c3d12d86f818d7b.thumbnail.0000000000.jpg", "video_autoplay": true, "video_muted": true, "video_loop": true, "video_play_button": true, "title": "", "text": "" } },
    "slide_5": { "type": "slide", "settings": { "image_alt": "An older man eating alone at his kitchen table", "video_url": "https://cdn.shopify.com/videos/c/vp/a893e6ee9b964ef9b600b6ceee170f0f/a893e6ee9b964ef9b600b6ceee170f0f.SD-480p-0.9Mbps-104727768.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/a893e6ee9b964ef9b600b6ceee170f0f/a893e6ee9b964ef9b600b6ceee170f0f.m3u8", "video_poster": "shopify://shop_images/67597f2040a6463793f506dce153d7fb.thumbnail.0000000000.jpg", "video_autoplay": true, "video_muted": true, "video_loop": true, "video_play_button": true, "title": "", "text": "" } }
  },
  "block_order": ["slide_1", "slide_2", "slide_3", "slide_4", "slide_5"],
  "settings": {
    "heading": "<strong>The Brain Starts Dying in 4 Minutes.</strong> <em>Do You Know What To Do?</em>",
    "heading_size": "h3", "heading_alignment": "center",
    "heading_color": "", "highlight_color": "#01396e", "highlight_2_color": "#ff0000", "em_italic": false,
    "slides_desktop": 3, "slides_mobile": 2, "gap_desktop": 28, "gap_mobile": 12, "peek_mobile": 0, "full_width_mobile": false,
    "slide_ratio": "square", "slide_ratio_custom": 100, "slide_radius": 0,
    "show_arrows_desktop": true, "show_arrows_mobile": true, "show_dots_desktop": true, "show_dots_mobile": false,
    "autoplay": false, "autoplay_speed": 5, "loop": false, "adaptive_height_mobile": true,
    "desc_background": "#f3f3f3", "desc_alignment": "center",
    "background_color": "#ffffff", "background_gradient": "", "text_color": "#121212",
    "padding_top": 0, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0,
    "reveal": true
  }
}
```

## 6. Notes / fixes
- Slides 1 and 4 use the 720p renditions (414px / 174px slots; live streams 1080p). Switch to the 1080p URLs above (`HD-1080p-2.5Mbps`) if sharper retina output is wanted.
- Videos had no accessible name on live -> `aria-label` from `image_alt` (texts above, written from the poster frames).
- Desktop arrows are shown although only 3 positions exist - live behaviour, kept.
