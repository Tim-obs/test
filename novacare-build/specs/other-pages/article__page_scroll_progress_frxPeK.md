# article / page_scroll_progress_frxPeK (new type `page-scroll-progress`)

- Live: first section of the article template (both articles). Section box height 0 (only a fixed bar).
- Shot: not croppable (0-high section, fixed element); see the description below. In `shots/article__*` it is hidden on purpose.

## 1. Content
None (decorative). Markup on live (own implementation required): a custom element fixed at the top of the viewport containing a track + fill.

## 2. Layout / style (measured, both widths)
- Position fixed, top 0, left 0, width 100% (1440 / 390), height 4px (`--bar-height: 4px`), z-index 4 (measured); it sits on the very top edge of the viewport.
- Track: transparent, overflow hidden. Fill: background #6D388B (purple), border-radius 0 3px 3px 0 (`--corner-radius: 3px`), width = scroll progress %.
- Transitions: fill `width 0.1s linear`; container `top 0.15s ease-out`.

## 3. Behaviour
- progress = scrollY / (documentHeight - viewportHeight), clamped 0..1; update on `scroll` with requestAnimationFrame (passive listener).
- At page top width 0 (invisible). No percentage text on live.
- `prefers-reduced-motion`: drop the width transition.

## 4. Implementation
Section `sections/page-scroll-progress.liquid` + custom element `<nc-scroll-progress>` (JS in `assets/section-page-scroll-progress.js` or `NC` core).
Schema:
| id | type | default | live |
|---|---|---|---|
| bar_height | range 2-10 px | 4 | 4 |
| corner_radius | range 0-10 px | 3 | 3 |
| color | color | #6D388B | #6D388B |
| track_color | color_background (blank = transparent) | "" | "" |
| position | select top / bottom | top | top |
| show_on_mobile | checkbox | true | true |
| show_percentage | checkbox | false | false |
`"enabled_on": { "templates": ["article", "page", "product"] }`, presets name "Scroll progress bar".
JSON: see article__main.md (`"page_scroll_progress": { "type": "page-scroll-progress", ... }`).
Optional brand fix: purple #6D388B is not a brand colour elsewhere on the site; keep it for fidelity (merchant may switch to #1F4F7A).
