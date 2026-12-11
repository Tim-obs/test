# Checkout: Nova (novahcare.us)

The checkout is **global**: every buyer sees a change at once. Nothing here is done without the merchant's OK
(PLAN.md N14). The source checkout was **never captured** (the checkout host was blocked in the build session), so
every value below comes from the storefront look: the new theme's `config/settings_data.json` and the measured live
tokens (`build/specs/global/tokens.json` in the scratchpad). Compare with the source checkout by hand (§4) before
calling the checkout done.

Files:
- `checkout/branding.json`: a `checkoutBrandingUpsert` payload (FALLBACK). Built by `tools/build_checkout.py`;
  `_meta.values` gives the source of every value.
- this file: the order of work, the manual steps in the checkout editor, and what to compare.

## 1. Order of preference

1. **Copy the source store's own branding** (PLAN S2 `CheckoutProfiles` + `Branding`, then N14). This is the real
   clone. Before sending it to Nova, replace every image id in the answer with a Nova file:
   logo → `gid://shopify/MediaImage/47670301393132` (Untitled_design_15.jpg, 700×180),
   favicon → `gid://shopify/MediaImage/47670337536236` (Untitled_design_1_cfbe1fcb-….jpg, 512×512).
   Any other source image (background, banner) must first be uploaded to Nova (Content › Files) and its new id used.
   A field that is `null` in the source answer means the source uses Shopify's default there: leave it unset on
   Nova too, unless the merchant prefers the storefront look from `branding.json`.
2. **If the source branding cannot be read** (no access, or the answer is empty): send `checkout/branding.json`,
   only with the merchant's OK. First run its `_meta.lookup.query` (published profile id, both files READY) and save
   Nova's current branding as `tomorrow/source/NovaBrandingBefore.json` so it can be reverted. Send it once, read
   `userErrors`, then open the checkout (§4).
3. **If the API refuses** (plan limits, scope `write_checkout_branding_settings` missing, an unknown field): set the
   same values by hand in the checkout editor (§2). The editor only offers what Nova's plan allows.

Required scope for 2: `write_checkout_branding_settings` (read: `read_checkout_branding_settings`). Unverified
(shopify.dev was blocked).

## 2. Manual steps in the checkout editor

Shopify admin › **Settings › Checkout › Customize** (opens the checkout editor on the published profile) › the
branding panel (brush icon). The panel's labels change from time to time; match them by meaning. Save at the end.

| Area | Setting | Value | Comes from |
|---|---|---|---|
| Logo | Image | `Untitled_design_15.jpg` (already in Nova Files) | theme `logo` |
| Logo | Size / max width | 200 px | theme `logo_width` |
| Logo | Position | keep the default (left) until compared with the source | not captured |
| Favicon | Image | `Untitled_design_1_cfbe1fcb-47b1-4ddd-8fab-69eb0de3cb6c.jpg` | theme `favicon` |
| Colours | Main background | #FFFFFF | theme `color_background`, tokens |
| Colours | Text | #121212 | theme `color_text`, tokens |
| Colours | Accent (links, focus, checkboxes) | #1F4F7A | theme `color_link` / `color_accent` |
| Colours | Primary button | background #1F4F7A, text #FFFFFF, hover the same | tokens `buttons.primary`, `primary_hover` |
| Colours | Secondary button | white background, #1F4F7A text and border | tokens `core_additions.secondary_button` |
| Colours | Errors | #D72C2C | theme `color_error` |
| Colours | Success | #1E7B4F | theme `color_success` |
| Order summary | Background | #F3F3F3 (choice, see below) | theme `color_background_2` |
| Typography | Headings | Poppins, bold | theme `type_heading_font` poppins_n7 |
| Typography | Body | Poppins, regular | theme `type_body_font` poppins_n4 |
| Typography | Base size | 16 px (Shopify's default is 14; keep 14 if the source uses the default) | theme `body_font_size` |
| Buttons | Corner radius | 8 px (BASE) | theme `button_radius` |
| Buttons | Text | bold, no uppercase | tokens `buttons.primary`, theme `button_uppercase` false |
| Form fields | Corner radius | 6 px (SMALL) | theme `input_radius`, tokens `inputs` |
| Form fields | Background | white | tokens `inputs` |
| Cards / sections | Corner radius | 12 px (LARGE) | theme `card_radius` |
| Express checkout | Button corner radius | 8 px | same as buttons |

Notes:
- **Order summary colour** is a choice, not a capture: Shopify's summary column is grey by default and #F3F3F3 is
  the storefront's secondary background. Use the source's colour if it differs (§4).
- **Express checkout buttons** (Shop Pay, PayPal, Google Pay, Apple Pay) are not set in the editor. They appear when
  the payment methods are active in **Settings › Payments**: Shopify Payments with Shop Pay, Apple Pay and Google
  Pay, plus PayPal. Live's payment icons are AmEx, Apple Pay, Diners, Discover, Google Pay, Mastercard, PayPal, Shop
  Pay and Visa (`src/apps/widgets/spec.md`). Payment accounts belong to the merchant (identity and bank checks) and
  cannot be copied. The theme's payment icons follow the same settings.
- **Policy links** in the checkout footer come from **Settings › Policies** (PLAN N11: refund, shipping, privacy,
  terms of service, contact information; legal notice). After N11, the footer should list the same policies as the
  source checkout. Terms of sale and subscription policy stay empty (404 on live).
- **Other checkout settings** (Settings › Checkout, not in the payloads): customer contact method (email / phone),
  full name or last name only, company name, address line 2, shipping phone (hidden / optional / required), email
  and SMS marketing checkboxes (shown, pre-checked or not), tipping, address autocomplete, billing address
  defaulting to the shipping address, the order status page, checkout language, abandoned checkout emails. Open the
  source admin and Nova side by side and copy each value by hand.
- **Apps on the source checkout are not copied.** Blockify (fraud filter and checkout rules) is installed on the
  source; rebuilding it is out of scope. If the merchant wants the same rules on Nova, they install the app there and
  set the rules by hand. Tracking pixels (Settings › Customer events) are also app-owned.

## 3. After the checkout is set

- Do not touch the published theme for this; the checkout editor only changes the checkout.
- Check that both images show (logo in the header, favicon in the tab) and that no source-store image URL is used.

## 4. Compare with the source checkout (by hand, in a normal browser)

Do this by hand. Do **not** point automated tools at novacareus.com: it rate-limits automated visits. Never
complete a payment on the source; stop before "Pay now". On Nova, a test order needs test mode (Shopify Payments
test mode or the Bogus Gateway) and the merchant's OK.

Build the same cart on both stores, then go through checkout at desktop width (about 1280 px) and phone width
(about 390 px):
- Source: device page, offer **Buy 2**, Add to cart (Kaching goes straight to checkout).
- Nova: device page, offer **Buy 2**, Add to cart (the offer's "Skip the cart and go to checkout" is on in the
  theme). This needs PLAN N12 (discounts), N12b (checks) and N12c ("Add free gifts to the cart" ON) first, otherwise
  Nova's cart has no gift lines.

| Where | Compare |
|---|---|
| Header | logo, size, position; favicon in the tab |
| Express checkout | which buttons, their order and shape |
| Contact and delivery | fields shown and required, marketing checkbox text and default, address autocomplete |
| Order summary | background colour; image and quantity badge per line; gift lines at $0.00; discount titles (source shows the bar title "Buy 2" on each gift line, Nova shows each discount's own title such as "FREE Adult + Child Mask": a known difference, see discounts.md); subtotal $119.98 (Nova expected, `verify-draft-orders.json` "Device Buy 2"); total savings; currency USD |
| Shipping step | rate names and prices; free shipping on Buy 2 (live crosses out $3.99); a rate above $9 stays paid (shipping.md) |
| Payment step | payment methods and their order; billing address options |
| Colours, fonts | background, text, links, buttons (normal and hover), focus ring, an error message (continue with an empty email) |
| Buttons and fields | corner radius, bold or regular, upper or lower case |
| Footer | policy links: names and order |
| Add-ons | with Express Shipping Protection checked, a $3.99 line (Nova "Device Buy 2 + all add-ons": subtotal $133.96) |

Also compare one fire guard cart (Buy 2: $59.98) and one visor cart (2 Visors: $59.99), because their discounts work
differently (discounts.md). Note every difference, change the branding values (in the editor or in
`branding.json` and send it again), and compare again. Screenshots of both stores side by side make the check easy
for the merchant.

What cannot be compared without a real order: the thank-you page and the order status page on the source. On Nova,
check them with a test order only.
