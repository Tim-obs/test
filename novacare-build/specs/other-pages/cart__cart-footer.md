# cart__cart-footer - subtotal + checkout (cart page)

- Live: template `cart`, section `cart-footer` (main-cart-footer). Hidden (height 0) when the cart is empty.
  Markup `../../inventory/cart/cart-footer.html` (empty state only). Our type: `main-cart-footer` (exists: show_note, paddings).
- Shot: `shots/cart__cart-footer_desktop.png` (1440 x 197, filled). Mobile filled state not captured.

## 1. Content
- "Subtotal" (`sections.cart.subtotal`) + value `cart.total_price | money_with_currency` -> "$59.99 USD".
- No "Taxes and shipping calculated at checkout" line and no cart note on live (keep settings, default off).
- Button "Check out" (`sections.cart.checkout`, `name="checkout"`, submits the cart form).
- Dynamic checkout buttons (`content_for_additional_checkout_buttons`): live shows the Shop Pay button (350 x 54, #5433EB) - Shopify renders it.
- Discounts (when present): list of cart-level discount titles with amounts above the subtotal (use `cart.cart_level_discount_applications`).

## 2. Layout
### Desktop (section [0,566.1,1440,196.8])
- page-width; `.cart__footer` padding-top 40; blocks right-aligned in a 350 wide column (x 1020..1370):
  subtotal row (flex, space-between, baseline) at y 40; "Check out" 350 x 49 at y 73.3 (margin-top ~12.5); dynamic checkout 350 x 54 margin-top 12.5.
- Section padding-bottom ~24 (height 196.8 total).
### Mobile (not captured): column full width (360), subtotal row centred/space-between, buttons full width 360 (live pattern).

## 3. Typography
| element | desktop | mobile | other |
|---|---|---|---|
| "Subtotal" | 700 20.8px / 20.8px, ls 0.78px | ~18px | #121212 (h4-ish) |
| value | 700 18px / 18px, ls 0.96px | same | rgba(18,18,18,0.9), money_with_currency |
| Check out | 700 16px / 19.2px, ls 1px | same | primary button: #1F4F7A, white, radius 8, height 49, full width of the 350 column |

## 4. Behaviour
- Re-rendered with cart-items on quantity change (section rendering). Button disabled while updating (`aria-disabled`).
- Hover: global button hover.

## 5. Implementation (type `main-cart-footer`)
Settings: `show_note` (checkbox, false), `show_tax_note` (checkbox, false), `show_dynamic_checkout` (checkbox, true), `padding_top` 0, `padding_bottom` 24.
```json
"cart-footer": { "type": "main-cart-footer", "settings": { "show_note": false, "show_tax_note": false, "show_dynamic_checkout": true, "padding_top": 0, "padding_bottom": 24 } }
```
templates/cart.json order: ["cart-items", "cart-footer", "featured-collection", "newsletter"].
