# image_with_text_RKAUE4 - "It's 2026. One button is all it takes." (click-to-play video with sound)

Live: product page, after custom_liquid_hA9KRX. Build with **`image-with-text`** (home INDEX A + INDEX 3.A).
Shots: `shots/image_with_text_RKAUE4_desktop.png`, `shots/image_with_text_RKAUE4_mobile.png`;
playing: `shots/states/image_with_text_RKAUE4_playing_desktop.png` / `_mobile.png`.

## 1. Content (verbatim)
- Text block (rich text, colour #FF0000): `<h3><strong>It's 2026.<br/>One button is all it takes.</strong></h3>`
- Media: video, click-to-play WITH SOUND, loop, playsinline, no controls, `preload="metadata"`, centred play button.
  - mp4 (only rendition, 270x480): https://cdn.shopify.com/videos/c/vp/dc8b641acd4f497bad3954fccf0098af/dc8b641acd4f497bad3954fccf0098af.SD-480p-0.9Mbps-104727776.mp4
  - HLS: none on Nova (`video_hls_url` blank)
  - poster: `shopify://shop_images/a7df59e302844ab5a606246c6690978d.thumbnail.0000000000.jpg` (270x480)
  - aria-label (new): "NovaCare is safe for children - family living room demo"

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 4685.7, **h 715** | y 3894.4, **h 573.6** |
| background | #FFFFFF | #FFFFFF |
| padding top / bottom | 8 / 12 | 0 / 0 |
| grid | 2 x 650, media LEFT | stacked, media first |
| media | **fixed height 695** (650 x 695), radius 12, video `object-fit: cover` (9:16 source cropped) | **360 x 435**, radius 12 |
| text box | 650 x 695, padding 60/70/70/70, centred both ways, bg white | 360 x 138.6, padding 20 / 0 |
| h3 | 2 lines (57.6), margins 23.4 (1em) top+bottom kept | 2 lines (54.4), margins 22.1 |
| check | 8 + 695 + 12 = 715 | 435 + 20 + 22.1 + 54.4 + 22.1 + 20 = 573.6 |

Play button: 50x50 circle #1F4F7A, white triangle, centred on the media.

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| `<h3>` in the text block | Poppins 23.4px / 28.8px, letter-spacing 0.78px, centred, colour = block text colour **#FF0000** | 22.1px / 27.2px |
| `<strong>` | **900**, #FF0000 (inherits the block colour) | same |

## 4. Behaviour
- Video (C5 `click`): click -> plays unmuted (volume 1), button opacity 0 (instant); click again pauses, button back.
  Live does NOT pause when scrolled away (verified); C5 "pause when out of view" is an acceptable improvement.
- Reveal (C3): grid fades in, delay 0.15 s.

## 5. Implementation (`image-with-text`)
Needs (INDEX 3.A): `media_ratio: "large"` (fixed 695 / 435px height), rte headings take the text block colour and keep their
1em margins, `<strong>` inside rte headings = 900.

```json
"image_with_text_RKAUE4": {
  "type": "image-with-text",
  "blocks": {
    "text": { "type": "text", "settings": { "text": "<h3><strong>It's 2026.<br/>One button is all it takes.</strong></h3>", "text_size": 16, "text_size_mobile": 15, "font": "body", "text_color": "#ff0000", "strong_color": "", "em_color": "", "margin_top": 0, "margin_bottom": 0 } }
  },
  "block_order": ["text"],
  "settings": {
    "media_type": "video",
    "image_alt": "NovaCare is safe for children - family living room demo",
    "video_url": "https://cdn.shopify.com/videos/c/vp/dc8b641acd4f497bad3954fccf0098af/dc8b641acd4f497bad3954fccf0098af.SD-480p-0.9Mbps-104727776.mp4",
    "video_hls_url": "",
    "video_poster": "shopify://shop_images/a7df59e302844ab5a606246c6690978d.thumbnail.0000000000.jpg",
    "video_autoplay": false, "video_loop": true, "video_muted": false, "video_controls": false, "video_play_button": true, "play_button_size": 50,
    "media_ratio": "large", "media_ratio_custom": 100, "media_radius": 12,
    "media_position": "left", "mobile_media_position": "top",
    "content_vertical_alignment": "middle", "content_alignment": "center", "content_alignment_mobile": "center",
    "content_padding_top": 60, "content_padding_bottom": 70, "content_padding_inner": 70, "content_padding_outer": 70,
    "content_padding_mobile_y": 20, "content_padding_mobile_x": 0,
    "content_background": "#ffffff",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 8, "padding_bottom": 12, "padding_top_mobile": 0, "padding_bottom_mobile": 0,
    "image_loading": "lazy", "reveal": true
  }
}
```

## 6. Notes
- Only a 270x480 rendition exists on Nova (same as live): visibly soft in the 650x695 box (2.4x upscale). Recommend a
  higher-resolution upload later (merchant).
