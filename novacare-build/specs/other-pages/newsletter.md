# newsletter - "Subscribe to our emails" (cart, /collections, /search, 404, /blogs/news)

- Live: section type `newsletter` in templates cart, list-collections, search, 404 and blog (only the News blog's alternate template has it;
  /blogs/saved-lives has none). All 5 instances are IDENTICAL (same texts, colours, paddings, heights). Markup `../../inventory/cart/newsletter.html`.
- Our type: `newsletter` (exists: settings padding_top, padding_bottom, heading, text, button_label - extend as below).
- Shots: `shots/newsletter_desktop.png` (1440 x 343), `shots/newsletter_mobile.png` (390 x 362).

## 1. Content
- Heading (h2 with h1 size): "Subscribe to our emails"
- Text (richtext): `<p>Join our email list for exclusive offers and the latest news.</p>`
- Form: Shopify customer form (`{% form 'customer' %}`), hidden `contact[tags]` = "newsletter", email input `contact[email]` (required,
  autocomplete email, placeholder/label "Email"), submit "Sign up".
- Success / error states were not triggered (no personal data entered). Proposal: `form.posted_successfully?` -> "Thanks for subscribing"
  (`newsletter.success`) under the field, 13px, #1F4F7A, check icon; `form.errors` -> message under the field in #B91C1C.
- Klaviyo is NOT used by this section on live (native Shopify customer form) - nothing blocked here.

## 2. Layout
### Desktop 1440 - height **342.8**
- Full-bleed bg **#F3F3F3**; padding 68 top / 52 bottom, 90 left/right; everything centred.
- Heading [90,68,1260,48]; text max-width 700, margin-top 20 (y 136, one line); form block margin-top 20 (y 184.8): width 360 centred:
  field 360 x 47 (input 358 x 45 + 1px ring), button "Sign up" 360 x 49 margin-top 10 (y 241.8).
### Mobile 390 - height **362**
- padding 51 / 39, sides 30. Heading 2 lines (330 wide, 72 high); text margin-top 20 (2 lines, 54); form margin-top 20, width 330:
  field 330 x 47, button 330 x 49 margin-top 10.

## 3. Typography / colours
| element | desktop | mobile | other |
|---|---|---|---|
| heading | 700 39px / 48px | 29.25px / 36px | #121212, ls 0.78px, centred (h1 scale on an h2 tag) |
| text | 400 16px / 28.8px, ls 0.96px | 15px / 27px, ls 0.9px | rgba(18,18,18,0.9) |
| input | 16px, padding 15 50 15 15 (text), bg #F3F3F3 (= section bg), radius 6, ring 1px rgba(18,18,18,0.6) | same | live renders Arial in the input (FIX: inherit Poppins) |
| label "Email" | 400 16px / 24px, ls 1px at top 11 / left 21 | same | floats to 10px at top 6 (ls 0.4px) on focus / when filled; colour rgba(18,18,18,0.9) |
| button | 700 16px / 19.2px, ls 1px | same | bg **#121212**, label **#F3F3F3**, radius 8, height 49, padding 0 30 (this section's "solid" style, NOT the blue primary) |

## 4. Behaviour
- Input focus: ring becomes 1px #121212 (global field style), label floats (transition 0.1s).
- Button hover (>= 750): global button hover (padding-right 30 -> 60 + arrow slide-in), colours unchanged.
- Reveal on scroll: heading, text, form fade in (opacity 0 + blur 1px -> 1 / 0, 0.65s) with delays 0.15 / 0.30 / 0.45s; once.
- Submit = normal POST (page reloads to `#contact_form` anchor with `?customer_posted=true`) - fine.

## 5. Implementation
Settings (type `newsletter`):
| id | type | default |
|---|---|---|
| heading | inline_richtext | "Subscribe to our emails" |
| heading_size | select h0/h1/h2/h3 | h1 |
| text | richtext | `<p>Join our email list for exclusive offers and the latest news.</p>` |
| email_label | text | "Email" |
| button_label | text | "Sign up" |
| button_style | select solid_dark / primary | solid_dark |
| background_color | color | #F3F3F3 |
| text_color | color | #121212 |
| button_bg / button_text | color / color | #121212 / #F3F3F3 |
| form_width | range 280-600 step 10 px | 360 |
| full_width | checkbox | true |
| padding_top / padding_bottom | range 0-120 step 2 px | 68 / 52 (mobile uses 75%: 51 / 39) |
| padding_x | range 0-120 step 2 px | 90 (mobile 30) |
Instance JSON (same in cart.json, list-collections.json, search.json, 404.json, blog.news.json - key "newsletter"):
```json
"newsletter": { "type": "newsletter", "settings": { "heading": "Subscribe to our emails", "heading_size": "h1", "text": "<p>Join our email list for exclusive offers and the latest news.</p>", "email_label": "Email", "button_label": "Sign up", "button_style": "solid_dark", "background_color": "#f3f3f3", "text_color": "#121212", "button_bg": "#121212", "button_text": "#f3f3f3", "form_width": 360, "full_width": true, "padding_top": 68, "padding_bottom": 52, "padding_x": 90 } }
```
