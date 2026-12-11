# Global sections: independent verification (global verifier)

Theme: /home/user/test/novacare-theme. Scope: announcement-bar, header (with menu drawer, search modal, predictive
search, country selector), footer, section-divider, cart-drawer, scroll-to-top, header-group.json, footer-group.json
and their assets.

Method: the live site was NOT loaded. Everything was compared against the crops and captured data in specs/global.
- Harness: serve.js (port 8797) and Playwright.
- Mobile captures are made at dpr 3, so they line up with the 1170 px live crops.
- Diff % is from harness/compare.js (pixelmatch, threshold 0.1) unless a note says otherwise.
- Scratch scripts are in /tmp/claude-0/s/025389632190/scratchpad/build/tmp/global/:
  - v/: shot.js, beh.js, pred_live.js, editor_evt.js, ann_evt.js
  - rb/: rb_server.js, rb_nested.js, plus the themeA copy

## 1. Visual comparison with the live crops

| Area (crop) | Before | After | What is left |
|---|---|---|---|
| Desktop header (desktop_header.png) | 0.39 % | 0.37 % | Anti-aliasing only. The search, account and cart icon ink boxes are within 1 px of live. |
| Mobile header 3x (mobile_header.png) | 0.59 % | 0.14 % | Hamburger is now pixel-identical (2 px lines, 6 device rows each, same rows as live). Cart icon box diff 14.5 % -> 7.7 % (desktop 7.9 % -> 4.4 %, strict >40 metric). Search icon ink 55x55 -> 51x52 device px (live 52x53). |
| Sticky header, scrolled up (desktop/mobile_scrolled_up.png) | match | match | Border row is at the same y as live (161 / 192-194). |
| Menu hover (desktop_header_hover_menu.png) | match | match | Accent #1F4F7A. |
| Cart bubble (desktop_header_with_bubble.png) | match | match | Same position and size. |
| Announcement bar, device product page (desktop/mobile_announcement.png) | match | match | Desktop ink box and ink pixel count (5833) are identical. Mobile 3x has the same ink box (42,20)-(1122,241); ink count is 53484 vs live 53476. |
| Search modal open (desktop/mobile_search_open.png) | 0.10 / 0.19 % | 0.01 / 0.19 % | Mobile band 200-300 is page content behind the overlay. |
| Predictive results, live-like data (desktop/mobile_search_predictive.png) | 1.53 / 7.74 % | 0.35 / 3.04 % | Every text row is now within 1 device px of live on both. What remains: the fixture's Family Hero Kit image differs from live, and the emoji glyph colours differ (system font). |
| Mobile menu drawer (mobile_drawer_open.png) | 0.26 % | 0.24 % | The harness cannot render the country flag (image_url on a country object). With a simulated 22 px flag the selector row spans x 258-779 vs live 264-781 (3x), with the same vertical extent. |
| Empty cart drawer (desktop_cart_drawer_empty.png, 390) | rows identical | unchanged | By design, our empty state keeps a visible close button; live has none. |
| Filled cart drawer (desktop/mobile_cart_drawer.png) | see note | unchanged | Panel, header, title, close button, proof pill, avatars and qty box match. Differences: mock product titles and prices, FREE / FREE GIFT per CONTRACTS (live $0.00 / Buy 2), live's app "Discounts:" row, payment icons are harness placeholders, live body scrolled 21 px. |
| Footer (desktop_footer.png, mobile_footer.png) | 1.29 % / within 1 px | 1.15 % / 1.74 % | Payment icons are harness placeholders. Live copyright reads "NovaCare , Top C" with a stray space; ours reads "NovaCare, Top C" (editable setting). |
| Divider wave (desktop/mobile_divider.png) | within 1 device px | unchanged | A faint red glow from the CTA section above bleeds into the top rows (not global). |
| Scroll-to-top (desktop/mobile_bottom_viewport.png) | match | unchanged | Same rect and chevron at both sizes. |

Capture notes:
- The footer must be captured after its reveal runs. Jumping straight to the page bottom leaves the image block
  (above the viewport) unrevealed until it is scrolled into view. This is core reveal behaviour and is fine.
- The sticky header must be hidden when capturing the footer, because it slides in on the upward scroll that
  element screenshots cause.

## 2. Behaviour tests (Playwright on serve.js, 1440 and 390)

Main suite, beh.js:
- Before the fixes: 86 of 89 passed.
- Final run: 101 of 101 passed. The suite grew: typed-quantity Enter checks, Shift+Tab wrap checks, a stuck-focus
  detector.

The 3 real failures before the fixes:
1. D5 / M5: Enter in a drawer quantity field updated the line AND implicitly submitted #NcCartDrawerForm through its
   default "Check out" button, which sent the shopper to /checkout.
2. M1: Shift+Tab from the first control of the menu drawer stayed stuck. Core NC.trapFocus counted the 8 country
   buttons inside the closed details: they keep layout boxes in Chrome but cannot take focus.

Passing now (D = 1440, M = 390):
- D1: tab order is skip link, menu links, CTA, logo, search, account, cart. Focus rings are visible.
- D3 / M3, search modal:
  - aria-haspopup / aria-expanded are set.
  - Enter opens it with focus in the input and scroll locked.
  - Tab and Shift+Tab stay inside.
  - Escape returns focus to the toggle.
  - Overlay and close button both close it.
- D4 / M4, predictive search:
  - listbox and group headings; live status "8 results".
  - Arrow keys move aria-activedescendant and wrap.
  - The first Escape closes only the results; ArrowDown reopens them.
  - Enter opens the active option.
  - Clear button keeps focus in the input.
  - No-results message and "Search for" row.
  - An empty query is not submitted; otherwise the form submits to /search.
- D5 / M5, cart drawer:
  - Enter on the cart icon opens it with focus on close and scroll locked.
  - Tab and Shift+Tab stay inside.
  - Escape returns focus to the icon; overlay closes it.
  - +/- keep focus and update the qty, title and bubble.
  - Typed qty + Enter updates the line; the drawer stays open, focus stays in the field, the URL is unchanged.
  - Removing the last line shows the empty state with focus in the drawer, and the empty state keeps its trap.
- D6: NC.cart.add shows the bubble, opens the drawer with focus inside, and Escape returns focus to the opener.
- D7 / M7, scroll-to-top: hidden and not focusable at the top, shown after scrolling. A click scrolls to the top,
  focuses #MainContent and hides the button.
- D8 / M8, sticky on scroll up: hides going down, shows going up, hides again, resets at the top.
- M1 / M2, menu drawer:
  - aria attributes are set; Enter opens it with focus on close.
  - Tab and Shift+Tab traps hold.
  - The country list opens with Enter; the first Escape closes the list, the second closes the drawer, then
    focus returns to the hamburger.
  - Overlay and close button close it.
  - Scroll lock holds and there is no horizontal overflow.
  - Resizing to desktop closes it.
- R390: no horizontal overflow on 8 pages (/, product, about, cart, collection, search, blog, 404).
- No page errors or console errors in any test.

Extra suites:

| Suite | Result |
|---|---|
| Nested and long menus (rb_nested.js, port 8812) | N1-N9 all pass. Before the fixes, N4 failed (tabbing out left the dropdown open over "Order Tracking") and N9 failed (Shift+Tab stuck in the drawer because of hidden sub-links). |
| Theme editor, cart drawer (editor_evt.js) | PASS. shopify:section:select and load open the drawer, deselect closes it, and other sections do not affect it. Enter on an unchanged qty sends no request and no navigation. |
| Theme editor, announcement (ann_evt.js) | PASS. Rotation works, block select shows the chosen message, and it stays there through hover and focus changes until deselect. The previous code failed this: hover resumed the rotation. |

## 3. Robustness

Variant A, a theme copy with no logo, no header menu, a blank footer menu, no footer image and no copyright:
- Header:
  - The shop name shows as text.
  - Layout is fine at 1440, 1024, 768 and 390.
  - The drawer shows "Log in" and the country selector.
- Footer, found and fixed:
  - An empty "Customer Care" heading still showed: a blank menu passed the old `.size == 0` check.
  - The image placeholder rendered on the storefront.
  - Now only "Terms" and the payment row show. An image block without an image keeps its empty column, so the
    columns stay aligned.

Long labels and a nested menu:
- Items wrap with no overflow. The header is 247 px tall at 1440 and 384 px at 1024 with extreme labels; this is
  merchant controlled.
- Dropdowns work with the keyboard: Enter opens, Escape closes and focus returns to the summary, tabbing out
  closes, and an outside click closes.
- The drawer sub-menu has no overflow, and Escape closes the sub-menu first.

Real menu:
- At 1024 the header is 204 px.
- At 768 the hamburger shows and the announcement wraps to 2 lines.

Zero-decimal currencies: predictive-search.js converted decimal-string prices wrongly. Fixed: a number is read as
cents, a string as a decimal amount.

Render, lint and syntax:
- `node harness/render.js --all`: 30/30 templates.
- Warnings from global files:
  - image_url on country flags (harness limitation; it works on Shopify).
  - payment_type_svg_tag (allowed).
- Other warnings come from the pages owner's in-progress article work.
- `node scripts/lint.js` on the 18 owned files: 0 errors, 0 warnings, 0 info, also with `--strict --all`.
- `node --check` passes for all changed JS.

## 4. Fixes made (all in global-owned files; originals in tmp/global/v/bak_*)

1. assets/cart-drawer.js
   - Enter in a quantity field now calls preventDefault. If the value changed, it commits through a bubbling
     change event, so it no longer goes to checkout.
   - Theme editor: section select and load open the drawer; deselect closes it.
2. assets/section-header.css
   - The content of a closed details is now display:none for the header dropdown, the drawer sub-menu and the
     country list. This fixes the Shift+Tab wrap in the focus traps (M1, N9).
   - Predictive results:
     - Options use the heading type: 15.6 px mobile / 16.9 px desktop, heading line-height and letter-spacing.
     - The typed part keeps the option weight, at 90 % colour.
     - The title-to-price gap is 5 px.
     - Desktop results bottom padding is 10 px.
     - The "Search for" row has padding 10/24/10/20 px, line-height 1.43 and heading letter-spacing (arrow
       position and 41 px row as live).
   - The country toggle has normal letter-spacing.
   - A stale comment was fixed.
3. assets/header.js: on focusout, a desktop dropdown closes when focus leaves it (N4).
4. sections/header.liquid
   - The hamburger has 2 px lines (confirmed on the 3x live crop; BUILD.md had said 1 px).
   - The cart bag icon is redrawn from the live pixels: an arch over the top edge and a smile inside.
   - The search glyph is about 1 px smaller.
5. sections/footer.liquid: a menu block with a blank menu is skipped outside the editor, and the image placeholder
   shows only in the editor.
6. assets/predictive-search.js: zero-decimal-safe price conversion (toCents).
7. assets/announcement-bar.js: a selected block holds its message (editorHold flag) until it is deselected.

## 5. Accepted deviations (on purpose)

- The empty cart drawer keeps a visible close button (accessibility); live has none.
- There is no app "Discounts:" row. Gift lines show FREE / FREE GIFT (CONTRACTS section 2).
- The copyright text has no stray space before the comma. It is an editable setting.
- Desktop dropdowns open on click, not hover. Live's menu has no dropdowns, and click works for keyboard and touch.
- Only in the harness:
  - payment icons are placeholders;
  - the country flag is not shown;
  - the product page form falls back without a visible add button.
  All three render properly on Shopify.

## 6. Remaining gaps and notes for other owners

- core (assets/global.js):
  - NC.trapFocus / focusables() should skip elements inside closed details and visibility:hidden elements. I
    worked around this with CSS for the global surfaces only; other modals could hit the same Shift+Tab stall.
  - A document-level Enter handler on [data-nc-qty-input] (preventDefault, then commit the change, respecting
    defaultPrevented) would protect every cart form.
- pages (main-cart-items): on the cart page, Enter in a quantity field submits the cart form to /checkout. Same bug
  as the drawer had.
- pages: the render warnings for section-main-article.css, share.js and blogs.article.* keys are theirs (work in
  progress).
- Not checkable offline: the real Shopify predictive-search response shape (tested with a live-like fixture),
  real flags and payment icons, theme-editor behaviour beyond the dispatched editor events.
