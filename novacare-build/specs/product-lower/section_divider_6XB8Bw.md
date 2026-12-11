# section_divider_6XB8Bw - white-to-blue arch above "One Button. 3 Seconds."

Live: product page, between rich_text_9chAiU and image_with_text_8CQteV. Build with the global **`section-divider`**
(owner: global agent, `sections/section-divider.liquid` already exists) + the `arch` shape and fluid height proposed below.
Shots: `shots/section_divider_6XB8Bw_desktop.png`, `shots/section_divider_6XB8Bw_mobile.png`.

## 1. Content
Decorative only (`aria-hidden`), no text/links/images.

## 2. Layout / shape (measured)
| | 1440 | 390 |
|---|---|---|
| section box | y 2649.5, **h 35.27** | y 2750.3, **h 17** (min height) |
| top colour (section above) | #FFFFFF | #FFFFFF |
| shape colour (section below = 8CQteV) | #1F4F7A | #1F4F7A |
| padding | 0 / 0 | 0 / 0 |

- Height is **fluid**: height = 2.449% of the viewport width (5.8 / 236.8), clamped to **min 17px, max 80px**
  (1440 -> 35.27px, 1024 -> 25.1px, 750 -> 18.4px, < 694px -> 17px).
- Shape = one symmetric **arch**: blue starts at the very bottom at both edges and rises to a peak at the centre that is
  ~80% of the divider height (desktop: blue top edge at y = 35 / 27 / 21 / 13 / 9 / 8 / 11 / 19 / 33 px for x = 0 / 100 / 200 / 400 / 600 / 750 / 1000 / 1200 / 1400;
  mobile: y = 17 / 7 / 4 / 7 / 17 for x = 0 / 100 / 195 / 300 / 389). No layering, no opacity.
- Original path that reproduces this within ~1px (viewBox 0 0 1440 100, `preserveAspectRatio="none"`):
  `M0 100Q720-60 1440 100Z` (quadratic: edges at the bottom, apex y = 20). Check: x=200 -> 21.8px, x=400 -> 12.6px, x=1200 -> 19.6px at 1440.
- The shape overlaps the next section by 1px (existing `margin-bottom:-1px` is right). Top colour also fills the area above the arch.

## 3. Typography
None.

## 4. Behaviour
Static. No reveal.

## 5. Implementation (global `section-divider`)
Requested additions (global owner):
1. `shape` option `{ "value": "arch", "label": "Arch" }` with path `M0 100Q720-60 1440 100Z` in the existing 1440x100 viewBox.
2. Fluid height: checkbox `fluid_height` (default false). When true: `height: clamp({{ height_mobile }}px, {{ fluid_ratio }}vw, {{ height }}px)`
   with `fluid_ratio` range 1-10 step 0.1 (instance 2.4); or simply hard-code 2.449vw. Without it use the fixed values below (2px lower on mobile).
3. `height_mobile` cannot be 17 with step 5: keep 15 (fixed mode) or use fluid mode with min 17 (change range to 5-105 step 1 if exactness matters).

```json
"section_divider_6XB8Bw": {
  "type": "section-divider",
  "settings": {
    "shape": "arch",
    "color_top": "#ffffff",
    "color_shape": "#1f4f7a",
    "flip": false,
    "height": 35,
    "height_mobile": 15,
    "fluid_height": true,
    "fluid_ratio": 2.4
  }
}
```
(With `fluid_height: true`, `height` = max 35 at >=1440 is NOT the live max (80); live max only matters above 3266px wide - irrelevant. Keep 35.)

## 6. Notes
Live markup carries a custom red shape colour (221,29,29) that is not applied (missing class) - the rendered colour is the blue
#1F4F7A; build the blue. On the fire-guard template the same section key DOES apply its custom colours (verified in the
rendered HTML: class `color-custom`): shape **#AC0101** (172,1,1) on **#FFFDFD** (255,253,253) - see templates/products__novacare-fire-guard.md.
