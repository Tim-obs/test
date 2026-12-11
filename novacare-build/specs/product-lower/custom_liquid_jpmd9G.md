# custom_liquid_jpmd9G - FAQ "You've Got Questions. We've Got Answers." (9-card accordion)

Live: product page, after horizontal_ticker_pYnDqP. Merchant Custom Liquid (HTML + `<style>` + `<script>`).
Build with **`custom-liquid`** (INDEX 3.I); the markup/CSS/JS goes in verbatim from
**`content/custom_liquid_jpmd9G.html`** (fixes listed in its header and in section 6).
Shots: `shots/custom_liquid_jpmd9G_desktop.png`, `shots/custom_liquid_jpmd9G_mobile.png`;
card 2 opened: `shots/states/custom_liquid_jpmd9G_card2open_desktop.png`, `..._mobile.png`.

## 1. Content (verbatim, see the content file for the full answers)
- Pill: "EVERYTHING YOU NEED TO KNOW"
- Title (h2): "You've Got Questions. We've Got Answers."
- Sub: "No fine print. No confusion. Just the facts."
- Cards (tag / question), in DOM order, 2 columns, the 9th centred under them:
  1. TRUST & VERIFICATION / "I saw a similar device elsewhere. Is it the same thing?" (**open on load**)
  2. PRODUCT AUTHENTICITY / "How do I know my NovaCare™ is genuine?"
  3. SAFETY & COMPLIANCE / "Is the NOVACARE™ FDA registered?"
  4. SAFETY & COMPLIANCE / "Is NOVACARE™ registered with MDEL in Canada?"
  5. EASE OF USE / "Do I need training to use it?"
  6. UNIVERSAL USE / "Does it work for all ages?"
  7. SHELF LIFE / "Does it expire?"
  8. FAST DELIVERY / "How long does shipping take?"
  9. RISK-FREE / "What if it doesn't work for me?" (`qna-card--center`)
- Links inside answers (de-domained): "novahcare.us" -> `/` (cards 1 and 2), "here" -> `/pages/register-warranty` (cards 1 and 2).
  Card 2 text "If your device was not purchased from novacareus.com" -> "...from novahcare.us".
- No images, no videos.

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 6730.9, **h 1232.5** (card 1 open) | y 5948.8, **h 2126.9** |
| section padding (our section) | 0 / 0 | 0 / 0 |
| `.qna-wrap` | padding 68 / 18, bg = radial-gradient(circle at 50% 5%, rgba(49,86,124,.12), transparent 55%) + linear-gradient(180deg, rgba(49,86,124,.03), transparent 40%) over white | same |
| head | max 980 centred, margin-bottom 28; pill 254.2 x 37.6 (padding 8/14, radius 999); title margin 14/10; head 136.6 high | title 3 lines -> head 226.3 |
| grid | max 980, 2 cols x 482, gap 16 | 1 col x 354, gap 16 |
| card | padding 16/16/14, radius 18, border 1px rgba(49,86,124,.18), shadow 0 8px 24px rgba(2,6,23,.06), bg #fff; tag (21.6) + 6 + question button (padding 5/0; 50 for 1 line, 70 for 2) | same |
| closed card heights | 129.6 (2-line question) / 109.6 (1-line) | 159.6 / 129.6 / 109.6 |
| open card | border #31567C, shadow 0 18px 44px rgba(49,86,124,.22) + inset 4px 0 0 #31567C; answer: margin-top 10, border-top 1px rgba(15,23,42,.08), padding-top 10, p margins 14 (UA 1em) -> card 1 = 409.5 | card 1 = 531.9 |
| icon | 40 x 40 circle, bg #3AA0E6, shadow 0 6px 18px rgba(58,160,230,.35); open: bg #31567C, rotate(180deg), glyph "×" | same |
| 9th card | spans both columns, max-width calc(50% - 8px) = 482, centred | full width (<=900px) |
| breakpoint | `max-width: 900px` -> 1 column, title 34px, centre card full width | |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| pill | Poppins 800, 12px / 21.6, letter-spacing .08em (0.96px), #31567C | same |
| title h2 | Poppins 700 (theme heading weight), **44px / 46.2 (1.05)**, letter-spacing 0.78px (theme heading), #0F172A, centred | **34px / 35.7**, 3 lines |
| sub | Poppins 400, 16px / 28.8, letter-spacing 0.96px, #64748B | 16px, 0.9px, 2 lines |
| tag | Poppins 700, 12px / 21.6, letter-spacing .14em (1.68px), uppercase, #31567C | same |
| question | Poppins **800**, **24px / 30 (1.25)**, letter-spacing **normal**, #0F172A, left | 24px (no mobile size) |
| icon glyph | Poppins 700, 20px, white | same |
| answer p | Poppins 400, 14px / 23.1 (1.65), letter-spacing 0.96px (body), #334155; `<strong>` 700; links #31567C 700 underlined | 0.9px |

## 4. Behaviour
- Single-open accordion: clicking a question closes all cards, then opens the clicked one unless it was already open
  (so a click on the open card closes it). The icon text switches "+" <-> "×", `aria-expanded` updates.
  The answer is shown/hidden with `display` (no height animation); border/shadow/icon animate in .25s.
- Hover (hover-capable devices): border rgba(49,86,124,.55), shadow 0 14px 36px rgba(49,86,124,.16).
- No reveal animation, no lazy content.

## 5. Implementation (`custom-liquid`)
```json
"custom_liquid_jpmd9G": {
  "type": "custom-liquid",
  "settings": {
    "custom_liquid": "<contents of content/custom_liquid_jpmd9G.html without the leading {%- comment -%} block>",
    "background_color": "#ffffff",
    "padding_top": 0, "padding_bottom": 0, "padding_top_mobile": 0, "padding_bottom_mobile": 0
  }
}
```
- Live-theme classes it relies on: **none inside the markup** (all `qna-*` classes are the merchant's own). It relies on
  theme base rules only: h2 heading font/weight 700/letter-spacing 0.78px, body letter-spacing 0.06em, UA `p` margins
  (1em - our base.css keeps them), `button` font reset (we set font-family + letter-spacing explicitly).
- The `:root{--qna-*}` variables are global but uniquely prefixed - harmless.
- Other product templates use a shorter variant of this FAQ (see templates/*.md, `content/products__*__custom_liquid_jpmd9G.html`).

## 6. Broken / placeholder-like on live -> fixes (already applied in the content file)
1. Domain: "novacareus.com" link texts and hrefs -> "novahcare.us" / `/`; warranty link made relative.
2. Icons are squeezed into ovals next to long questions (desktop 25.1 / 31.3 / 37 / 27.6 px wide instead of 40;
   mobile down to 17.8 px) -> `.qna-icon { flex: 0 0 40px }`. Mobile questions may wrap one line earlier
   (text column 270 instead of up to ~302 px); card heights can grow by 30 px on 2 cards - acceptable.
3. The closed neighbour of an open card is stretched to the open card's height (card 2 = 409.5 next to card 1)
   -> `.qna-grid { align-items: start }`.
4. Grid id `qnaGrid` is not unique if two FAQ sections are on one page -> `qnaGrid-{{ section.id }}`.
5. Question font used Shrine's `var(--font-heading-family)` -> `var(--nc-font-heading-family, Poppins, sans-serif)`
   and `letter-spacing: normal` (our base.css makes buttons inherit the body letter-spacing).
6. Copy (optional, merchant to approve): card 2 "register your warranty at here" -> "register your warranty here".
   Card 4 says "currently registering ... (MDEL #8662)" under a heading that answers "Yes." - flag to merchant, not changed.
