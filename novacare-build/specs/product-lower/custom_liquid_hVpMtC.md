# custom_liquid_hVpMtC - Christmas gift set ("Some Gifts Last a Season. This One Could Save a Life.")

Live: product page (main product only), after the FAQ (custom_liquid_jpmd9G); the out-of-scope AI reviews section
17746812050cae0cb9 follows it. Merchant Custom Liquid. Build with **`custom-liquid`** (INDEX 3.I) with
**`content/custom_liquid_hVpMtC.html`**.
Shots: `shots/custom_liquid_hVpMtC_desktop.png`, `shots/custom_liquid_hVpMtC_mobile.png` (live Chrome: the video is an empty
150 px box, see fix 1); CTA hover: `shots/states/xmas_cta_hover_desktop.png`.

## 1. Content (verbatim)
- Label: "🎄 Christmas Edition"   Meta: "Limited Edition · Only 2,000 sets"
- Title (h2): "Some Gifts Last a Season. This One Could Save a Life."
- Card:
  - Video: live `https://cdn.shopify.com/videos/c/o/v/01fa6b69513e413184f17a63dc0e0503.mp4` (original HEVC upload of the old store).
    **Nova:** `https://cdn.shopify.com/videos/c/vp/3aee97deace645ec9f26043863f08856/3aee97deace645ec9f26043863f08856.HD-720p-1.6Mbps-104727777.mp4`
    (fallback `...SD-480p-0.9Mbps-104727777.mp4`), poster
    `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/preview_images/3aee97deace645ec9f26043863f08856.thumbnail.0000000000.jpg`
    (540 x 960); `autoplay muted loop playsinline`, no controls, preload metadata; 9:16. In the theme (qa-platform,
    R6b): `data-nc-autoplay` + `data-src` sources + `preload="none"`, core global.js loads and plays it in view (with
    prefers-reduced-motion it is never started and gets native controls).
    aria-label "NovaCare Christmas gift set: festive pouch, canvas tote and keepsake keychain".
  - h3 "The NovaCare Christmas Gift Set"
  - Sub: "The most thoughtful gift for parents, grandparents and new families — wrapped and ready in our limited Christmas set."
  - 4 check items:
    1. "Unwraps beautifully — festive pouch, canvas tote & keepsake keychain. No wrapping needed."
    2. `<mark>`"Limited Christmas Edition — only 2,000 gift sets."`</mark>` " Once they're gone, they're gone."
    3. "The Family 4-Pack includes a **FREE gift set with every device — a total of $27.96, free.** Mom's kitchen. Grandma's house. Yours."
    4. "**Order by December 12** — it's under the tree before Christmas Eve." (removed after the cut-off, see 2. below)
  - CTA: "GIVE PROTECTION THIS CHRISTMAS →" (href `#ProductInfo`, onclick smooth-scroll to top - the product form)
  - Stock line: "🎄 Limited to 2,000 sets this Christmas"

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box (live, video broken) | y 7963.4, h 822.6 | y 8075.7, h 943.8 |
| **expected with working video** | **~1092.6** (video 540.9 x 420) | **~1213.8** (video 320.8 x 420) |
| section padding | **40 / 52** | **30 / 39** |
| wrapper | padding 0 clamp(10px,4vw,24px) = 24 | 15.6 |
| grid (>=750) | max 1200 centred; cols 1fr / 1.1fr = 537.1 + 590.9, gap clamp(28px,5vw,72px) = 72; items centred vertically | single column, max 460 |
| label column | label + date, `text-align:center` but the flex row is **left-aligned** on desktop (see fix 3) | centred |
| right column | title (margin-bottom 18) then card | title centred (mb 15), card |
| card | width 100% (max 620), padding clamp(17px,4vw,23px) = 23, 2px solid #1F4F7A, radius 13, bg #fff | padding 17 |
| video | width 100%, max-height 420, object-fit contain, radius 9, margin 0 auto 14 | same |
| list | margin-top 13; li flex gap 9, margin-bottom 10; check tile 19 x 19 #00885F, white "✓" 13px, margin-top 2 | same |
| foot | border-top 1px #ECEEF0, padding-top 14; CTA full width, min-height 48, padding 12/22, radius 8 (540.9 x 51) | CTA 320.8 x 78 (2 lines) |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| label | Poppins **800**, clamp(27px,7vw,37px) = **37px** / 1.45 (53.65), letter-spacing .06em (2.22px), uppercase, #01396E | 27.3px / 39.6, 1.64px |
| date | system stack (-apple-system, BlinkMacSystemFont, "Segoe UI", Arial), 12px / 17.4, #58616B, body letter-spacing | same |
| title h2 | system stack, weight 770, 37px / 1.12, letter-spacing -.035em, #01396E, `text-wrap: balance`, centred | 27.3px |
| kit name h3 | system 700, 16px / 21.6, letter-spacing 0.78px (theme heading), #121212 | same |
| sub | system 13px / 19.5, #58616B | same |
| list | system 15px / 22.5, #25292F; strong 700; mark bg #D9F4E6 weight 650, radius 3, padding 1/2 | same |
| CTA | system 700, 15px, letter-spacing .06em (0.9px), white on #DC3545 | same |
| stock | system 650, 12px / 21.6, #58616B, centred | same |

## 4. Behaviour
- Video autoplays muted and loops, no controls.
- CTA hover: bg #DC3545 -> #C82333 (no transition). Click scrolls smoothly to the top of the page (product form) and cancels the hash jump.
- **Only rendered for the main product** (handles `novacare-anti-choking-device`, `novacare-one-button-anti-choking-device`);
  other products get `<style>#shopify-section-{{ section.id }}{display:none}</style>` exactly like live.

## 5. Implementation (`custom-liquid`)
```json
"custom_liquid_hVpMtC": {
  "type": "custom-liquid",
  "settings": {
    "custom_liquid": "<contents of content/custom_liquid_hVpMtC.html without the leading {%- comment -%} block>",
    "background_color": "#ffffff",
    "padding_top": 40, "padding_bottom": 52, "padding_top_mobile": 30, "padding_bottom_mobile": 39
  }
}
```
- Live-theme classes it relies on: none inside the markup (`xmas-*` are the merchant's own). Depends on the theme h3
  letter-spacing (0.78px) and heading colour #121212 for the kit name; `font: inherit` resets the rest.
- Merchant id `#nc-xmas-gift` renamed `#ncm-xmas-gift` (our theme owns the `nc-` prefix).

## 6. Broken / placeholder-like on live -> fixes
1. **Video does not play in Chrome/Edge/Firefox**: live serves the original HEVC upload (natural size 0x0, empty 150 px box).
   Fixed in the content file with the Nova H.264 renditions + poster + width/height (verified 200 OK: 720p 8.6 MB, 480p 5.2 MB).
   The section becomes ~270 px taller than the live Chrome screenshots (same as live in Safari).
2. **Date-sensitive copy**: "Order by December 12" and the whole Christmas edition - today is 2026-12-11, so the cut-off is
   tomorrow. Shipped default (R6b fix P7): item 4 shows until the end of December 12, 2026, US Eastern
   (2026-12-13 05:00 UTC), then it is removed - by Liquid at render time (`'now' | date: '%s'` < 1797138000) and by a
   small inline script (`li[data-ncm-until]`) when a page cached before the cut-off is served. Nothing else changes.
   Merchant decision MQ3: new wording from Dec 13, and when the Christmas section and the Christmas Gift Service
   product come down.
3. Desktop: label and date sit left in their column while the title/card column is centred (`justify-content` only set
   for mobile). Optional: add `justify-content: center` to `.xmas-story-meta` at >=750 (Vivian section does this) - left as
   live by default.
4. `#ProductInfo` anchor does not exist in our theme - harmless because the onclick scrolls to the top; keep.
5. Poster for this video is not in image_map.json; use the Nova poster URL above (verified 200).
