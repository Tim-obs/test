# image_with_text_JGrtJc - Hero ("The World's First One-Button Anti-Choking Device")

- Home position: 1st template section (directly under the header group). Live doc y: 162 (desktop), 65 (mobile).
- Live type: image_with_text. Proposed type: `image-with-text` (schema in INDEX.md section A).
- Reference: `shots/image_with_text_JGrtJc_desktop.png` (1440 x 722), `shots/image_with_text_JGrtJc_mobile.png` (390 x 688).
  Button hover: `shots/states/hero_button_desktop_normal.png` / `_hover.png`.
- Source markup: `../../inventory/home/image_with_text_JGrtJc.html`.

## 1. Content (verbatim)
| element | value |
|---|---|
| heading (inline richtext) | `<strong>The World's First One-Button Anti-Choking Device</strong>` |
| text (richtext) | `<p>Press once. Clear the airway. Save a life — even when you're alone.</p>` (em dash U+2014) |
| button | label `Protect My Family Now`, link `/products/novacare-anti-choking-device` (live pointed to /products/novacare-one-button-anti-choking-device) |
| image | `shopify://shop_images/Product_Hero_Image_2.jpg` = https://cdn.shopify.com/s/files/1/0868/9988/4268/files/Product_Hero_Image_2.jpg - 1080 x 1080 (1:1). (live file Product_Hero_Image_2.png 1500 x 1500) |
| image alt | `NovaCare anti-choking device with a clear face mask attached, shown on a white background with promotional text reading 'World's First One Button Anti-Choking Device' and 'Engineered in Germany'.` |

## 2. Layout
Section background #FFFFFF. No border/shadow. Total height: **722px @1440**, **688.4px @390**.

### Desktop 1440 (boxes [x, y, w, h] relative to section)
- Section padding 36 top / 36 bottom. Page-width container: content box 1300 wide at x=70 (max-width 1400 incl. 50px side padding, 20px side margin).
- Grid: 2 equal columns, no gap: media [70,36,650,650], text column [720,36,650,650]. Media on the LEFT.
- Media: aspect 1:1 (adapt to image), radius 12px, overflow hidden, object-fit cover.
- Text box: padding 60 top / 0 right / 70 bottom / 70 left (left = side facing the media), background = section bg, flex column, content vertically centred, left aligned.
  - heading [790,214.4,580,144] (3 lines), margin-bottom 15
  - text [790,388.4,527,25.2] (1 line), margin 15 top / 15 bottom
  - button [790,448.6,267.7,49], margin-top 20
  - Vertical centring check: content height 283.2 inside 520 (650-60-70) -> top offset 118.4.

### Mobile 390
- Section padding 0 top / 16 bottom, container side padding 15 -> content width 360.
- Stack: media first [15,0,360,360] (radius 12), then text box [15,360,360,312.4]: padding 20 top / 20 bottom / 0 sides, everything CENTRED.
  - heading [15,380,360,108] (3 lines x 36)
  - text y=518, h=50.4 (2 lines), centred
  - button [61.1,603.4,267.7,49] (centred, not full width)

## 3. Typography (font: Poppins, Shopify handles poppins_n4 / n7 / n9)
| element | desktop | mobile | other |
|---|---|---|---|
| heading (`h1` scale) | 39px / 48px | 29.25px / 36px | `<strong>` part: weight 900, colour #1F4F7A; letter-spacing 0.78px; no transform |
| text p | 14px / 25.2px (1.8) | 14px / 25.2px | weight 400, colour rgba(18,18,18,0.9), letter-spacing 0.96px desktop / 0.9px mobile |
| button label | 16px / 19.2px, weight 700 | same | letter-spacing 1px, colour #FFFFFF |

## 4. Behaviour
- Reveal: the whole grid (media + text) starts at opacity 0 + filter blur(1px) and transitions to opacity 1 / blur(0) in 0.65s with 0.15s delay when the section enters the viewport. On the hero this happens immediately on load (section already in view).
- Primary button (shared `button` snippet, see INDEX "Shared components"): 49px high, padding 0 30px, bg #1F4F7A, radius 8px, inner ring = pseudo element inset 2px, radius 6px, `box-shadow: 0 0 0 2px #1F4F7A`.
  Hover (pointer devices only, >=750px): width grows by 30px to the right (padding-right 30 -> 60; label stays put); a white arrow (clip-path `polygon(0% 32%, 70% 32%, 70% 0%, 100% 50%, 70% 100%, 70% 68%, 0% 68%)`, 2em x 0.65em = 32 x 10.39px) slides in from beyond the right edge (translateX 62px -> 16px from its rest box anchored right:30px) and ends 14px from the right edge; ring 2px -> 3px. Transition 0.3s ease-in-out (ring 0.1s). Focus-visible: same as hover + outline.
- Image: eager + fetchpriority high (LCP of the home page).

## 5. Implementation
Type `image-with-text` (INDEX A). Instance:
```json
"image_with_text_JGrtJc": {
  "type": "image-with-text",
  "blocks": {
    "heading": { "type": "heading", "settings": {
      "heading": "<strong>The World's First One-Button Anti-Choking Device</strong>",
      "heading_size": "h1", "heading_color": "", "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": false, "effect": "none" } },
    "text": { "type": "text", "settings": {
      "text": "<p>Press once. Clear the airway. Save a life — even when you're alone.</p>",
      "text_size": 14, "text_size_mobile": 14, "font": "body", "text_color": "", "strong_color": "", "em_color": "" } },
    "button": { "type": "button", "settings": {
      "label": "Protect My Family Now", "link": "/products/novacare-anti-choking-device", "style": "primary", "large_text": false } }
  },
  "block_order": ["heading", "text", "button"],
  "settings": {
    "media_type": "image",
    "image": "shopify://shop_images/Product_Hero_Image_2.jpg",
    "image_alt": "NovaCare anti-choking device with a clear face mask attached, shown on a white background with promotional text reading 'World's First One Button Anti-Choking Device' and 'Engineered in Germany'.",
    "media_ratio": "adapt", "media_radius": 12, "media_position": "left", "mobile_media_position": "top",
    "content_vertical_alignment": "middle", "content_alignment": "left", "content_alignment_mobile": "center",
    "content_padding_top": 60, "content_padding_bottom": 70, "content_padding_inner": 70, "content_padding_outer": 0,
    "content_padding_mobile_y": 20, "content_padding_mobile_x": 0, "content_background": "",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 36, "padding_bottom": 36, "padding_top_mobile": 0, "padding_bottom_mobile": 16,
    "image_loading": "eager", "reveal": true
  }
}
```

## 6. Issues / fixes
- Live used a 1500px PNG; Nova file is a 1080px JPG (enough for the 650px slot at 1.5x; at 2x desktop the browser upsamples slightly - acceptable).
- Main-product link must use the Nova handle (done above).
