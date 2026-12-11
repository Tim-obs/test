# page / contact-us (instance of `main-page`; Nova template `page.contact`)

- Live https://novacareus.com/pages/contact-us -> Nova `/pages/contact-us`. Shots: `shots/page__contact-us_desktop.png` (1440 x 824),
  `shots/page__contact-us_mobile.png` (390 x 1023).
- Content source (verbatim): `/home/user/test/novacare-build/tomorrow/pages/contact-us.json` (body = merchant `<style>` + `.nc-contact` markup; no domain text
  to replace; the two `mailto:support@novacareus.com` links stay unchanged).
- Template: on live this page uses the DEFAULT page template (no form). The admin plan sets `templateSuffix: "contact"` -> `templates/page.contact.json`.

## 1. Content (merchant HTML, verbatim in the payload)
- `.nc-hero`: eyebrow "Customer Support"; h1 "We're here to help"; p.sub "Tap below and your email opens ready to send - we reply within 24 hours.";
  button-link `.nc-mailbtn` "Email us in one tap" (mail icon) -> `mailto:support@novacareus.com?subject=Support Request - NovaCare&body=...` (keep exactly);
  `.nc-hours` "Here for you every day, all year round".
- `.nc-tip`: "For the fastest reply, include:" + list "Your order number (starts with #)" / "The email used at checkout" /
  "A short description - and a photo if it's about the product".
- `.nc-plainmail`: "Prefer to write to us directly?" + link "support@novacareus.com".
- `.nc-trust`: 3 stats "24h Average reply time" / "176+ Real lives saved" / "3,539+ Families protected".

## 2. Layout (measured, y relative to the section top)
| block | 1440 | 390 |
|---|---|---|
| page h1 "Contact Us" | 726 x 68, mb 40 | 360 x 52, mb 30 |
| `.nc-contact` (max 720, padding 0 16 40, system font stack) | 720 x 714.9 at y 108 | 360 x 940.9 at y 82 |
| `.nc-hero` (gradient 160deg #1f4f7a -> #16395a, radius 20, padding 44 28, shadow 0 14px 40px rgba(22,57,90,.28), centred) | 688 x 343.6 | 328 x 456.3 |
| hero h1 30px / 36px 800 white (Poppins via the theme h1 rule) | 632 x 36 at y 183.2 | 272 x 72 (2 lines) |
| `.nc-mailbtn` (orange #e8732c, 18px) | 380 x 62.8 at y 304.4 | 272 x 91.6 (label wraps) |
| `.nc-tip` (bg #f5f8fb, border-left orange, radius 10) | 688 x 137.2 at y 473.6 | 328 x 182 |
| `.nc-plainmail` | 688 x 44.8 | 328 x 44.8 |
| `.nc-trust` | 688 x 71.4 at y 711.5 | 328 x 139.8 |
| section height | 822.9 | 1022.9 |
Eyebrow 12px 700 ls 2.5px uppercase #acd0ee; sub 16px / 25.6px #d6e6f3; hours 14px.

## 3. Implementation
- `templates/page.contact.json` (proposal):
```json
{ "sections": {
    "main": { "type": "main-page", "settings": { "show_title": true, "narrow": true, "padding_top": 0, "padding_bottom": 0 } },
    "form": { "type": "main-contact", "settings": { "padding_top": 0, "padding_bottom": 52 } } },
  "order": ["main", "form"] }
```
  The native form is NOT on live (merchant addition from the admin plan). For a pixel-identical page use `"order": ["main"]` or `templateSuffix: null`.
- COLLISION (must fix in the theme): the merchant CSS styles `.nc-contact` (max-width 720, padding, system font, `.nc-contact *` box-sizing,
  `.nc-contact h1/p/a` rules). The theme's `main-contact` section also uses the root class `nc-contact`, and `section-main-page.css` sets
  `.nc-contact { margin-top: 4rem }`. On this page both would collide. Rename the theme classes (e.g. `nc-contact-form`) and drop the 4rem rule.
  Also reserved: `nc-h2`, `nc-lead` (defined by the merchant, unused), `nc-hero`, `nc-eyebrow`, `nc-mailbtn`, `nc-hours`, `nc-tip`, `nc-plainmail`, `nc-trust`.
- Live inconsistency (merchant content, keep): "176+ Real lives saved" here vs "173+" on the share-story page.
