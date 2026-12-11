# customers/login (type `main-login`) + other customer templates

- Live: `/account/login` answers 302 -> `https://account.novacareus.com?locale=en...` = Shopify NEW customer accounts (hosted by Shopify, not the theme).
  That host is blocked in this sandbox (ERR_TUNNEL_CONNECTION_FAILED), and it is not theme-rendered anyway -> nothing to measure, no shots.
- The cart page "Log in" link on live goes to `/customer_authentication/redirect?locale=en&region_country=US` (same system).

## 1. What Nova needs
- Links: always use `routes.account_login_url` (header account icon, cart "Have an account? Log in"), `routes.account_url` when `customer` exists.
  Shopify rewrites them to the hosted accounts page when new customer accounts are on, and to the theme templates for classic accounts.
- Classic-account fallback templates (`customers/login.json`, `register`, `account`, `order`, `addresses`, `activate_account`, `reset_password`) exist in the
  theme; keep them simple and on-token since live never shows them.

## 2. Proposed fallback layout for `main-login` (not on live - token based)
| | 1440 | 390 |
|---|---|---|
| wrapper | narrow column max-width 480 centred, padding 52 top / 52 bottom | padding 0 15, 40 / 40 |
| h1 "Login" | h1 scale 39/48, centred, margin-bottom 30 | 29.25/36 |
| fields | Email, Password: global inputs 45 high, radius 6, floating labels, gap 16 | |
| link "Forgot your password?" | 14px, #1F4F7A, underline on hover (offset 3px), toggles the recover form ("Reset your password", Email, "Submit", "Cancel") | |
| button "Sign in" | global primary button, full width | |
| link "Create account" | centred under the button, margin-top 16 -> `routes.account_register_url` | |
| guest checkout (if `shop.checkout.guest_login`) | h2 "Continue as a guest" + secondary button | |
Errors: `{{ form.errors | default_errors }}` in an error box (#B91C1C text, icon), focus moved to the box.

## 3. Implementation
- `main-login`: no settings needed (schema `"settings": []` as today); optional `padding_top` / `padding_bottom` ranges (default 52).
- Templates: `customers/login.json` = `{ "sections": { "main": { "type": "main-login", "settings": {} } }, "order": ["main"] }` (same pattern for the others).
- Locale keys `customer.login_page.*`, `customer.recover_password.*`, `customer.register.*`.
