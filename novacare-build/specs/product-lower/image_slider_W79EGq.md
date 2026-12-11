# image_slider_W79EGq - "Hear it From Real Users" 9:16 click-to-play videos

Live: product page, after custom_liquid_QfLXf9. Build with **`image-slider`** (home INDEX B + INDEX 3.B).
Shots: `shots/image_slider_W79EGq_desktop.png`, `shots/image_slider_W79EGq_mobile.png`;
first video playing: `shots/states/image_slider_W79EGq_playing_desktop.png` / `_mobile.png`.

## 1. Content (verbatim)
No heading. 5 slides, video only, ratio 9:16 (177.62%). Each: click-to-play WITH SOUND, loop, playsinline, no controls,
`preload="metadata"`, poster, centred play button.

| # | Nova mp4 1080p (`video_url`, 606x1080) | Nova HLS (`video_hls_url`) | poster (`video_poster`) | aria-label (new) |
|---|---|---|---|---|
| 1 | https://cdn.shopify.com/videos/c/vp/33402151ed0a4468b7bec7a822649192/33402151ed0a4468b7bec7a822649192.HD-1080p-2.5Mbps-104727771.mp4 | https://cdn.shopify.com/videos/c/vp/33402151ed0a4468b7bec7a822649192/33402151ed0a4468b7bec7a822649192.m3u8 | shopify://shop_images/b55cefc503254334801ca34801ba893e.thumbnail.0000000000.jpg | A doctor explains how NovaCare works |
| 2 | https://cdn.shopify.com/videos/c/vp/34674a9e9d6c4119b7528078a4e94816/34674a9e9d6c4119b7528078a4e94816.HD-1080p-2.5Mbps-104727772.mp4 | https://cdn.shopify.com/videos/c/vp/34674a9e9d6c4119b7528078a4e94816/34674a9e9d6c4119b7528078a4e94816.m3u8 | shopify://shop_images/e59e83edc69f4cadb1240b164089e424.thumbnail.0000000000.jpg | A doctor shows NovaCare with the adult and child masks |
| 3 | https://cdn.shopify.com/videos/c/vp/2b4d047af8564d1b9a29bffe7e19bcee/2b4d047af8564d1b9a29bffe7e19bcee.HD-1080p-2.5Mbps-104727773.mp4 | https://cdn.shopify.com/videos/c/vp/2b4d047af8564d1b9a29bffe7e19bcee/2b4d047af8564d1b9a29bffe7e19bcee.m3u8 | shopify://shop_images/a3aa7be2a87f494885de8530ba4bb244.thumbnail.0000000000.jpg | A parent's video review at home |
| 4 | https://cdn.shopify.com/videos/c/vp/4e15f2e95cbc49679c50c0f538bc7d4a/4e15f2e95cbc49679c50c0f538bc7d4a.HD-1080p-2.5Mbps-104727774.mp4 | https://cdn.shopify.com/videos/c/vp/4e15f2e95cbc49679c50c0f538bc7d4a/4e15f2e95cbc49679c50c0f538bc7d4a.m3u8 | shopify://shop_images/4ecf712c540d4f88838dbe41444c5f0f.thumbnail.0000000000.jpg | A nurse demonstrates the NovaCare device |
| 5 | https://cdn.shopify.com/videos/c/vp/e7f6152a0bfb464eb4e839094942103d/e7f6152a0bfb464eb4e839094942103d.HD-1080p-2.5Mbps-104727775.mp4 | https://cdn.shopify.com/videos/c/vp/e7f6152a0bfb464eb4e839094942103d/e7f6152a0bfb464eb4e839094942103d.m3u8 | shopify://shop_images/d238cd0fba134de5a3c181e97805103b.thumbnail.0000000000.jpg | A nurse shows how to use NovaCare |
720p (404x720) and 480p (270x480) renditions exist for all five (`HD-720p-1.6Mbps-1047277NN.mp4`, `SD-480p-0.9Mbps-1047277NN.mp4`, same NN).
Live streams them via HLS (270x480 delivered at this size).

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 3657.7, **h 810.5** | y 3463.8, **h 339** |
| background | **#FFFFFF** (see note 1) | #FFFFFF |
| padding top / bottom | 0 / 40 | 0 / 30 |
| container | page-width content 1300 | track 360 (side padding 15) |
| slides per view / gap | 3 / 28 -> slide 414.67 x 736.5 | 2 / 12 -> slide 174 x 309.06 |
| play button | 50 x 50 circle #1F4F7A, white triangle, centred in the slide | same |
| arrows | **hidden** | inside, 10px from the track edges (x 25 and 335), centred on the track |
| dots | under the track, row 34px, 3 dots | hidden |
| check | 736.5 + 34 + 40 = 810.5 | 309 + 30 = 339 |

## 3. Typography
None (no text).

## 4. Behaviour (measured)
- Slider: `<nc-slider>` transform, per move 1 (desktop 442.66px, mobile 186px), 400 ms cubic-bezier(0.25,1,0.5,1), no loop, no autoplay; swipe/drag.
- Video (C5 `click` mode): click anywhere on the video -> plays **unmuted** (volume 1), play circle opacity 0 instantly, no controls;
  click again -> pauses, circle back to opacity 1. Moving the slider (dot or arrow) pauses a playing video (verified: paused after a dot click).
  Recommended (C5): also pause when scrolled out of view.
- Arrows (mobile): solid #121212, opacity 0.7 / hover 0.9 / disabled 0.3. Dots (desktop): as in WGfmQJ.
- Reveal (C3): slides stagger 150 ms.

## 5. Implementation (`image-slider`)
```json
"image_slider_W79EGq": {
  "type": "image-slider",
  "blocks": {
    "slide_1": { "type": "slide", "settings": { "image_alt": "A doctor explains how NovaCare works", "video_url": "https://cdn.shopify.com/videos/c/vp/33402151ed0a4468b7bec7a822649192/33402151ed0a4468b7bec7a822649192.HD-1080p-2.5Mbps-104727771.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/33402151ed0a4468b7bec7a822649192/33402151ed0a4468b7bec7a822649192.m3u8", "video_poster": "shopify://shop_images/b55cefc503254334801ca34801ba893e.thumbnail.0000000000.jpg", "video_autoplay": false, "video_muted": false, "video_loop": true, "video_play_button": true, "title": "", "text": "" } },
    "slide_2": { "type": "slide", "settings": { "image_alt": "A doctor shows NovaCare with the adult and child masks", "video_url": "https://cdn.shopify.com/videos/c/vp/34674a9e9d6c4119b7528078a4e94816/34674a9e9d6c4119b7528078a4e94816.HD-1080p-2.5Mbps-104727772.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/34674a9e9d6c4119b7528078a4e94816/34674a9e9d6c4119b7528078a4e94816.m3u8", "video_poster": "shopify://shop_images/e59e83edc69f4cadb1240b164089e424.thumbnail.0000000000.jpg", "video_autoplay": false, "video_muted": false, "video_loop": true, "video_play_button": true, "title": "", "text": "" } },
    "slide_3": { "type": "slide", "settings": { "image_alt": "A parent's video review at home", "video_url": "https://cdn.shopify.com/videos/c/vp/2b4d047af8564d1b9a29bffe7e19bcee/2b4d047af8564d1b9a29bffe7e19bcee.HD-1080p-2.5Mbps-104727773.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/2b4d047af8564d1b9a29bffe7e19bcee/2b4d047af8564d1b9a29bffe7e19bcee.m3u8", "video_poster": "shopify://shop_images/a3aa7be2a87f494885de8530ba4bb244.thumbnail.0000000000.jpg", "video_autoplay": false, "video_muted": false, "video_loop": true, "video_play_button": true, "title": "", "text": "" } },
    "slide_4": { "type": "slide", "settings": { "image_alt": "A nurse demonstrates the NovaCare device", "video_url": "https://cdn.shopify.com/videos/c/vp/4e15f2e95cbc49679c50c0f538bc7d4a/4e15f2e95cbc49679c50c0f538bc7d4a.HD-1080p-2.5Mbps-104727774.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/4e15f2e95cbc49679c50c0f538bc7d4a/4e15f2e95cbc49679c50c0f538bc7d4a.m3u8", "video_poster": "shopify://shop_images/4ecf712c540d4f88838dbe41444c5f0f.thumbnail.0000000000.jpg", "video_autoplay": false, "video_muted": false, "video_loop": true, "video_play_button": true, "title": "", "text": "" } },
    "slide_5": { "type": "slide", "settings": { "image_alt": "A nurse shows how to use NovaCare", "video_url": "https://cdn.shopify.com/videos/c/vp/e7f6152a0bfb464eb4e839094942103d/e7f6152a0bfb464eb4e839094942103d.HD-1080p-2.5Mbps-104727775.mp4", "video_hls_url": "https://cdn.shopify.com/videos/c/vp/e7f6152a0bfb464eb4e839094942103d/e7f6152a0bfb464eb4e839094942103d.m3u8", "video_poster": "shopify://shop_images/d238cd0fba134de5a3c181e97805103b.thumbnail.0000000000.jpg", "video_autoplay": false, "video_muted": false, "video_loop": true, "video_play_button": true, "title": "", "text": "" } }
  },
  "block_order": ["slide_1", "slide_2", "slide_3", "slide_4", "slide_5"],
  "settings": {
    "heading": "", "heading_size": "h3", "heading_alignment": "center",
    "heading_color": "", "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": true,
    "slides_desktop": 3, "slides_mobile": 2, "gap_desktop": 28, "gap_mobile": 12, "peek_mobile": 0, "full_width_mobile": false,
    "slide_ratio": "story", "slide_ratio_custom": 177.62, "slide_radius": 0,
    "show_arrows_desktop": false, "show_arrows_mobile": true, "show_dots_desktop": true, "show_dots_mobile": false,
    "autoplay": false, "autoplay_speed": 5, "loop": false, "adaptive_height_mobile": true,
    "desc_background": "#f3f3f3", "desc_alignment": "center",
    "background_color": "#ffffff", "background_gradient": "", "text_color": "#121212",
    "padding_top": 0, "padding_bottom": 40, "padding_top_mobile": 0, "padding_bottom_mobile": 30,
    "reveal": true
  }
}
```

## 6. Notes / fixes
1. **Background is plain white on live** (pixel scan of the 1440 crop: every pixel at x=20 is 255,255,255; computed background-color white,
   no background-image). The light-blue gradient `linear-gradient(360deg, #fff, #e8eef4 4%, #e8eef4 87%)` exists in the section's colour
   settings but is not applied, so `background_gradient` stays blank. (This corrects the remark in the home INDEX B.)
2. Videos had no accessible names -> `aria-label` from `image_alt` (texts written from the poster frames).
