# image_with_text_a8Jjpe - Video + "Old methods require two hands. NovaCare only needs one button."

- Home position: 2nd template section. Live doc y: 884 (desktop), 753 (mobile).
- Live type: image_with_text (video media). Proposed type: `image-with-text` (INDEX A).
- Reference: `shots/image_with_text_a8Jjpe_desktop.png` (1440 x 1190.5), `shots/image_with_text_a8Jjpe_mobile.png` (390 x 823.4),
  playing state `shots/states/video_playing_desktop.png`.
- Source markup: `../../inventory/home/image_with_text_a8Jjpe.html`.

## 1. Content (verbatim)
| element | value |
|---|---|
| heading (inline richtext) | `<strong>Old methods require two hands. NovaCare only needs one button.</strong>` |
| video (Nova) | HLS `https://cdn.shopify.com/videos/c/vp/41baf49eb9a24b0ba122519d58d99d2e/41baf49eb9a24b0ba122519d58d99d2e.m3u8` |
| | MP4 1080p (606 x 1080) `https://cdn.shopify.com/videos/c/vp/41baf49eb9a24b0ba122519d58d99d2e/41baf49eb9a24b0ba122519d58d99d2e.HD-1080p-2.5Mbps-104727760.mp4` |
| | MP4 720p (404 x 720) `.../41baf49eb9a24b0ba122519d58d99d2e.HD-720p-1.6Mbps-104727760.mp4`; 480p (270 x 480) `.../41baf49eb9a24b0ba122519d58d99d2e.SD-480p-0.9Mbps-104727760.mp4` |
| | (live video id 1d56bd1f97954cc69f19f3baee391931 -> nova_videos.json entry) |
| poster | `shopify://shop_images/1d56bd1f97954cc69f19f3baee391931.thumbnail.0000000000.jpg` (1152 x 2048) - same frame the live page uses; fallback preview_url `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/preview_images/41baf49eb9a24b0ba122519d58d99d2e.thumbnail.0000000000.jpg?v=1796942257` (606 x 1080) |
| video flags (live) | autoplay NO, muted NO (plays with sound), loop YES, controls NO, playsinline YES, preload metadata, disablepictureinpicture |
| no text block, no button | |

## 2. Layout
Section bg #FFFFFF. Total height **1190.5px @1440**, **823.4px @390**.

### Desktop 1440 ([x,y,w,h] relative to section)
- Section padding 36 top / **0 bottom**. Container content 1300 at x=70.
- 2 columns, no gap: video box [70,36,650,1154.5] LEFT, text column [720,36,650,1154.5].
- Video box: padding-bottom ratio **177.62%** (650 x 1154.5), radius 12px, overflow hidden (live shows a 1px overflow sliver - clip it), video object-fit cover.
- Play button: the whole video box is a transparent `<button>` (padding 10, flex centre, z-index 1); centred circle 50 x 50 [370,588.3], bg #1F4F7A, radius 50%, white play icon 25 x 25 (path ~20 x 22, optically centred). No hover effect (measured identical).
- Text box: padding 60 top / 70 right / 70 bottom / 70 left (70 on BOTH sides here), content centred horizontally and vertically.
  - heading [790,536.3,510,144], 3 lines: "Old methods require" / "two hands. NovaCare" / "only needs one button."

### Mobile 390
- Section padding 0 / 0. Video first [15,0,360,639.4] (same 177.62% ratio, radius 12); circle centred at [170,294.7,50,50].
- Text box [15,639.4,360,184]: padding 20 top/bottom, 0 sides; heading LEFT aligned [15,659.4,360,144], 4 lines: "Old methods require" / "two hands. NovaCare" / "only needs one" / "button."

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| heading (`h1` scale) | 39px / 48px | 29.25px / 36px | Poppins 900 (strong), colour #1F4F7A, letter-spacing 0.78px |

## 4. Behaviour
- Video: shows poster; click/tap anywhere on the video toggles play/pause (with sound). Circle opacity 1 when paused, 0 while playing (instant, no transition). Loops. No controls, no autoplay, no lazy autoplay. Not measured: pausing when scrolled out of view (recommended: pause when out of view, keep position).
- Heading "blur words" effect: the heading text is split into one `<span>` per word (10 words). Initial state per word: opacity 0, filter blur(10px), transform translateY(-50px). When the heading is >=10% visible (IntersectionObserver, rootMargin -100px top/bottom), each word animates to opacity 1 / blur(0) / translateY(0) over 0.7s ease-out, word i starting at i x 0.2s (last word starts at 1.8s, all done at 2.5s). Runs once. With `prefers-reduced-motion`, show immediately.
- Section reveal (grid opacity 0 + blur(1px) -> 1 / 0 in 0.65s, delay 0.15s) runs in addition.

## 5. Implementation
Type `image-with-text` (INDEX A); heading block `effect: blur_words`. The `video` snippet needs a `play_button` mode (click-to-play with sound, toggle, circle hidden while playing) - see INDEX "Shared components".
```json
"image_with_text_a8Jjpe": {
  "type": "image-with-text",
  "blocks": {
    "heading": { "type": "heading", "settings": {
      "heading": "<strong>Old methods require two hands. NovaCare only needs one button.</strong>",
      "heading_size": "h1", "heading_color": "", "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": false, "effect": "blur_words" } }
  },
  "block_order": ["heading"],
  "settings": {
    "media_type": "video",
    "video_url": "https://cdn.shopify.com/videos/c/vp/41baf49eb9a24b0ba122519d58d99d2e/41baf49eb9a24b0ba122519d58d99d2e.HD-1080p-2.5Mbps-104727760.mp4",
    "video_hls_url": "https://cdn.shopify.com/videos/c/vp/41baf49eb9a24b0ba122519d58d99d2e/41baf49eb9a24b0ba122519d58d99d2e.m3u8",
    "video_poster": "shopify://shop_images/1d56bd1f97954cc69f19f3baee391931.thumbnail.0000000000.jpg",
    "video_autoplay": false, "video_loop": true, "video_muted": false, "video_controls": false,
    "video_play_button": true, "play_button_size": 50,
    "media_ratio": "custom", "media_ratio_custom": 177.62, "media_radius": 12,
    "media_position": "left", "mobile_media_position": "top",
    "content_vertical_alignment": "middle", "content_alignment": "center", "content_alignment_mobile": "left",
    "content_padding_top": 60, "content_padding_bottom": 70, "content_padding_inner": 70, "content_padding_outer": 70,
    "content_padding_mobile_y": 20, "content_padding_mobile_x": 0, "content_background": "",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 36, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0,
    "image_loading": "lazy", "reveal": true
  }
}
```

## 6. Issues / fixes
- Live video box shows a 1px overflow sliver below the rounded corner -> `overflow: hidden` + `display:block` on the video.
- Use HLS only where natively supported (Safari); elsewhere the 1080p MP4 (desktop slot 650 css px) / 720p (mobile 360 css px).
