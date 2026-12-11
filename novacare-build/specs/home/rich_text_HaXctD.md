# rich_text_HaXctD - "Trusted By Everyday Heroes" (typing heading)

- Home position: 4th template section. Live doc y: 2699 (desktop), 2180 (mobile).
- Live type: rich_text. Proposed type: `rich-text` (schema in INDEX.md section D); heading block with `effect: typing` (INDEX C4).
- Reference: `shots/rich_text_HaXctD_desktop.png` (1440 x 161), `shots/rich_text_HaXctD_mobile.png` (390 x 226) - both captured after typing finished (cursor visible).
- Source markup: `../../inventory/home/rich_text_HaXctD.html`.

## 1. Content (verbatim)
| element | value |
|---|---|
| heading (inline richtext) | `<strong>Trusted By Everyday Heroes</strong>` |
| typing cursor | `\|` (pipe character) |
| no text, no button, no image | |

## 2. Layout
Section bg #FFFFFF, full width, no border. Total height **160px @1440**, **225px @390**.

### Desktop 1440 ([x,y,w,h] relative to section)
- Section padding **40 top / 52 bottom**. Page-width container, content 1300 at x=70, everything centred.
- Heading is an inline-block centred in the content: [306.4,40,827.1,68] = typed text 810.3 wide + cursor 16.9 wide, one line.

### Mobile 390
- Section padding **30 top / 39 bottom**, container side padding 15 (content 360).
- Heading [15,30,360,156]: 3 lines x 52 ("Trusted By" / "Everyday" / "Heroes|"), centred; the cursor follows the last character on line 3.

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| heading (`h0` scale) | 55.25px / 68px | 42.25px / 52px | Poppins **700** (the typed text is plain text: the `<strong>` is lost when typing, so it is NOT 900), colour **#1F4F7A**, letter-spacing 0.78px, centred |
| cursor `\|` | same font, size and colour as the heading | same | inline-block |

## 4. Behaviour
- Typing effect (live parameters): text typed one character every **50 ms**, initial delay 0, no deleting, **no loop**, cursor `|` shown, cursor stays visible while typing.
  Cursor blinks forever: keyframes 0%/100% opacity 1, 50% opacity 0, duration **0.5s ease-in-out infinite**.
  26 characters -> fully typed 1.3 s after start.
- Live starts typing on page load (not when visible). The section is ~2700px (desktop) / ~2180px (mobile) below the top, so visitors never see the typing. Proposed fix: start when >=10% visible (IntersectionObserver, threshold 0.1), run once.
- Avoid layout shift: on mobile the heading grows from 1 to 3 lines while typing. Reserve the final size: render the full text invisibly (e.g. `visibility:hidden` copy in the same box) and position the typed text + cursor over it, or set `min-height` from the measured final height before clearing.
- `prefers-reduced-motion: reduce` or JS off: show the full text immediately (cursor not blinking).
- Section reveal: the block wrapper goes opacity 0 + blur(1px) -> 1 / blur(0) in 0.65s, delay 0.15s, when the section enters the viewport (INDEX C3).

## 5. Implementation
Type `rich-text` (INDEX D), one `heading` block with typing effect:
```json
"rich_text_HaXctD": {
  "type": "rich-text",
  "blocks": {
    "heading": { "type": "heading", "settings": {
      "heading": "<strong>Trusted By Everyday Heroes</strong>",
      "heading_size": "h0", "heading_color": "#1f4f7a", "highlight_color": "#1f4f7a", "highlight_2_color": "", "em_italic": true,
      "effect": "typing", "typing_speed": 50, "typing_start_on_visible": true, "typing_loop": false, "typing_cursor": "|",
      "margin_top": 0, "margin_bottom": 0 } }
  },
  "block_order": ["heading"],
  "settings": {
    "content_alignment": "center", "content_alignment_mobile": "center", "content_width": "page",
    "background_color": "#ffffff", "text_color": "#121212",
    "padding_top": 40, "padding_bottom": 52, "padding_top_mobile": 30, "padding_bottom_mobile": 39,
    "reveal": true
  }
}
```
Typing renders `heading | strip_html` (plain text) in heading weight 700 and `heading_color`, matching live.

## 6. Issues / fixes
- Typing runs at page load on live and is finished long before it scrolls into view -> start on visible (`typing_start_on_visible: true`).
- Live has visible CLS on mobile while typing (heading height 52 -> 156) -> reserve final height (see 4).
