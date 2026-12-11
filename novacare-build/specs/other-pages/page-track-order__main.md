# page.track-order / main (type `main-track-order`) - native replacement for the Track123 ("Synctrack") app page

- Live: `/apps/track-my-order` = Shopify app proxy page of Track123 inside the theme layout (title "Track order status",
  meta "Track delivery status of your packages. Powered by Track123."). Nova: NEW page `/pages/track-order` (template suffix `track-order`, empty body,
  created by `tomorrow/pages/track-order.json`); `tomorrow/redirects.json` sends `/apps/track-my-order` there; menus point there.
- What we could see: the widget script host `shp.track123.com` is blocked by the sandbox policy, so the live `main` only shows the app's loading
  placeholder (main 1440 x 450 / 390 x 422; doc 1066 / 1342). Shots of that state: `shots/page-track-order__live-loading_{desktop,mobile}.png`.
  Everything below comes from the app's own config embedded in the page (`data/raw/track123_config.json`), not from rendering.

## 1. Content (labels verbatim from the live config)
- Heading "Track Your Order".
- Layout "Tab" (alignment Left): tab 1 "Order Number" -> fields "Order Number" + "Email or Phone Number"; tab 2 "Tracking Number" -> field "Tracking Number";
  separator text "OR" (used by the non-tab layout); button "Track"; "Back".
- Errors: "Order Number is required", "Email or Phone Number is required", "Tracking Number is required", "The number is required";
  not found: "Can not find order".
- Status words: Ordered, Order Ready, In Transit, Out for Delivery, Delivered (+ Shipped, Expired, Failed Attempt, Exception, Info Received, Canceled,
  Unfulfilled); "Expected to arrive on"; "These items have not yet shipped."; "Waiting for carrier to update tracking information, please try again later.";
  "Sorry, your order has been cancelled. If you think this is an error, please contact our support team."
- Stale-tracking message (after 7 days without update): "Package seems lost? Reach out before any dispute, we'll fix it: support@novacareus.com" (email unchanged).
- Below the result: product recommendations "You may also like..." (product list).
- Style: container width 1200px, page style "Slightly rounded", light mode, progress/route colour #27ae60, vertical progress bar for details.
- Config typo: store name "NovaCore" (not shown natively -> irrelevant).

## 2. Layout (proposal - live could not be rendered)
| | 1440 | 390 |
|---|---|---|
| section | page-width, inner max-width 1200 centred, padding-top 40, padding-bottom 52 | padding 0 15, top 30, bottom 40 |
| heading | h1 scale 39/48 left aligned, margin-bottom 24 | 29.25/36 |
| tabs | 2 tab buttons in a row, 700 16px, inactive rgba(18,18,18,0.6), active #121212 with 2px #1F4F7A bottom bar; border-bottom 1px rgba(18,18,18,0.08) | full width, 50/50 |
| form | max-width 560; fields 45 high (global inputs, radius 6, floating labels), gap 16; button global primary, full width on mobile | |
| result card | radius 8 ("slightly rounded"), border 1px rgba(18,18,18,0.08), padding 24; status steps row with #27ae60 progress line | padding 16, steps vertical |
| recommendations | optional `featured-collection` section below (see cart__featured-collection.md), heading "You may also like..." | |

## 3. Behaviour (native, no app)
- Tracking-number tab: on submit open the universal tracker URL from the setting `tracking_url` with `[number]` replaced (new tab), e.g.
  `https://t.17track.net/en#nums=[number]`. Validation messages as above (client side, `aria-invalid` + message under the field).
- Order-number tab: Shopify storefronts cannot look up an order by number + email without an app. Proposal: (a) submit a native contact form
  (`{% form 'contact' %}`, `contact[order_number]`, `contact[email]`, `contact[tags]=order-tracking`, body "Track request") and show the success text
  "Thanks! We will email you the latest status of your order within 24 hours."; (b) link "Log in to see your orders" -> `routes.account_url`.
  Merchant decision whether to keep (a) or install a tracking app later.
- Optional: the stale-tracking message as a static note under the form (`text` setting).
- No reveal animation; no JS beyond tab switching + validation (custom element `<nc-track-order>`).

## 4. Implementation (`main-track-order`, exists - extend the schema)
| id | type | default | instance value |
|---|---|---|---|
| heading | text | "Track Your Order" | "Track Your Order" |
| text | richtext | "" | "" |
| show_order_tab | checkbox | true | true |
| order_tab_label | text | "Order Number" | "Order Number" |
| tracking_tab_label | text | "Tracking Number" | "Tracking Number" |
| contact_label | text | "Email or Phone Number" | "Email or Phone Number" |
| button_label | text | "Track" | "Track" |
| tracking_url | text | "https://t.17track.net/en#nums=[number]" | same |
| success_text | text | "Thanks! We will email you the latest status of your order within 24 hours." | same |
| note | richtext | "" | "<p>Package seems lost? Reach out before any dispute, we'll fix it: support@novacareus.com</p>" |
| progress_color | color | #27AE60 | #27AE60 |
| padding_top | range 0-100 step 4 | 40 | 40 |
| padding_bottom | range 0-100 step 4 | 52 | 52 |
Locale keys (`track_order.*`): errors above, "OR", "Back", status words.
JSON (templates/page.track-order.json):
```json
{ "sections": {
    "main": { "type": "main-track-order", "settings": { "heading": "Track Your Order", "text": "", "show_order_tab": true, "order_tab_label": "Order Number", "tracking_tab_label": "Tracking Number", "contact_label": "Email or Phone Number", "button_label": "Track", "tracking_url": "https://t.17track.net/en#nums=[number]", "success_text": "Thanks! We will email you the latest status of your order within 24 hours.", "note": "<p>Package seems lost? Reach out before any dispute, we'll fix it: support@novacareus.com</p>", "progress_color": "#27AE60", "padding_top": 40, "padding_bottom": 52 } },
    "recommendations": { "type": "featured-collection", "settings": { "heading": "You may also like...", "collection": "all", "products_to_show": 4 } } },
  "order": ["main", "recommendations"] }
```
