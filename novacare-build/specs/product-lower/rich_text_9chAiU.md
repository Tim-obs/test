# rich_text_9chAiU - "It Always Happens When No One Is Ready. / Or not home at all !"

Live: product page, section 2 of the lower part (after image_slider_WGfmQJ). Build with **`rich-text`** (home INDEX D, blocks C6).
Shots: `shots/rich_text_9chAiU_desktop.png`, `shots/rich_text_9chAiU_mobile.png`.

## 1. Content (verbatim)
1. heading block (h3 scale): `<strong>It Always Happens When No One Is Ready.</strong>`
2. heading block (h3 scale, colour #FD0000): `Or not home at all !` (space before "!" is the merchant's copy - kept)

## 2. Layout
| | 1440 | 390 |
|---|---|---|
| section box | y 2544.9, **h 104.6** | y 2629.7, **h 120.6** |
| background | transparent (body white shows) | same |
| padding top / bottom | 20 / 12 | 15 / 9 |
| content | page-width, 1300 wide, centred | 360 wide (side padding 15), centred |
| heading 1 | 1 line, 28.8 high, margin-top 0 | 2 lines, 54.4 high |
| heading 2 | margin-top **15**, 1 line 28.8 | margin-top 15, 27.2 |
| check | 20 + 28.8 + 15 + 28.8 + 12 = 104.6 | 15 + 54.4 + 15 + 27.2 + 9 = 120.6 |

## 3. Typography
| element | 1440 | 390 |
|---|---|---|
| headings (h2 tags, h3 scale, centred) | Poppins 23.4 / 28.8, letter-spacing 0.78px | 22.1 / 27.2 |
| heading 1 `<strong>` | 900, #1F4F7A, inline-block | same |
| heading 2 | 700, #FD0000 (`heading_color`) | same |

## 4. Behaviour
Reveal (C3) on the block wrapper: opacity 0 + blur(1px) -> visible, 0.65 s, delay 150 ms. No other interaction.

## 5. Implementation (`rich-text`)
```json
"rich_text_9chAiU": {
  "type": "rich-text",
  "blocks": {
    "heading_1": { "type": "heading", "settings": { "heading": "<strong>It Always Happens When No One Is Ready.</strong>", "heading_size": "h3", "heading_color": "", "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": true, "effect": "none", "margin_top": 0, "margin_bottom": 0 } },
    "heading_2": { "type": "heading", "settings": { "heading": "Or not home at all !", "heading_size": "h3", "heading_color": "#fd0000", "highlight_color": "#fd0000", "highlight_2_color": "", "em_italic": true, "effect": "none", "margin_top": 15, "margin_bottom": 15 } }
  },
  "block_order": ["heading_1", "heading_2"],
  "settings": {
    "content_alignment": "center", "content_alignment_mobile": "center", "content_width": "page",
    "background_color": "", "text_color": "#2e2a39",
    "padding_top": 20, "padding_bottom": 12, "padding_top_mobile": 15, "padding_bottom_mobile": 9,
    "reveal": true
  }
}
```
`background_color` blank = transparent (live scheme: background rgba(0,0,0,0), foreground 46,42,57). Text colour is not visible
(both headings carry their own colours) but is set for fidelity.
