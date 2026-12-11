# NovaCare theme for Nova (novahcare.us): notes for Tim

Date: 11 December 2026.

## Wording changes (v6, 11 December 2026)

- **No origin claims:** every "German engineered" / "Engineered in Germany" / "German Technology" mention is gone from
  pages, articles, the theme and 4 images. They now say "US-based company" / "Based in the USA".
- **FDA:** NovaCare is described only as "FDA registered", never as approved, cleared or authorized, and nothing says
  it is not. The blog-hero image's bare FDA logo became an "FDA Registered" text badge.
- **No company name or EIN:** "Top C Group LLC", "NovaCare Medical LLC", the EIN and the manufacturer's company name
  were removed (now "NovaCare"); article author is "NovaCare Team"; footer reads "© year, nova. All rights reserved."
- **Address:** 1400 Macon Road, Perry, GA 31069 on all pages (legal pages now name Georgia law); store location set
  to the same address.
- **Redone images** (same file names on the Shopify CDN, compressed): Product_Hero_Image_2.jpg, HeroImage.png,
  Fire_Guard_96c7bbc3-....jpg, 08.jpg. Copies and the script are in `novacare-build/media-fixes/2026-12-11/`.
- **No FDA device class:** every "Class I" / "Class II" mention is removed from the theme FAQ, the articles and the comparison tables (script: `media-fixes/2026-12-11/noclass.py`).
- **v8 theme** (id 191596560620) is LIVE since 11 December 2026 (offer test: all 12 cases pass). v6 and v7 were never published and can be deleted in the theme library. v6 and v7 can be deleted in the theme library. ZIP: `novacare-build/dist/novacare-theme.zip`.

## Live status (v5, 11 December 2026)

**NovaCare v5 is the live theme on novahcare.us** (theme id 191590465772). v5 is v4 with the review photos read from
Shopify's CDN. The earlier uploads (v1 to v4) stay in Online Store › Themes, unpublished; you can delete them.

| | |
|---|---|
| ZIP of the live theme | `novacare-build/dist/novacare-theme.zip`, 601,155 bytes, 214 files |
| Checked | Shopify upload rules 0 errors / 0 warnings; 98 Liquid files pass a strict parse; 30 templates render; 12 real cart tests on the live v5 store pass (below) |

What is set up in the store:

- **Products:** 12 products (prices, compare-at, descriptions, SEO, templates, media in the live order) plus the
  main device, all published to the Online Store.
- **Free gifts:** 4 separate **$0.00 gift products** (`adult-mask-child-mask-gift`, `universal-guide-tube-gift`,
  `novacare-emergency-access-pouch-gift`, `lifetime-warranty-gift`). Tag `nc-free-gift`, product type "Free gift",
  hidden from search, compare-at = their real value. The offer adds them to the cart; checkout shows them at $0.
  This replaces Kaching. Native "Buy X get Y" discounts cannot free several gifts per device, so they were not used.
- **Bundle prices:** automatic discounts "Buy 2" and "BUY 4" (fire guard) and "2 Visors" / "3 Visors".
- **Pages (11), blogs (News, Life Saved Stories) with all 56 articles, menus** (Main menu, Customer Care footer, Terms),
  **14 URL redirects** (old handles, the old order-tracking app URL, dead blog links).
- **Review photos:** 488 photos in Content › Files, served from Shopify's CDN instead of Loox. Files also holds 239
  small `*_thumb` copies that the theme does not use (Shopify renamed them on upload); they are harmless and can be
  deleted.

Real cart tests on the live store (offer → cart): device Buy 1 / 2 / 4 = $59.99 / $119.98 / $239.96 with
mask + tube (+ pouch from Buy 2) + warranty at $0; fire guard 1 / 2 / 4 = $37.99 / $59.98 / $89.96; visor 1 / 2 / 3
= $36.99 / $59.99 / $74.99, each with the free warranty. Lowering the bundle quantity in the cart lowers its gifts;
removing the bundle removes them; a gift product added on its own is removed again; gift product pages have no
buy button.

**Still to do by you** (the Shopify connection has no permission for these, or they need your decision):

1. **Policies** (Settings › Policies): paste the 6 texts from `novacare-build/dist/policies/` (refund, shipping,
   privacy, terms of service, contact information, legal notice). Your current privacy policy is Shopify's
   auto-generated one; keep it if you prefer automatic updates.
2. **Checkout look** (Settings › Checkout › Customize): logo (Content › Files, the NovaCare logo), accent and
   button colour `#1F4F7A`, font Poppins, corner radius 8 px. Full value list: `tomorrow/checkout/branding.json`.
3. **Shipping rate:** US Standard is $8.00 (free from $70) and Express $15.00; the main device ships free (its own
   profile). The old store's free-shipping tile showed a $3.99 standard rate. If you want the same, set Standard to
   $3.99 and the free tier to "orders from $37" in Settings › Shipping and delivery (Shopify only allows this rate
   format to be edited in the admin).
4. **Review videos:** the 10 review videos still stream from Loox's video host. Upload MP4s to Files if you want
   them on Shopify too (see `novacare-build/reviews/README.md`).

---

## 1. What is in the theme

**Every page type of the current store:**

- Home page: the same 9 sections as novacareus.com.
- Product pages: 9 product templates, one per product family (section 3). Each has its gallery, buy box, tabs,
  your Custom Liquid content and the reviews.
- Collection page with filters and sorting, and the collections list.
- Search, with suggestions while typing.
- Cart page and cart drawer (side cart).
- Content pages:
  - the standard page, which shows your own page HTML;
  - a contact-form page;
  - the order-tracking page.
- Both blogs: "News" and "Life Saved Stories". Articles have a reading progress bar.
- The 404 page, password page, gift card page and customer account pages.
- Policy pages (`/policies/...`): Shopify draws them, inside the theme's header, footer and styles.

**Apps from the live store, rebuilt in the theme (no app needed, no monthly fee):**

| Live store app | In this theme | Where you edit it |
|---|---|---|
| **Loox** (reviews) | All 1,517 reviews from the live store (11 products have reviews), with photos:<br>- star badges;<br>- photo popup;<br>- sort, filter and "Show more";<br>- a "Write a review" form;<br>- the rating in Google's product data. | Product templates › section "Product reviews" |
| **Kaching** (bundle offer) | The "BUNDLE & SAVE" / "BUY MORE - SAVE MORE" offer on the device, fire guard and visor pages:<br>- tiers;<br>- free-gift rows and unlock tiles;<br>- add-on checkboxes;<br>- the sticky add-to-cart bar;<br>- straight to checkout, as live. | Products › Default product / fire-guard / visor › "Product information" › block "Bundle offer" |
| **Annify** (announcement bar) | The blue bar above the header. Each message can be limited to some pages and some countries. | Header › "Announcement bar" |
| **Track123** (order tracking) | Page `/pages/track-order`:<br>- a tracking number opens 17TRACK in a new tab;<br>- an order number sends a request to your store e-mail. | Pages › track-order template |
| Content protection | Blocks right-click and text selection (not in form fields). It only discourages casual copying. | Theme settings › Content protection |

Not included: the **Klaviyo** signup popup. It was out of scope. If you keep using Klaviyo, turn its app embed on in
the new theme.

**Prices.** The theme shows each price from the product's variants, in USD. It never invents a price. The only
amounts typed into the offer settings are US values that match tomorrow's discounts:

- the fire guard tier totals $59.98 / $89.96;
- the visor tier totals $59.99 / $74.99;
- the reward values $49.99 (Lifetime Warranty) and $3.99 (free shipping), used only if the products are missing.

Your own texts also contain a few prices (the Family Hero Kit price list tab, the Christmas text). They use US prices,
except the kit description's "$99.99" (question 18).

---

## 2. How to upload (and what not to do yet)

> Done on 11 December 2026: the theme is live and the store data is in place (see "Live status" above). The text
> below is kept for reference; where it says "do not publish" or "leave gifts off", that no longer applies.

1. Shopify admin › **Online Store › Themes**.
2. Theme library › **Add theme › Upload zip file** › choose `novacare-theme.zip` › Upload.
3. The theme appears in the theme library, unpublished. **Do not click "Publish".** You can rename it with "…" ›
   Rename.
4. Use "…" › **Preview**, or **Customize**, to look at it. Your current live theme stays untouched.
5. Right after the upload, check the three offers: Customize › top menu **Products** › **Default product** ›
   "Product information" › block "Bundle offer". "Add free gifts to the cart" must be **unticked**. Check the
   **fire-guard** and **visor** templates the same way. It is off in the ZIP; this check is a safety habit.

**What looks unfinished in the preview until tomorrow's admin work is done.** Nova only has the main device today,
so:

- the other product pages, the gift thumbnails, the add-on checkboxes, the collection grid, the menus, the blogs and
  the cart's "You may also like" fill in once the products, pages, articles and menus are created;
- the device page shows the supplier's title, description and photos until the main product is updated (PLAN N4);
- review photos still load from Loox's image server (section 6).

**Theme editor edits stay in the uploaded copy.** A later ZIP from the team is uploaded as a new theme and does not
include your editor changes. Tell the team about any change you want to keep, so they can put it into the build.

---

## 3. Which template each product, page and blog uses

Tomorrow's admin step sets these through the API (`templateSuffix`). They are listed here so you can check them.

| Product (handle) | Template |
|---|---|
| `novacare-anti-choking-device` (the device; live handle `novacare-one-button-anti-choking-device`) | Default product (`product`) |
| `christmas-gift-service-🎁` | Default product (`product`). The offer and the device spec tab hide themselves on this product. |
| `adult-mask-child-mask`, `universal-guide-tube`, `express-shipping-protection`, `free-2-years-warranty` (Lifetime Warranty) | `accessory` |
| `novacare-fire-guard` | `fire-guard` |
| `novacare-2-in-1-day-night-anti-glare-visor` | `visor` |
| `novacare-emergency-access-pouch` | `pouch` |
| `novacare-emergency-fire-blanket` | `fire-blanket` |
| `novacare-family-hero-kit` | `family-hero-kit` |
| `novacare-first-aid-kit` | `first-aid-kit` |
| `xl-mask-extended-coverage` | `xl-mask` |

| Page or blog | Template |
|---|---|
| about-us, legal-disclaimer, regulatory-notice, shipping-refund-policy, terms-conditions, register-warranty, share-your-life-saved-story | Default page (`page`) |
| contact-us | Default page, recommended. Your page HTML draws the contact block, exactly as on live. Tomorrow's file is already set to this. The `contact` template (a theme form) is the alternative: question 13. |
| track-order (new; replaces `/apps/track-my-order`) | `track-order` |
| Blog **News** (`news`) | `news`: the blog list plus the newsletter, as on live. Tomorrow's file is already set to this. |
| Blog **Life Saved Stories** (`saved-lives`) and all articles | default (`blog`, `article`) |

Good to know:

- If Nova stores the Christmas product's emoji handle differently, it still uses the default template. Tomorrow's
  plan then adds a redirect from the old address.
- The admin's "Theme template" box may list only the templates of the *published* theme. Until NovaCare is
  published, the API is the reliable way to set them.
- To preview a template in the theme editor, pick it in the top menu (e.g. Products › accessory) and choose a
  product to show.

---

## 4. Before you publish: the order that matters

> Done on 11 December 2026: the theme is live and the store data is in place (see "Live status" above). The text
> below is kept for reference; where it says "do not publish" or "leave gifts off", that no longer applies.

The full steps are in `novacare-build/tomorrow/PLAN.md`. The order matters for three reasons:

- the discounts need the products first;
- the gifts need the discounts first;
- nothing is published before the checks pass.

1. **Products and US prices (PLAN N1–N4).**
   - Create the 12 new products with their exact handles, US prices and templates (section 3).
   - Update the main device: live title, description and photos, "1PCS" at $59.99. "1PCS" must be available,
     because the offer always adds the first available variant.
2. **Home page collection, pages, blogs, articles, menus, redirects and policies (PLAN N5–N11).**
   - Menus come after the pages, blogs and products exist.
   - The News blog gets the `news` template.
   - The redirects send the old device address and `/apps/track-my-order` to the new pages, and 9 dead article
     addresses to the closest existing article.
3. **The automatic discounts (PLAN N12), then their checks with gifts still OFF (PLAN N12b).**
   - Why first: the offer pages show tier totals and free gifts that only these discounts make true at checkout.
     Without them, checkout charges full price. Example: 4 fire guards cost $151.96 instead of the $89.96 shown.
   - The checks: draft-order totals, the tier carts (4 fire guards = $89.96, 3 visors = $74.99), and a test that
     Shopify does not add gifts by itself.
4. **Only when every check passes: turn ON "Add free gifts to the cart" (PLAN N12c).**
   - Do it in the three offer blocks (Default product, fire-guard, visor), then test one cart per tier.
   - Every gift line must show $0.00 and every total must match the page.
   - If anything is off, untick it again at once and fix the discount. The theme removes a gift that Shopify still
     charges, and the browser console then shows `[bundle offer] Removed gift lines that were still charged`.
   - One known case is acceptable: the pouch labels can swap (section 6, "Only if gifts are switched on").
5. **Shipping (PLAN N13).** Free shipping must come from exactly one place (question 2). If you pick "option A"
   (orders from $37), also set Theme settings › Cart › **Free shipping threshold** to 37, so the cart shows the
   progress bar.
6. **Checkout branding (PLAN N14), only with your OK.** A theme cannot style the checkout. The logo, colours and
   buttons there are set separately; see `novacare-build/tomorrow/checkout/checkout.md`.
7. **Review photos (PLAN N15), any time.**
   - Upload the 488 review photos and video posters listed in `novacare-build/reviews/media_files.txt` (they are in
     the folder `novacare-build/reviews/media/`) to Content › Files, keeping their names.
   - The team then re-runs the reviews data tool and updates the theme's review files (appendix). After that, no
     photo loads from Loox any more.
8. **Collection filters.** Turn on the "Availability" and "Price" filters in the Shopify **Search & Discovery** app.
   The filter row on collection pages appears only once they exist, as on live.
9. **Final checks (PLAN N16), then publish with your OK.** Check:
   - the home page;
   - `/collections/all` (13 products, A–Z);
   - each product page;
   - each offer tier in the cart;
   - the track-order page, both blogs and the policies.

   The plan's theme condition (a charged gift line must never be called "FREE GIFT") is already met by this theme.

---

## 5. Theme settings worth knowing

In the theme editor, "Theme settings" and the sections and blocks are all in the left sidebar.

| What | Where | Shipped value |
|---|---|---|
| Content protection | Theme settings › Content protection › "Block right-click and text selection" | On. It never applies inside the theme editor. |
| Announcement bars | Header › "Announcement bar". Each message is a block with:<br>- "Show only on these pages": the page address contains one entry; `/` alone means the home page only;<br>- "Show only to visitors from": country codes. | Three messages:<br>- device pages: "Buy 2+ = Free Shipping \| Express Shipping Protection 3-5 Days" (US, IE, CA, NZ, AU);<br>- fire guard page: "Free Shipping On All Orders" (same countries);<br>- every page, UK visitors only: "Buy 2+ & Get Free Shipping · Ends May 31 · Ship from UK" (as live, question 16). |
| Free-shipping progress bar | Theme settings › Cart › "Free shipping threshold (store currency)" | 0, which means off (as live). Set 37 if you choose free shipping from $37. It hides itself for carts in another currency. |
| Shop Pay installments line under the price | Product information › block "Price" › "Show Shop Pay installments" | On where live shows it (accessories, visor, pouch, fire blanket, first aid kit, XL mask, Family Hero Kit). Off on the device, fire guard and Christmas pages, as live. Shopify writes the text, and only when Shop Pay Installments is on in Settings › Payments. |
| Long reviews | Product templates › "Product reviews" › "Cut long review texts after" | 500 characters, as live. The popup always shows the full text; 0 shows full texts on the cards. |
| "Write a review" button | "Product reviews" › "Write a review" button | "Open a review form (sent to the store email)". Also possible: a link, an e-mail, or hidden. |
| Bundle offer | Product information › "Bundle offer" | "Add free gifts to the cart" **off**; "Skip the cart and go to checkout" **on** (as live); "Only for products (handles)" keeps each offer on its own product. |
| Sticky add-to-cart bar | Product information › "Show sticky add-to-cart bar", "Price in the bar" | Device and fire guard: the unit price, as live. Visor: the selected bundle total (question 21). |
| Visor's dark look | Visor template:<br>- the "Product information" colours (background #0B0B0B, text #C9CED6, titles white, prices and buttons #FFC629);<br>- its 7 "Custom Liquid" sections (your own HTML and CSS). | The third Custom Liquid section (the visor FAQ) also turns the footer black and gold, on the visor page only. |
| Cart drawer social proof | Section "Cart drawer" (selecting it opens the drawer) › "Show recent orders badge", badge title and text | "65+ orders / in the last 24h": static text copied from live (question 12). |
| Desktop menu width | Header › "Show the full menu from screen width" | 1280 px. Narrower screens use the menu button. Raise it if you add menu items and the header gets crowded. |
| Button arrow on phones | Theme settings › Buttons › "Show the arrow on touch screens" | On, as live. The newsletter "Sign up" button has none, as live. |
| Footer waves | Footer › "Section divider" › Shape | "Waves (animated)". "Wave" is the still version. Visitors who ask for reduced motion see still waves. |
| Logo, favicon, sharing image | Theme settings › Logo and favicon | Already set to your live files. You can also set a sharing image in Online Store › Preferences. |
| Social links | Theme settings › Social media | Empty, as live. Filled links also appear in Google's data. |

Also, in the Shopify admin (not the theme), set **Settings › Store details › Store name** to "NovaCare". The theme
uses it in page titles, link previews, the footer copyright and Google's data. It also appears in checkout and
e-mails.

---

## 6. Known gaps and deliberate differences

**Still on outside services:**

- **Review photos and videos.**
  - The review photos (488 files) load from Loox's image server until step 7 of section 4.
  - The 10 review videos stay on Loox's video host: no MP4 could be captured (question 11).
  - Keep the Loox files available until both are moved.
- **New reviews.** The "Write a review" form e-mails your store through Shopify's contact form. There is no
  moderation queue, no photo upload and no automatic publishing. The team adds the reviews you approve with the data
  tool (appendix).
- **Order tracking.** The page shows no tracking data itself:
  - tracking numbers open 17TRACK in a new tab;
  - order numbers send you an e-mail request, and your team replies.
- **Your warranty registration page.**
  - Its form sends to an outside service (`warranty-validator.novacare.workers.dev`) that checks orders of the old
    store.
  - Its country popup and its flags (from flagcdn.com) are part of your page HTML too (question 14).
- **The share-your-story form** uses a placeholder Google Form id. It is broken on live too (question 15).

**Different from live, on purpose:**

- **Quick add.** Products with several variants show "Choose options", a link to the product page, instead of
  live's quick-add popup.
- **US offers and prices** on the device, fire guard and visor:
  - the device page does not have live's Canada-only compact offer widget;
  - the Christmas product shows no offer, because the offer is device content.
- **Small accessibility choices:**
  - gallery and slider dots sit a little further apart (bigger tap targets);
  - links inside text are underlined;
  - desktop drop-down menus open on click;
  - the empty cart drawer keeps a close button.
- **"Order by December 12"** disappears by itself after the deadline (question 1).

**How it was compared.** Screenshots of every page type were compared with the live store. The live shots were taken
in the Canadian market (CAD prices), so price differences were ignored. Content pages, blogs, policies and the 404
page differ by less than 3% of pixels. Product, collection, search and cart pages differ more, each for a known
reason:

- live's Canadian offer widget and Canadian review counts;
- the Shop Pay banner, which only the real store draws;
- the sample catalogue used offline;
- video frames caught at different moments.

**Only testable on the real store:**

- the checkout itself;
- Shop Pay and the other express checkout buttons, and the installments line;
- the native Buy X Get Y discounts (simulated offline);
- Shopify's date format;
- the collection filters (Search & Discovery);
- the theme editor itself;
- the iPhone keyboard on the first tap in search.

No screen-reader test was done. The gift logic was tested only on a copy with "Add free gifts" turned on and
simulated discounts.

**Only if gifts are switched on:**

- A charged gift already in a cart when the page loads is removed at the next cart change, not at once. Until then
  it shows "Gift" and its real price, never "free".
- Without JavaScript, removing a bundle line leaves its gift lines.
- The same offer added twice: the fire guard and visor tier discounts count once per order, so checkout can charge
  more than the two totals shown (question 5).
- Device Buy 2 with the add-on pouch: if Shopify gives the free pouch to the add-on line, the "Gift" and "FREE"
  labels swap between the two pouch lines. The total stays right.

**In your own content (not theme code):**

- **Low contrast.** The red bold text (#ef4444) in the "4 minutes" Custom Liquid block (6 product templates) and the
  fire guard's "5 minutes" block: use #dc2626. The orange "mail" button (#e8732c) in the Contact Us page HTML: use
  #c2410c.
- **Google data.** 32 blog articles carry their own Product data without a price or rating, so Google Search Console
  will list them as invalid. Remove that block from the articles, or ignore the report.
- **Low-resolution photos.** Upload bigger originals:
  - the home "One Button. One Second." banner is 626 px wide on a 1440 px slot (use at least 2000 px);
  - `Adult_Mask.jpg` is 600 px (use 1200 px or more);
  - the "It's 2026. One button is all it takes." video on 8 product pages exists only at 270×480, so it looks soft.

  The share-your-story page shows a 1920 px PNG in a 626 px slot: add `&width=1300` to its URL.
- **Support e-mail.** `support@novacareus.com` appears in 9 product templates (FAQ and Custom Liquid), on the
  track-order page and in 7 of your page texts (about us, contact, the legal and policy pages) (question 20).
- **Text details.**
  - The Family Hero Kit description says "$99.99 — a $52.96 saving" (question 18).
  - The terms-of-service policy keeps live's "[LINK]" placeholder.
  - One article date depends on the store time zone (question 19).

---

## 7. Improvements over the live store

- **Real review numbers.** The badges count the real reviews (device 885, masks 159, …), never a made-up total.
  Products without reviews say "No reviews yet".
- **No error text.** Live prints "Liquid error … '-Infinity'" in 10 product pages. This theme never prints one.
- **The stale fire guard announcement date ("End October 31") was dropped.** The bar now says "Free Shipping On All
  Orders".
- **The Christmas card video works.** On live it is an empty box in Chrome, Edge and Firefox. Ours plays, and loads
  only when it scrolls near.
- **The "Order by December 12" promise removes itself after the deadline.**
- **Typo fixed** on the home page: "for the a family" became "for the whole family".
- **Keyboard and screen readers:**
  - the menu, search and cart drawer keep the focus inside and give it back on close;
  - the focus stays on +/− after a cart update;
  - Enter in a cart quantity box updates the line instead of jumping to checkout;
  - a skip-to-content link, visible focus outlines and labelled buttons;
  - 24×24 px tap targets for the dots;
  - correct heading order on collection and search.
- **Reduced motion respected.** For visitors whose device asks for less motion:
  - autoplay videos wait behind a play button;
  - the ticker stops;
  - the footer waves stand still.
- **Google and link previews:**
  - structured data: the store, site search, breadcrumbs, products with real ratings and live prices, and blog
    posts;
  - product and article pictures in link previews;
  - one canonical address per page.
- **Speed:**
  - only the main picture loads first;
  - gallery and Christmas videos load on demand;
  - images are sized to their slots;
  - all scripts are deferred.
- **An honest cart.** A gift that Shopify still charges shows "Gift" and its real price, never "free".
- **The header no longer breaks between 990 and 1279 px wide.** Live's menu grows to 4 rows and pushes against the
  logo. Ours switches to the menu button below 1280 px.
- **Very small phones (320 px):** two lines of your Custom Liquid that ran off the screen now wrap.
- **Broken article links repaired.** 17 links in 6 News articles point to a wrong website (claudeusercontent.com,
  the same as live). Tomorrow's article files now point them at your own pages, and the article page also repairs
  any such link that slips through. Links with the old device address go straight to the new device page.
- **Order tracking without an app.**
- **No style clashes.** Your own page HTML (contact, warranty, story pages) keeps its look: the theme avoids every
  class name your content uses.
- **Optional extra:** a free-shipping progress bar in the drawer and the cart page (off by default, as live has none).

---

## 8. Open questions for you

**Urgent (before 12 December):**

1. **Christmas.** The device page says "Order by December 12 — it's under the tree before Christmas Eve". What should
   it say from 13 December? When should the Christmas section and the "Christmas Gift Service" product come down?
   Today only that one line removes itself, at the end of 12 December (midnight US Eastern time).

**Before publishing (these change what shoppers pay or see at checkout):**

2. **Free shipping.** Copy the old store's own rule, use option A (orders from $37 with rates up to $9; then a single
   device also ships free), or use option B (exact per offer; needs a delivery-discount app or shipping profiles)?
3. **US fire guard deal.** Does "Buy 1" already unlock free shipping in the US, and up to which shipping rate? The
   theme unlocks it at Buy 1.
4. **Gift toggle.** OK to switch on "Add free gifts to the cart" as soon as the discounts pass their checks, even if
   the theme is already published by then?
5. **Same offer added twice.** Keep "once per order" (checkout then shows more than the two totals), or use per-item
   discounts for the fire guard?
6. **Visor prices.** What should "2 Visors" and "3 Visors" cost if the old store's prices cannot be read? They are
   not guessed. The offer itself always adds "1 Visor" × 2 or × 3.
7. **Guide tube.** Is one "Universal Guide Tube" a pair? The offer says "+ FREE 2 / 4 / 8" and adds 1 / 2 / 4. If it
   is a pair, consider naming the product "Universal Guide Tube (2-Pack)"; if not, the labels should say 1 / 2 / 4.
8. **Checkout look.** An exact copy of the old store's checkout, or the storefront look (`checkout/branding.json`)?
9. **Main product.** Remove the supplier photos, the compare-at price and the weight on the first variant?

**Content and links (any time):**

10. **Trustpilot.** "Read more reviews" in the device story links to your existing Trustpilot profile (the one with
    the 4.6 rating), exactly as on live. Keep it, drop it, or switch it once a novahcare.us profile exists?
11. **Review videos.** Can you export the 10 review videos from Loox as MP4? Please keep the Loox files until the
    photos and videos are on Nova.
12. **Cart drawer.** Keep the static "65+ orders in the last 24h" badge, or change or hide it?
13. **Contact us.** The default page (your own HTML, as on live; recommended) or the theme's contact-form template?
14. **Warranty registration.** Who updates the warranty-check service for Nova orders (and allows novahcare.us)? Keep
    the popup that sends non-US/AU visitors to novacare-official.com?
15. **Share your story.** Which Google Form should the story form send to?
16. **UK bar.** It says "Ship from UK" while the articles say "Ships from USA", and "Ends May 31". Keep, edit or
    delete it?
17. **Article life-saved-168** contains topctrading@gmail.com, as on live. OK to publish it on Nova?
18. **Family Hero Kit.** The description says "$99.99 — a $52.96 saving", but the US price is $89.99 (a $62.96
    saving). Keep the live text or correct it?
19. **Time zone.** The old store shows dates in UTC−3. Under a US time zone, one article ("NovaCare vs Sonmol") shows
    24 instead of 25 April. Which time zone should Nova use?
20. **Support e-mail.** Keep support@novacareus.com in the product pages, the tracking page and your page texts, or use
    a Nova address?
21. **Sticky bar price (optional).** On the device and fire guard pages the bar shows the single-unit price, as live.
    Should it show the selected bundle total instead, as on the visor page?

---

## 9. Technical appendix (for the team)

All paths are relative to `/home/user/test`.

**Product templates are generated, not hand-written.**

- `templates/product*.json` (9 files) are built from the specs in `novacare-build/specs/`:
  - `product-main/main_instance*.json`;
  - `product-lower/instances*.json` and `product-lower/content/*`;
  - `reviews/instance.json`.
- To change a product page, edit the spec JSON, then:
  ```
  python3 novacare-build/scripts/assemble_templates.py           # writes templates/product*.json
  python3 novacare-build/scripts/assemble_templates.py --check   # must exit 0: templates equal the specs
  ```
- A change made in the theme editor on Shopify is not in the specs. Copy it back into the spec before the next ZIP.

**Reviews data tool** (`novacare-build/reviews/README.md`):

```
# after the 488 files are in Content › Files:
python3 novacare-build/reviews/build_reviews_data.py --nova-files --media novacare-build/reviews/media
node novacare-build/scripts/lint.js novacare-theme/snippets/review-summary.liquid novacare-theme/assets/reviews-data-*.js
```

- It rewrites `assets/reviews-data-*.js` and `snippets/review-summary.liquid`.
- `--media` points the tool at the kept copy of the photos, in case the build's scratch folder is gone.
- If Shopify renamed an uploaded file, map it in `novacare-build/reviews/media_url_map.json` (create the file if it
  does not exist) and run the tool again. MP4 review videos go in the same map.
- New reviews are records added to `novacare-build/reviews/capture/<handle>.json`, followed by a re-run.
- Then either push the changed files to the Nova theme (PLAN N15 step 3) or build a new ZIP.

**Checks and packaging:**

- `validate_theme.py` now also checks two Shopify rules the offline engine missed: no `}` inside an output tag, and
  no translation over 1000 characters (or more than 3400 keys). `package_theme.py` also runs
  `scripts/liquid_parse_check.rb` (needs `gem install liquid`), a strict parse with the official Liquid parser.
- Translations read by scripts must end in `_html`: Shopify HTML-escapes every other translation.

```
python3 novacare-build/scripts/validate_theme.py novacare-theme     # Shopify upload rules: must say 0 errors
node novacare-build/scripts/lint.js                                 # Theme Check + project rules: 0 errors
cd novacare-build && node harness/render.js --all --strict          # offline render of every template
python3 novacare-build/scripts/package_theme.py                     # writes dist/novacare-theme.zip
```

- `package_theme.py` puts the theme folders at the ZIP root and leaves out hidden and dev files.
- It then extracts the ZIP and validates the extracted copy.
- The 3 lint warnings left are the font preload tags in the layouts. They are known and harmless.

**Tomorrow's payload patches** (owner: whoever runs tomorrow's admin work):

```
python3 novacare-build/specs/r6/fix_tomorrow_payloads.py --apply
```

- **Already applied on 11 December:** the files in `novacare-build/tomorrow/` carry the changes. Run it again after
  any later `tomorrow/tools/build_*.py` run, then `tomorrow/tools/validate.py`. A second run changes nothing.
- It does four things:
  - points the 17 wrong-host article links at your own pages;
  - sets the News blog template to `news`;
  - adds 9 redirects for dead article links;
  - sets contact-us to the default page template.
- For the contact-form template instead (question 13): re-run the pages builder, then the patch with `--skip P8`.

**After the upload, check on Nova:**

- `/collections/all` and the cart's "You may also like" start with Adult Mask + Child Mask, Christmas Gift Service,
  Express Shipping Protection, Lifetime Warranty (A–Z, as live). If not, choose a collection in the cart template's
  "You may also like" section.
- Dates print as "June 7, 2026". If Nova prints "June 07, 2026", add `date_formats.date` = `%B %-d, %Y` to
  `locales/en.default.json` with `novacare-build/scripts/merge-json.py`.

**Reports behind these notes:** `novacare-build/specs/r6/*.md`:

- `recheck.md`: the final independent check;
- `critic.md`: coverage and links;
- `qa-visual.md`, `qa-journey.md` and `qa-platform.md`;
- `package.md`: this packaging round.
