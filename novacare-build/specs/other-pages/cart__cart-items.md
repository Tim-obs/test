# cart__cart-items - cart page items (empty state + filled state)

- Live: template `cart`, section `cart-items` (main-cart-items). Order on live: cart-items, cart-footer, featured-collection, newsletter.
  Markup `../../inventory/cart/cart-items.html`. Our type: `main-cart-items` (exists) + snippet `cart-line-item` (core) - check against this spec.
- Shots: empty `shots/cart__cart-items_desktop.png` (1440 x 354), `shots/cart__cart-items_mobile.png` (390 x 327);
  filled (1 x main product) `shots/cart__cart-items--filled_desktop.png` (1440 x 355). Mobile filled: NOT captured (see INDEX blocked).
- Measured with the live cart cleared / with 1 x variant 50088531951849 (main product, $59.99 USD) added via the site's own /cart/add.js.

## 1. Content
### Empty
- h1 "Your cart is empty" (`cart.general.empty`)
- Button "Continue shopping" -> live `/products/novacare-one-button-anti-choking-device`; Nova: **`/products/novacare-anti-choking-device`**
  (setting `empty_button_link`, product url; default `routes.all_products_collection_url`).
- h2 "Have an account?" + p "**Log in** to check out faster." ("Log in" link -> live `/customer_authentication/redirect?...` = new customer
  accounts; ours: `{{ routes.account_login_url }}`). Only when `shop.customer_accounts_enabled` and the customer is logged out.
- The "Your cart" title is NOT shown in the empty state.
### Filled
- Title row: h1 "Your cart" (left) + link "Continue shopping" (right, -> same product URL as above).
- Table header (caption-style): "PRODUCT" | "QUANTITY" | "TOTAL".
- Line: image (product image 300px source, shown 130 x 130, alt = product title), name link "NovaCare™ One-Button Anti-Choking Device" (-> product url),
  unit price "$59.99" under the name (live prints the final unit price as an option row), quantity stepper (- / input / +), remove (trash icon),
  line total "$59.99".
- Bundle/gift lines (CONTRACTS): hide `_`-prefixed properties, show tag "FREE GIFT" on `_nc_gift` lines and "FREE" when the final line price is 0.

## 2. Layout
### Empty - desktop (section [0,162,1440,353.2])
- page-width; `.cart__warnings` padding 70 top / 10 bottom, centred column:
  h1 margin-bottom 30 (y 70) -> button 234.2 x 49 centred (y 148) -> h2 margin 55 top / 5 bottom (y 252) -> p margin-top 8 (28.8 high).
- Section padding 0 top / 24 bottom (live section setting 0/24 desktop, 0/18 mobile).
### Empty - mobile (section [0,65,390,327])
- warnings padding 30 top / 10 bottom; h1 margin 45 top / 20 bottom (y 75, 36 high); button 234.2 x 49 (y 131); h2 margin-top 55 (y 235, 32 high);
  p margin 8 / 15 (y 275, 27 high).
### Filled - desktop (section [0,212.3,1440,353.8]; the title row's 50px top margin collapses above the section -> visual gap 50 under the header)
- Title row (flex, space-between, align baseline): h1 191.9 wide; link at right (x 1201..1370, y 9.6).
- Table: margin-top 30 (header row y 78): th height 31 (padding-bottom 18), border-bottom 1px rgba(18,18,18,0.08).
  Columns: product 780 (image 130 + details with padding-left 40 -> name x 240) | quantity 373.1 (content starts x 911 = padding-left 60) | total 146.9 (right aligned).
- Row: padding-top 40 (image y 149), image 130 x 130 radius 12 (object-fit cover);
  name max-width 300 (2 lines, 44.8 high); unit price margin-top 6;
  quantity box 142 x 47 at (910,149): ring = `::after` inset 1px, radius 8, box-shadow 0 0 0 1px rgba(31,79,122,0.2) (measured; no grey ring),
  buttons 45 x 45 (icon 18px; minus disabled at qty 1: opacity 0.5), input 50 x 45, 500 14px centred (live renders Arial -> use `font: inherit`),
  bg white with a 6% #1F4F7A tint (linear-gradient overlay rgba(31,79,122,0.06)), outer radius 8; remove button 35 x 41 right of the box (margin-left 15), trash icon 15px;
  line total y 159 (margin-top 10) right aligned.
- Items block: padding-bottom 40 + border-bottom 1px rgba(18,18,18,0.08); section padding-bottom 24.
### Filled - mobile (not captured): follow the live component pattern - 2-column row (image 100 wide | details), quantity stepper + remove under
  the name, line total right of the name, table header "PRODUCT ... TOTAL" (quantity column hidden <750), title row as desktop (h1 29.25/36).

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| h1 "Your cart is empty" / "Your cart" | 700 39px / 48px | 29.25px / 36px | #121212, ls 0.78px (empty: centred; filled: left) |
| "Continue shopping" link (filled) | 400 16px / 28.8px, ls 0.96px | 15px / 27px | #1F4F7A, underline on hover (offset 3px) |
| h2 "Have an account?" | 700 31.2px / 38.4px | 26px / 32px | centred |
| p login | 400 16px / 28.8px | 15px / 27px | rgba(18,18,18,0.9); link rgba(31,79,122,0.85), no underline at rest, underline on hover (offset 3px) |
| table header | 400 10px / 12px, ls 1.3px, UPPERCASE, opacity 0.85 | same | rgba(18,18,18,0.9) |
| item name | 700 18.2px / 22.4px, ls 0.78px | ~16.9px | #121212 (h4 scale), underline on hover |
| unit price | 400 14px / 21px, ls 0.96px | same | rgba(18,18,18,0.9) |
| quantity input | 500 14px | same | #121212; live uses Arial (FIX: inherit Poppins) |
| line total | 400 16px / 24px, ls 1px | same | #121212 |

## 4. Behaviour
- Quantity +/- and typing: `NC.cart.change({ line, quantity })` (debounce 300ms), re-render cart-items + cart-footer via section rendering
  (`/cart?sections=<cart-items id>,<cart-footer id>`), show a spinner over the line total while updating; dispatch `nc:cart:updated`.
- Remove: quantity 0 -> line removed; when the cart becomes empty re-render into the empty state (footer hides).
- Errors (e.g. max stock): message under the line in #B91C1C with error icon (`cart.cart_error`).
- Empty-state button hover (measured): global arrow hover - padding-right 30 -> 60 (width 234.2 -> 264.2; the centred button grows 15px each side),
  arrow pseudo slides in (translateX 62 -> 16), focus/outline ring box-shadow 2px -> 3px #1F4F7A; transition 0.3s ease-in-out.
- No reveal animation in this section.

## 5. Implementation (type `main-cart-items`)
| id | type | default | this instance |
|---|---|---|---|
| empty_button_label | text | "Continue shopping" | "Continue shopping" |
| empty_button_link | url | (blank -> /collections/all) | "shopify://products/novacare-anti-choking-device" |
| show_login_prompt | checkbox | true | true |
| padding_top / padding_bottom | range 0-100 step 2 px | 0 / 24 | 0 / 24 (mobile 0 / 18) |
```json
"cart-items": { "type": "main-cart-items", "settings": { "empty_button_label": "Continue shopping", "empty_button_link": "shopify://products/novacare-anti-choking-device", "show_login_prompt": true, "padding_top": 0, "padding_bottom": 24 } }
```
The filled-state "Continue shopping" link uses the same `empty_button_link`.
