# product-main: independent verification

Scope:
- `sections/main-product.liquid`, its snippets and assets (part 1);
- the bundle offer (part 2).

Method:
- Offline harness only. The live site was not loaded.
- Reference: the live crops in `shots/` (`main_*`, `other_*`) plus `main.md`.
- Test theme: a copy of the real theme with test templates built from the instances in this directory and the product-lower instances.
- Temp files are under `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/product-main-verify/`, called `VT/` below.

## 1. What was checked

### 1.1 Visual compare at 1440 / 390 (compare.js, live vs ours)

Final run, after all fixes.

**Device page:**

| What | Size live / ours | Diff | Notes |
|---|---|---|---|
| Main section, desktop | 1440x1556 / same | 0.65% | |
| Main section, mobile | 390x1940 / 390x1939 | 3.1% | 1 px sub-pixel offset of the gallery |
| Gallery desktop | same | 1.0% | |
| Thumbs hover | same | 2.55% | |
| Thumb 3 active | same | 2.59% | The live crop still has the cursor over thumb 3 (opacity .7). |
| Thumbs after "next" | same | 3.83% | resampling of the thumbnails |
| Thumbs end | same | 4.04% | resampling of the thumbnails |
| Video poster, desktop | -1 px | 0.02% | |
| Video poster, mobile | -1 px | 2.45% | |
| Video playing | | 32-42% | Another frame of the same video: same framing, no overlay, sound on. |
| Offer Buy 2 / 1 / 4 / add-on checked, desktop | same | 0.56-1.31% | |
| Offer, same states, mobile | same | 2.46-3.73% | |
| Add-on row checked | | 0.14% desktop / 0.85% mobile | |
| ATC and ATC hover, desktop + mobile | same | 0% | |
| Tab 1 open | same | 0% desktop / 2.23% mobile | |
| Tab 2 open | same | 0.17% desktop / 1.96% mobile | |
| Gallery mobile, slide 2, last slide | -1 px | 4.3-6.4% | 1 px sub-pixel offset. The sliver of the previous slide is fixed (3.1). |
| Sticky bar, desktop / mobile | same | 0.22% / 0.45% | |

The two "sticky viewport" shots (52% / 68%) are not section differences:
- the page behind the bar is at another scroll position;
- the live crop shows the sticky header, which the test hides;
- the bar itself is the 0.22% / 0.45% row above.

**Other products:**

| Page | Size live / ours | Diff |
|---|---|---|
| Accessory (adult-mask-child-mask), desktop | 788 / 787 | 2.54% |
| Accessory, mobile | 770 / 724 (-46) | 11.8% |
| Fire guard, desktop | 1151 / same | 1.0% |
| Fire guard, mobile | 1521 / same | 1.86% |
| Visor, desktop | 1535 / 1505 (-30) | 5.26% |

The height gaps are all the Shop Pay installments line (section 4).

### 1.2 Behaviour (serve.js + Playwright)

Script: `VT/gen/behave.js`. Result: **93/93 PASS** on the final files.

**Offer:**
- Preselected tier.
- Click; a click on a locked reward card selects Buy 4; a click on a gift row selects its tier.
- ArrowUp / ArrowDown; the focus ring; gift links are tabbable only in the selected tier.
- Space toggles an add-on, and the savings line does not change.

**Exact cart payloads:**
- Skip cart → `/checkout`.
- Drawer mode (`sections: "cart-drawer"`): the drawer opens, focus moves into it, and Escape returns focus to the button.
- "Add free gifts" on:
  - gifts and the warranty carry `_nc_gift`, and the warranty is never added twice;
  - charged gift lines are removed;
  - a failing gift add is retried without the gifts.
- A 422 error:
  - the message is shown;
  - the button stays usable and the drawer stays closed;
  - the message clears on the next tier change.

**Accessory:** plain add of 1, and the drawer opens.

**Visor:**
- The sticky dropdown and the tiers stay in sync both ways, also on load.
- `?variant=` preselects the matching tier and the dropdown.
- The sticky button adds the selected tier and goes to checkout.
- The URL is updated with replaceState.

**Gallery:**
- Thumbs with `aria-current`.
- Keys: Arrow / Home / End.
- No focusable controls in hidden slides.
- Mobile: arrows, dots, scroll snap, and a real touch swipe both ways, with no page scroll during the swipe.
- No horizontal overflow.

**Video:**
- Plays with sound, and the label switches to "Pause".
- Pauses on slide change and when scrolled out of view.
- Enter toggles play / pause.

**Tabs:**
- Open heights are 381.8 / 393 px, and each tab opens independently.
- Enter and Space work.

**Sticky bar:**
- Desktop: hidden at the top; shown past the button and at the page bottom; hidden again over the button.
- Mobile: 85.4 px tall at the bottom, and its button adds Buy 2.
- Its dropdown is hidden below 750 px by design.

**Other:**
- No console errors (except the simulated 422).
- The tab order in the info column is logical.

**Theme-editor events:** `VT/gen/editor.js`, **10/10 PASS**, at desktop and mobile:
- `shopify:block:select` on a gallery slide jumps to it at once;
- block select on a tab opens it;
- a section re-render (unload, new HTML, load) keeps one form and one gallery, and a tier click emits exactly one change;
- the sticky class is cleared when the section is removed;
- no console errors.

**First paint vs after JS:** `VT/gen/firstpaint.js`. The ATC price, the sticky price and the selected tier are identical with and without JS for:
- device, visor, visor without offer, fire guard, christmas;
- the visor `?variant=` deep links to tiers 1 and 3.

### 1.3 Robustness

**Custom mock (`VT/mock`, `VT/gen/render_mock.js`):** 0 errors in every case.

| Case | Result |
|---|---|
| Accessory with no media | placeholder; no image in the sticky bar |
| Sold-out product (xl-mask) | "Sold out" button disabled; sticky bar disabled; JSON-LD OutOfStock |
| Device with its first variant sold out | the offer uses variant 2 (total 23996) |
| Visor with everything sold out | no offer; picker with struck pills; "SOLD OUT" |
| `--missing-gifts` | gift rows keep labels and typed values without thumbnails; add-ons hidden; rewards shown |
| Very long product title | wraps at 1440 and 390 |

**Templates:**
- `product.bare` (section with no blocks): only the gallery and a hidden fallback form; no sticky bar; no errors.
- `product.empty-blocks` (every block type with schema defaults):
  - renders sensibly: default tiers, trust rows, "Collapsible tab", description;
  - empty text, image and custom Liquid blocks print nothing;
  - the price, picker and quantity stay hidden while the offer is shown, as designed.
- `product.long` (very long texts in title, offer heading, tier title / subtitle / badge, gift label, add-on title and description, reward title, rewards heading, savings text, tab heading): wraps cleanly at 1440 and 390, with no overlap.

**Widths:**
- The device and visor at 1024 and 768 are sane:
  - 1024 is two columns;
  - 768 is one column with thumbnails.
- No live crops exist at these widths, so they were checked for sanity only.

**Overflow:** `VT/gen/overflow.js` covers 17 URLs (all products, the long / bare / gifts views, the visor without offer, christmas) × 390 / 768 / 1024 / 1440. It found:
- no horizontal scroll;
- no element outside the viewport (other than slides inside scroll containers);
- no console errors;
- no Liquid errors.

**Liquid:** all 20 test views were rendered through serve.js. There were 0 "Liquid error", "translation missing", NaN or Infinity.

**Lint:** `node scripts/lint.js <17 owned files> --all` gives 0 errors, 0 warnings, 0 info.

**Whole theme:** `python3 scripts/validate_theme.py` gives 0 errors and 1 warning, which is in another owner's file (section 5).

## 2. Visible differences found

Each difference is listed with how it was resolved.

1. **Sticky dropdown on load (visor): fixed.** It did not match the preselected tier on load: dropdown "1 Visor" while tier 2 was selected.
2. **Old error message: fixed.** An error message stayed after a tier change.
3. **Last slide on mobile: fixed.** It showed a sliver of the previous slide after `goTo(..., {behavior:'auto'})`. The CSS `scroll-behavior: smooth` still animated it, which also affects block select in the theme editor.
4. **First-paint price: fixed.** The visor's "Add to cart — $55.00" and sticky "$55.00" changed to $59.99 only after JS ran. This was the offer builder's P2.6 / P2.7 note.
5. **Unused CSS: removed.** The `.nc-offer-placeholder__heading` rules (offer builder note).
6. **Remaining, not fixable here: see section 4.**

## 3. Fixes made (builder's files; owned for this step)

| File | Change |
|---|---|
| `assets/bundle-offer.js` | `select()` also syncs the sticky / variant dropdown on load (not only on click), clears the offer error and emits the change. |
| `assets/product-form.js` | `handleBundleChange` clears the form error before updating the total and prices. |
| `assets/media-gallery.js` | `goTo` with behavior `'auto'` jumps (inline `scroll-behavior:auto`, then `scrollLeft`) instead of `scrollTo`, which the CSS smooth behaviour overrode. |
| `snippets/bundle-offer.liquid` | Prints `<span hidden data-nc-bundle-total="{cents}">` with the preselected tier total (not while amounts still need currency conversion). |
| `sections/main-product.liquid` | Reads that marker once and passes `price:` to `product-buy-buttons` (always) and to `sticky-atc` (in "Selected bundle total" mode). Kept under the Liquid complexity limit. |
| `snippets/product-buy-buttons.liquid` | New optional `price` parameter (first-paint price for "show price"). Default: the variant price, as before. |
| `snippets/sticky-atc.liquid` | New optional `price` parameter. Default: the variant price, as before. |
| `assets/section-main-product.css` | Removed the unused `.nc-offer-placeholder__heading` rules. |

Not changed:
- the instances (`main_instance*.json`);
- the locales;
- any other owner's file.

## 4. Remaining differences (accepted or for others)

**Shop Pay installments line.** The live accessory and visor pages show "Zero interest / 2 payments of ... with shop" under the price. This explains:
- accessory mobile -46 px;
- visor desktop -30 px.

It needs `{{ form | payment_terms }}`, which is not in the Allowed Liquid list of CONVENTIONS. The orchestrator must decide. (The device page uses the merchant's own "Buy now, Pay later" image block, which matches.)

**Mock data, not theme:**
- Visor: "1 Visor" is $55.00 in the mock but $36.99 live. Live shows $36.99 and the struck prices $73.98 / $110.97; ours shows the price $55.00 and the struck prices $55 / $110 / $165.
- Warranty: $45.99 in the mock, $49.99 live.
- Offer gifts: $24.99 vs $18.00, $4.99 vs $3.99, $15.00 vs $9.99.
- Review counts: they come from the native reviews data (visor 28, live 3,543).

**Licensing:**
- Our own line icons (free-shipping truck, lock, gift) replace the app's pictures.
- The merchant can set an image per card.

**Measurement artefacts, not theme differences:**
- Video frame time (32-42% on the "playing" shots).
- Cursor hover left in the thumb 3 crop.
- 1 px sub-pixel offset on mobile gallery crops.
- The live fixed scroll-top button in the mobile tab crops.

**Not captured:**
- the visor mobile crop;
- any live crop at 1024 / 768;
- live hover states of the gallery arrows on mobile.

Choices for these were made from the specs and the desktop crops.

**Blocked in this sandbox, not theme code:**
- `get.geojs.io`, called by a script in the mock "shipping" page body that the tab shows;
- `cjdropshipping` images in a mock product description.

Both are merchant content.

## 5. Notes for other owners

- **templates owner:**
  - `templates/product*.json` are still core placeholders. Paste the `main` instances from this directory (unchanged by this step) plus the product-lower sections.
  - The offer builder's three updated `bundle_offer` blocks are already in these instances.
- **global / core (CONVENTIONS):** decide on `payment_terms` for the installments line (section 4).
- **pages owner:** `validate_theme.py` warns that `sections/main-contact.liquid` has presets although it is a main-* section.
- **orchestrator:** the visor tier → variant mapping is still open (BUILD.md P2.6, first point).
- **admin (tomorrow):**
  - real prices (visor $36.99, warranty $49.99, the gift products);
  - the automatic discounts;
  - "Add free gifts" stays OFF until the Buy X Get Y discounts exist.

## 6. Screenshots and scripts

All under `VT/` = `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/product-main-verify/`.

**State shots and composites:**
- `shots/states/*.png`: 32 state shots;
- `shots/cmp-final/*.png`: composites live | ours | diff.

**Full sections:**
- `shots/final/{device,accessory,fire-guard}-{desktop,mobile}.png`;
- `shots/final/visor-desktop.png`;
- `shots/final/cmp-*.png`.

**Robustness:**
- `shots/robust-long-{desktop,mobile}.png`
- `shots/robust-bare-{desktop,mobile}.png`
- `shots/robust-empty-blocks-desktop.png`
- `shots/robust-empty-blocks-accessory-mobile.png`
- `shots/robust-{device,visor}-{1024,768}.png`
- `shots/robust-mobile-sheet.png`
- `shots/robust-longtitle-sheet.png`
- `shots/robust-accessory-nomedia-desktop.png`
- `shots/robust-missing-gifts-mobile.png`

**Scripts:**
- `gen/behave.js`
- `gen/editor.js`
- `gen/firstpaint.js`
- `gen/overflow.js`
- `gen/states.js`
- `gen/render_mock.js`
- `gen/make_templates.py`
- `gen/sync.sh`

**Logs:**
- `out/behave-final.log`
- `out/states-final.log`
