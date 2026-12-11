# page / register-warranty (instance of `main-page`, default `page.json`)

- Live https://novacareus.com/pages/register-warranty (page title "Product Authentication", SEO title "Register Your NovaCare(TM) | Activate Lifetime Warranty")
  -> Nova `/pages/register-warranty`. Shots: `shots/page__register-warranty_desktop.png` (1440 x 1122), `..._mobile.png` (390 x 1360).
  NOTE: the crops show the merchant's geo overlay ("Select your country") on top of the page - the merchant script shows it when the visitor's
  IP country is not US or the IP lookup fails (our sandbox). A re-capture with the overlay hidden was blocked by the storefront's bot challenge (429).
- Content source (verbatim): `/home/user/test/novacare-build/tomorrow/pages/register-warranty.json` (body = `<style>` + markup + `<script>`; SEO metafields there).

## 1. Content (outline)
- First line of the body: `<style>.main-page-title, .page-title { display: none !important; }</style>` (hides the theme title).
- `.nc-geo-overlay` modal (fixed, 430 wide): globe icon, h2 "Select your country", "to continue to your local site", country combobox
  (placeholder "Detecting your location..."), hint "Detected from your location", button "Continue", foot "NovaCare(TM) - Secure".
- `.nc-warranty-page`: `.nc-warranty-hero` (gradient, shield + "Register Your **NovaCare(TM)**" h1 28px (24px mobile), "Verify your device is authentic and
  activate your warranty."); `.nc-steps` 1 "Scan QR code" / 2 "Fill in your details below" / 3 "Warranty Activated" (36px number circles);
  `.nc-warranty-form-wrapper` h2 "Device Registration" (18px), fields Full Name*, Email*, Order Number* ("Found in your order confirmation email."),
  note "Ordered multiple units? You only need to register once!", button "Register My Device"; success state h3 "Registration Complete",
  "Your NovaCare(TM) Lifetime Warranty is now active.", "Verified Authentic Device", "NovaCare(TM) devices come with a lifetime warranty.";
  `.nc-warranty-footer` "For support, contact support@novacareus.com" (12px; email kept unchanged).
- After the page: ORIGIN-SIGNALS block "[DE flag] German Engineered · [US flag] Ships from USA" + "The NovaCare anti-choking device is engineered in Germany and ships from the USA."

## 2. Layout (measured; title hidden, so content starts at the section top)
| block | 1440 | 390 |
|---|---|---|
| `.nc-warranty-page` (max 680, padding 40 20 80) | 680 x 1003.5 at y 0 | 360 x 1196.8 |
| hero | 640 x 256.6 at y 40 | 320 x 260.6 |
| steps | 640 x 82.4 | 320 x 161.6 |
| form wrapper (rows 2 x 275) | 640 x 401.1 | 320 x 492.1 |
| submit (gradient) | 568 x 49 | 278 x 49 |
| footer | 640 x 38.4 | 320 x 57.6 |
| section height | 1121.3 | 1359.4 |

## 3. Implementation / fixes
- The theme page title MUST have `main-page-title page-title` (see page__main.md), otherwise the "Product Authentication" title shows above the hero.
- 36 reserved merchant classes (all `nc-geo-*`, `nc-w-*`, `nc-step*`, `nc-warranty-*`, nc-auth-badge, nc-check-circle, nc-order-note, nc-req, nc-shield):
  the theme must not define any of them (list in `data/merchant_classes.json`).
- External dependencies inside the merchant script (merchant decision, not theme work): validation worker `https://warranty-validator.novacare.workers.dev`
  (may reject requests from the new domain - not testable without submitting data), geo-IP lookups (get.geojs.io, api.country.is, ipapi.co),
  flag images (flagcdn.com), redirect target `https://novacare-official.com/pages/register-warranty`, and PLACEHOLDER URLs
  `https://your-uk-store.com/pages/warranty` / `https://your-ca-store.com/pages/warranty` (broken on live too).
  Proposal: keep verbatim for launch; later replace with a native form (contact form tagged `warranty`) if the worker cannot be pointed at Nova.
