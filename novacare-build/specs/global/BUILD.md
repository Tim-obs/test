# Global chrome: build report (global agent)

Theme: /home/user/test/novacare-theme. All code is original, written from the specs, crops and captured data in
specs/global (the live site was not loaded). Temp work: /tmp/claude-0/s/025389632190/scratchpad/build/tmp/global.

## Files
- Written (owned): sections/announcement-bar.liquid, header.liquid, footer.liquid, section-divider.liquid,
  cart-drawer.liquid, scroll-to-top.liquid, header-group.json, footer-group.json; assets/section-announcement-bar.css,
  section-header.css, header.js, section-footer.css, section-section-divider.css, section-cart-drawer.css,
  cart-drawer.js, section-scroll-to-top.css.
- New: assets/predictive-search.js (custom element nc-predictive-search, loaded by the header).
- Shared JSON, via scripts/merge-json.py only: locales/en.default.json (general.search.*).
- Unchanged starter: assets/announcement-bar.js.

## Announcement bar
- Message blocks, each with optional path list (exact path or prefix*) and country list (ISO codes). If more than one
  message is visible, they rotate (announcement-bar.js pauses on hover/focus and off screen).
- Filled as live: the device message shows only on the device product page for US, IE, CA, NZ, AU; the UK message
  only for GB; the Fire Guard message only on that product page. So the home page has no bar, as live.
- Settings: colours, font size desktop/mobile, text weight, rotation speed.

## Header
- Desktop: 3-row layout (menu items wrap, last item is a pill CTA), logo in the centre, search/account/cart icons
  with a cart count bubble. Hover = accent colour; current page = accent pill (e.g. "Home" on the home page).
- Mobile: hamburger, logo, search, cart. The menu drawer is details-based, with focus trap, Escape, overlay click
  and aria-expanded. Hamburger now 3 x 1px lines (live), was 2px.
- Sticky "on scroll up" (setting: none / on-scroll-up / always). It scrolls away going down and slides back in
  going up.
- Search modal with predictive search: combobox + aria-activedescendant, arrow keys, Enter opens the selected
  result, live region "N results". Escape first closes the results, then the modal. Focus returns to the icon.
  Default resource types: query, product, collection, page; articles are off unless data-resources includes them.
- Country selector only when show_country_selector is on AND there is more than 1 available country. Nova is
  US-only, so it is hidden there. The harness mock has 8 countries, so it shows in harness renders; the flag image
  renders only on Shopify (harness warning "image_url unsupported input" x9 comes from it).
- Cart link: data-nc-cart-open, plus aria-haspopup="dialog" aria-controls="NcCartDrawer" when cart_type is drawer
  and the page is not /cart.

## Footer + section divider
- Footer blocks: image (logo), link_list, text; each block has a desktop width (25/33/50/100 %) and a mobile width
  (50/100 %). A link_list with no links is hidden outside the editor. Bottom bar: optional social icons, payment
  icons (payment_type_svg_tag), copyright with [year] and [shop] placeholders ([shop] = the store name linked to
  the home page).
- Filled as live: logo 33 %, Customer Care 25 %, Terms 33 % (50 % on mobile), copyright
  "(c) [year], [shop], Top C Group LLC(R) All rights reserved.".
- Divider shapes: wave (3 layers, fitted to the measured live outline), curve, slant; flip; height desktop/mobile.
- R6b (qa-visual): new shape "Waves (animated)" (`waves_animated`), used by the footer group. The live footer divider
  is `waves-animated-1` on all 104 captured pages, and its phase differs between captures. Four layers of one
  periodic wave drift sideways (CSS, 10-22 s per period). Offsets and opacities are fitted to 13 live footers. With
  reduced motion the layers rest at live's phases. See specs/r6/qa-visual.md, fix 9.
- Check: desktop diff 1.29 % against desktop_footer.png; every text row matches live to the pixel. Mobile matches
  within a 1px crop offset. Divider layer edges are within about 0.3px of live.

## Cart drawer
- Static section rendered by layout/theme.liquid when cart_type == drawer. Its settings live in settings_data
  current.sections["cart-drawer"].
- Filled cart:
  - "Cart - N items" title and close button.
  - Recent orders pill: avatars, "65+ orders" / "in the last 24h".
  - render 'cart-free-shipping'.
  - Lines via render 'cart-line-item' (context 'drawer', image_width 74). Gift lines get FREE + "FREE GIFT" tag
    per CONTRACTS section 2.
  - Footer: savings row (only if total_discount > 0), subtotal, cart-level discounts, optional taxes note,
    checkout button, payment icons.
  - No "Loading..." placeholder.
- Empty cart: "Your cart is empty", "Continue shopping" button, and when accounts are on and the visitor is logged
  out, "Have an account?" plus "Log in to check out faster."
- Settings: show_variant_options (off; live hides options in the drawer), show_taxes_note (off), recent orders
  badge on/off, title, text, avatars 1-5. Cart type, empty-cart button, payment icons and the free-shipping goal
  are theme settings.
- The drawer's look lives entirely in section-cart-drawer.css, scoped under .nc-cart-drawer. Core's
  cart-line-item.liquid and component-cart-item.css are not changed. A :has() rule hides the empty unit-price row;
  browsers without :has() just show that row.
- JS (cart-drawer.js):
  - Opens on nc:cart:open: scroll lock, focus trap.
  - Escape, close button or overlay closes it and returns focus to the opener.
  - After every section refresh (qty +/-, typed quantity, remove) focus goes back to the same control on the same
    line, or to the next line after a remove, or to the close button.
- Checks against live crops:
  - Empty drawer: every text row matches exactly at 1440 and 390 (diff 0.18 % / 0.36 %).
  - Filled drawer (desktop, live body scrolled 21px):
    - Header, title, close button, proof pill and quantity box match exactly; item rows within 2px.
    - Overall diff about 16 %, mostly the page behind the overlay: the live crop has no announcement bar, and the
      mock product titles differ.
- Deviations from live, on purpose:
  - Empty drawer: the close button stays visible and the title is visually hidden, for accessibility.
  - There is no "Discounts:" row like live's glitchy app row, so our footer is about 20px shorter.
  - Gift lines show "FREE" / "FREE GIFT" per CONTRACTS, where live shows "$0.00" / "Buy 2".

## Scroll to top
- 40px accent circle, fixed 20px from right/bottom (15px under 750px), shadow 1px 1px 10px rgba(0,0,0,.3).
- Shows after scrolling max(600px, 75vh) (global.js).
- Icon: core icon-chevron-up at 34px, stroke 1.9, 90 % white. Ink measured 20x11 at the same spot as live; the
  button rect matches live exactly at both sizes.
- Settings: colours, position left/right, show on mobile. Reduced motion is respected.

## Tests run
- Lint: node scripts/lint.js on all 18 owned files gives 0 errors / 0 warnings / 0 info (also with --strict --all).
- Renders: index, product (--cart device2gifts and empty), cart, 404, search. The only warnings from my files:
  image_url on country flags (harness only), and payment_type_svg_tag (real Shopify filter, allowed by CORE for
  footer/drawer/cart).
- Screens (1440 and 390), compared with compare.js and pixel measurement scripts:
  - Header crop diff 0.35 % (1440) / 1.77 % (390, antialiasing of the 3x live crop).
  - Scrolled-up sticky header matches live.
- Interactive tests (serve.js, Playwright), desktop and mobile, no page errors:
  - Drawer (test_drawer.js): open with Enter, 60 Tabs stay in the panel, + / - / typed quantity / remove keep
    focus, bubble and title update, Escape and overlay close it with focus back on the cart icon, removing the last
    line shows the empty state.
  - Sticky header (test_sticky.js): hidden scrolling down, shown at top 0 scrolling up, hidden again, reset at top.
  - Menu drawer and search (test_hdr.js): focus traps hold (30 / 25 Tabs), Escape order correct, overlay click
    closes, predictive results appear (live region "8 results" for "dev"), Enter on the active option opens the
    product.

## Notes for the merchant / other owners
- [shop] in the copyright prints the admin store name. If Nova's store name is not "NovaCare", type the name in
  the copyright text instead.
- Core: icon-cart and icon-menu are flagged as orphaned. The header draws its own search/account/cart/hamburger
  glyphs, tuned to the live icon metrics. Core can keep or delete those snippets.
- Pages owner: templates/404.json sets newsletter settings/blocks that do not exist in the newsletter schema
  (harness warns; Shopify would reject it).

## Verification pass (independent global verifier)
Full report: specs/global/VERIFY.md. All fixes are in global-owned files; the originals are in
tmp/global/v/bak_*.

Fixes:
- cart-drawer.js
  - Enter in a quantity field no longer submits the drawer form to /checkout. It calls preventDefault and commits
    through a change event.
  - Theme editor: section select and load open the drawer; deselect closes it.
- section-header.css
  - The content of closed details (header dropdown, drawer sub-menu, country list) is display:none, so the
    Shift+Tab wrap works in the focus traps.
  - Predictive results take the live typography and spacing (heading type 15.6/16.9 px, typed part keeps the
    weight, 5 px title-to-price gap, 10 px desktop bottom padding, "Search for" row as live).
  - The country toggle has normal letter-spacing.
- header.js: a desktop dropdown closes when focus leaves it.
- header.liquid
  - The hamburger is back to 2 px lines. The 3x live crop shows 6 device rows per line; the note above saying
    "1px (live)" was wrong.
  - The cart bag icon is redrawn from the live pixels.
  - The search glyph is about 1 px smaller.
- footer.liquid: a menu block with a blank menu is hidden outside the editor; the image placeholder shows only in
  the editor.
- predictive-search.js: zero-decimal-safe price conversion.
- announcement-bar.js: a block selected in the editor keeps its message until it is deselected.

Results after the fixes:
- Header diff 0.37 % (1440) / 0.14 % (390 at 3x).
- Predictive results 0.35 % / 3.04 % (was 1.53 / 7.74). What is left is fixture images and emoji glyphs.
- Footer 1.15 % / 1.74 %.
- Behaviour suite 101/101 at 1440 and 390 (before: 86/89).
- Nested/long menu suite N1-N9 pass.
- Editor-event tests pass.
- render --all 30/30.
- Lint 0/0/0 on all 18 files, also with --strict --all.
