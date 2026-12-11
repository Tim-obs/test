# PLAN: Shopify admin work, NovaCare US (source, novacareus.com) → Nova (novahcare.us)

Everything in this folder was prepared from the public crawl. **Nothing was written to any store.**
The payload files are `{"_meta": …, "mutation": "<name>", "variables": {…}}`. Only `variables` is sent;
`_meta` explains where each value comes from.

## 0. Ground rules for the day

- **Source store: read only.** Every S-step is a query. No mutation is ever sent to the source.
- **Nova: write in the order below.** Send one mutation at a time. **bulkOperationRunMutation is blocked**, so
  every record is its own call. For each step, run the **first record alone**, read `userErrors`, compare the
  read-back, and only then loop over the rest.
- **The theme is NOT published** (theme files, `themePublish`, "Publish" in the editor) without the merchant's explicit
  OK. The theme is built separately in `/home/user/test/novacare-theme`, which is not part of this plan.
- **Input shapes are unverified.** shopify.dev was blocked in this session; `_meta.shapes` says so in every file.
  If Shopify rejects a field, look it up in the API schema (2025-07 or newer), fix the payload, and note the fix.
  If shopify.dev should be used for this, it has to be allowed in the session's network settings.
- **Placeholders** look like `<<GID:product:<handle>>>`, `<<GID:variant:<handle>:first|default|<title>>>`,
  `<<GID:page:<handle>>>`, `<<GID:blog:<handle>>>`, `<<GID:menu:<handle>>>`, `<<GID:collection:frontpage>>`,
  `<<GID:publication:online-store>>`. Keep every id you learn (from lookups and mutation results) in
  `tomorrow/ids.json`, then render a payload with
  `python3 -I tools/resolve.py <file> ids.json [json-path]`. It refuses to print if a placeholder is left.
  `python3 -I tools/validate.py` re-checks all JSON and lists every placeholder (36 today).
- Access scopes needed on Nova: write_products, write_files, write_publications, write_online_store_pages,
  write_content (blogs/articles), write_online_store_navigation, write_discounts, write_legal_policies,
  write_shipping and write_markets (only if markets are copied). On the source, the matching read_* scopes.
- Rebuild a payload after editing a builder: `cd tools && python3 -I build_<x>.py` (products, pages, blogs,
  policies, nav, collections, discounts). All builders only read the crawl.

---

## Phase S: SOURCE store (read-only extraction). Connect the source store FIRST.

**S1. Identity check (1 query).** Stop if this is not the source store.
```graphql
query WhoAmI { shop { name myshopifyDomain primaryDomain { host } currencyCode plan { publicDisplayName } } }
```
Expected: primaryDomain.host = `novacareus.com`.

**S2. Extraction (≈20 queries plus pagination).** Use the queries already written in
`/tmp/claude-0/s/025389632190/scratchpad/extract/queries.md`, unchanged:
`Products`, `Collections`, `Files` (only to look up gid://shopify/MediaImage/40228558733545, the "Surprise Gift"
picture), `MFDefs` (owner PRODUCT, PRODUCTVARIANT, COLLECTION, PAGE, ARTICLE, BLOG, SHOP), `Pages`, `Blogs`,
`Articles`, `Menus`, `Redirects`, `MODefs` and `Metaobjects`, `ShopX` (shop settings, shopPolicies, shipsToCountries),
`Locations`, `Delivery`, `CheckoutProfiles` and `Branding`, `Markets`, `Apps`. Also run the three shipping queries in
`shipping.md` §2 (`ShipProfiles`, `ShipSettings`, `ShipDiscounts`) and this discounts query, which adds the
combination settings:
```graphql
query DiscountsFull { discountNodes(first: 100) { nodes { id discount { __typename
  ... on DiscountAutomaticApp { title status discountClass startsAt endsAt appDiscountType { title functionId app { title } } combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountAutomaticBasic { title status summary combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountAutomaticBxgy { title status summary combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountAutomaticFreeShipping { title status summary combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountCodeBasic { title status summary codes(first: 10) { nodes { code } } combinesWith { productDiscounts orderDiscounts shippingDiscounts } }
  ... on DiscountCodeBxgy { title status summary codes(first: 10) { nodes { code } } }
  ... on DiscountCodeFreeShipping { title status summary codes(first: 10) { nodes { code } } }
  ... on DiscountCodeApp { title status codes(first: 10) { nodes { code } } appDiscountType { title app { title } } } } } } }
```
Save every answer as `tomorrow/source/<QueryName>.json` (pages concatenated) before moving on.

**S3. Merge source facts into the payloads (no store calls).** Check each item:
1. **Products** (`products/*.json`): copy tags, productType, product category, metafields (needs metafield
   definitions on Nova first, see N1), weights, inventory tracking and policy, cost, HS codes, and collections
   membership. Also note which publications each product is on. Live only showed vendor "NovaCare", productType "" and
   tags [].
2. **Articles:** add `tags` to every article payload. Compare the 2 articles that are not in the atom feed
   (`news__anti-choking-device`, `news__best-anti-choking-device-toddlers`): their summary was rebuilt from page text.
   **Find articles missing from the 56:** the live news listing has 6 pages, so up to 36 articles, while 32 are
   known. For each missing article, build a payload from the source `Articles` data with the same rules (remap media
   through the image map, make links relative, keep support@novacareus.com).
3. **Blogs:** `commentPolicy` (CLOSED was inferred) and templateSuffix. The two live blogs use different templates.
4. **Menus:** the real titles/handles of the two footer menus (`navigation/menus.json` guesses `footer` = "Customer
   Care" and a new `terms` = "Terms").
5. **Redirects:** every source `urlRedirects` entry whose target exists on Nova, with targets mapped through
   `/products/novacare-one-button-anti-choking-device` → `/products/novacare-anti-choking-device` and
   `/apps/track-my-order` → `/pages/track-order`.
6. **Policies:** compare the bodies in `policies.json` with `shopPolicies`. Check whether the privacy policy is
   "automated" in the source admin; if it is, turn on automated management on Nova and skip PRIVACY_POLICY.
7. **Discounts:** copy the Kaching app discount's `combinesWith` into `discounts/gift-*.json`. List any discount codes
   the merchant wants on Nova (codes are not part of this plan). Get the **US** fire-guard deal from the Kaching
   admin.
8. **Shipping:** fill in the `deliveryProfileUpdate` template in `shipping.md` §3 and decide whether
   `discounts/optional-free-shipping.json` is needed.
9. **Checkout branding / markets:** keep the `Branding` and `Markets` answers for N13–N14.

---

## Phase N: NOVA writes (connect Nova)

**N0. Identity and ids (1 query).**
```graphql
query NovaIds {
  shop { name myshopifyDomain primaryDomain { host } currencyCode }
  publications(first: 20) { nodes { id name } }
  products(first: 50) { nodes { id handle title status } }
  pages(first: 50) { nodes { id handle title } }
  blogs(first: 20) { nodes { id handle title commentPolicy } }
  menus(first: 25) { nodes { id handle title isDefault } }
  collections(first: 20) { nodes { id handle title } }
}
```
Expected: primaryDomain.host = `novahcare.us`, and the only product is `novacare-anti-choking-device`. Write to
ids.json: `<<GID:publication:online-store>>` (the "Online Store" publication), `<<GID:product:novacare-anti-choking-device>>`,
`<<GID:blog:news>>` (if the default News blog exists), `<<GID:menu:main-menu>>`, `<<GID:menu:footer>>` and
`<<GID:collection:frontpage>>` (if present). Stop if any of the 12 new product handles or the 9 page handles
already exists on Nova, and ask.

**N1. Products: 12 × `productSet` (synchronous).** Files: `products/<handle>.json` (all except `*.update.json`).
Before this, create on Nova any **metafield definitions** that the source products use (from S2 `MFDefs`, with
`metafieldDefinitionCreate`), then add the metafields to `input.metafields`.
```graphql
mutation ProductSet($input: ProductSetInput!, $synchronous: Boolean!) {
  productSet(input: $input, synchronous: $synchronous) {
    product { id handle title status templateSuffix variants(first: 10) { nodes { id title price compareAtPrice sku } } }
    productSetOperation { id status userErrors { field message code } }
    userErrors { field message code }
  }
}
```
Check each: no userErrors, and `handle` is exactly the live handle. **christmas-gift-service-🎁**: if the returned
handle differs, record it, add a redirect (see N9) and update `<<GID:product:christmas-gift-service-🎁>>`.
Variants, prices and templateSuffix must match the file. Store the product and variant ids
(`<<GID:variant:<handle>:default>>`, and for the visor `<<GID:variant:novacare-2-in-1-day-night-anti-glare-visor:1 Visor>>`).

**N2. Publish: 12 × `publishablePublish`.** The `publish` block of each product file. productSet does not publish,
and live lists all 13 products in /collections/all. Add any other publications the source product is on.
```graphql
mutation Publish($id: ID!, $input: [PublicationInput!]!) {
  publishablePublish(id: $id, input: $input) { publishable { ... on Product { id handle } } userErrors { field message } }
}
```
Check: `query { product(id: "<id>") { onlineStoreUrl resourcePublicationsV2(first: 5) { nodes { publication { name } isPublished } } } }`.

**N3. Attach media: 12 × `fileUpdate` (44 existing Nova files).** `media.preferred_attach_existing.variables` of
each product file. The files were uploaded to Nova earlier, so they are re-used, not duplicated. Alt text is set in
the same call.
```graphql
mutation AttachFiles($files: [FileUpdateInput!]!) {
  fileUpdate(files: $files) { files { id alt fileStatus } userErrors { field message code } }
}
```
Check per product: `query ProductMedia($id: ID!) { product(id: $id) { media(first: 50) { nodes { id alt mediaContentType status } } } }`.
The order must equal `media.items` (live order). If it does not, send `media.reorder_if_needed` (0–12 calls):
```graphql
mutation Reorder($id: ID!, $moves: [MoveInput!]!) {
  productReorderMedia(id: $id, moves: $moves) { job { id done } mediaUserErrors { field message code } }
}
```
Fallback if `referencesToAdd` is refused: `media.files_alternative_for_productSet`, i.e. `files` in a second
productSet. This creates new file copies.

**N4. Main product update (1 lookup + 4 calls).** File: `products/novacare-anti-choking-device.update.json`.
Run `lookup.query`, then fill `<<GID:variant:novacare-anti-choking-device:first>>` (position 1, "1PCS").
1. `productUpdate`: title "NovaCare™ One-Button Anti-Choking Device", live description, SEO, templateSuffix null.
   ```graphql
   mutation MainUpdate($product: ProductUpdateInput!) {
     productUpdate(product: $product) { product { id title handle templateSuffix seo { title description } } userErrors { field message } }
   }
   ```
2. `productVariantsBulkUpdate`: **first variant price 69.99 only**. The supplier's other variants are not touched.
   ```graphql
   mutation MainPrice($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
     productVariantsBulkUpdate(productId: $productId, variants: $variants) { productVariants { id title price compareAtPrice } userErrors { field message code } }
   }
   ```
3. `fileUpdate`: attach the 13 live media (12 images + 1 video, gid://shopify/Video/47670513631468). Same mutation
   as N3.
4. `productReorderMedia`: puts the 13 live media first, in live order. Same mutation as N3.

Check: price 69.99 on variant 1. Bundle math 1/2/4 = 69.99/139.98/279.96. The 13 media come first. `_meta.optional_after_review`
lists merchant decisions: compare-at, weight, removing the supplier media.

**N5. Collection "Home page" (1 lookup + 1 call).** File: `collections/frontpage.json`. Run `lookup`, then
`if_exists` (`collectionAddProducts`), or `if_missing` (`collectionCreate` + `publishablePublish`).
```graphql
mutation AddToFrontpage($id: ID!, $productIds: [ID!]!) {
  collectionAddProducts(id: $id, productIds: $productIds) { collection { id handle productsCount { count } } userErrors { field message } }
}
mutation CreateCollection($input: CollectionInput!) { collectionCreate(input: $input) { collection { id handle } userErrors { field message } } }
```

**N6. Pages: 9 × `pageCreate`.** Files: `pages/*.json`: 8 live pages plus the new `track-order` (template
`page.track-order`). Not created: `data-sharing-opt-out` (Shopify's built-in "Your Privacy Choices"; turn it on in
Settings › Customer privacy if the source has it) and `does-not-exist-404` (crawler probe).
```graphql
mutation PageCreate($page: PageCreateInput!) {
  pageCreate(page: $page) { page { id handle title isPublished templateSuffix } userErrors { field message code } }
}
```
Check: handles unchanged. Re-read `register-warranty` and `regulatory-notice` (`query { page(id: "<id>") { body } }`):
they contain `<script>` and must be stored unchanged. Store `<<GID:page:<handle>>>`.
Page notes for the merchant and theme team (also in each file's `_meta`):
- `contact-us` gets templateSuffix `contact` because its content has no form, per the brief. Live uses the default
  template (no form). Set `null` to look exactly like live.
- `register-warranty`: a JS form POSTs {name, email, order_number} to `https://warranty-validator.novacare.workers.dev`
  (a Cloudflare Worker that presumably checks orders in the **source** store). For Nova orders it needs access to
  Nova and CORS for novahcare.us. A geo popup sends non-US/AU visitors to `https://novacare-official.com/pages/register-warranty`
  and has the placeholder domains `your-uk-store.com` and `your-ca-store.com`. The content hides the theme title with
  `.main-page-title, .page-title { display:none }`.
- `share-your-life-saved-story`: the `<form>` posts to `https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse`,
  a placeholder that is broken on live too. It needs a real Google Form id (fields entry.1000001–1000016).
- The merchant content CSS uses `nc-` class names (contact-us 10, share-your-life-saved-story 17, register-warranty 36).
  The new theme must avoid these exact class names.

**N7. Blogs (1 lookup + ≤ 2 calls).** File: `blogs/blogs.json`. New stores already have the "News" blog (handle
`news`). If it exists, use `if_handle_already_exists` (`blogUpdate`); create only `saved-lives`
("Life Saved Stories"). commentPolicy comes from S3.
```graphql
mutation BlogCreate($blog: BlogCreateInput!) { blogCreate(blog: $blog) { blog { id handle title commentPolicy } userErrors { field message code } } }
mutation BlogUpdate($id: ID!, $blog: BlogUpdateInput!) { blogUpdate(id: $id, blog: $blog) { blog { id handle title commentPolicy } userErrors { field message code } } }
```

**N8. Articles: 56 × `articleCreate`** (plus any found missing in S3). Files: `blogs/articles/<blog>__<handle>.json`:
news 32 (30 from the feed + 2 from the live pages), saved-lives 24. Add tags from S3 first.
```graphql
mutation ArticleCreate($article: ArticleCreateInput!) {
  articleCreate(article: $article) { article { id handle title isPublished publishedAt image { url altText } } userErrors { field message code } }
}
```
Check: handle unchanged, `publishedAt` equals the file's `publishDate` (original dates are kept), and the featured
image is present. SEO is set via metafields `global.title_tag` / `global.description_tag` where live had custom SEO
(all 32 news articles, 10 saved-lives). Read back one body that has a JSON-LD `<script>` to confirm it was stored
unchanged. Running 56 creates one at a time is fine for the rate limit; pause if `throttleStatus.currentlyAvailable`
gets low.

**N9. Menus (1 lookup + 3 calls).** File: `navigation/menus.json`. This must run after pages, blogs and products
exist. `menuUpdate` main-menu (8 items) and footer ("Customer Care", 4 items); `menuCreate` terms ("Terms", 4 items).
menuUpdate replaces Nova's default items.
```graphql
mutation MenuUpdate($id: ID!, $title: String!, $items: [MenuItemUpdateInput!]!) {
  menuUpdate(id: $id, title: $title, items: $items) { menu { id handle title items { title type url } } userErrors { field message code } }
}
mutation MenuCreate($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) {
  menuCreate(title: $title, handle: $handle, items: $items) { menu { id handle title items { title type url } } userErrors { field message code } }
}
```
Check: item URLs equal `_meta.items_live_to_nova[].nova_url`. "Order Tracking" must be /pages/track-order and
"All products" must be /products/novacare-anti-choking-device. Tell the theme team the handle of the second footer
menu.

**N10. Redirects: 5 × `urlRedirectCreate`** (+1 optional, + the source redirects from S3). File: `redirects.json`.
```graphql
mutation Redirect($urlRedirect: UrlRedirectInput!) {
  urlRedirectCreate(urlRedirect: $urlRedirect) { urlRedirect { id path target } userErrors { field message code } }
}
```
Check: `query { urlRedirects(first: 50) { nodes { path target } } }`. After the domain is live, also check that
https://novahcare.us/products/novacare-one-button-anti-choking-device and /apps/track-my-order answer 301.

**N11. Policies: 6 × `shopPolicyUpdate`.** File: `policies.json` (REFUND, SHIPPING, PRIVACY, TERMS_OF_SERVICE,
CONTACT_INFORMATION, LEGAL_NOTICE; TERMS_OF_SALE and SUBSCRIPTION are 404 on live, so leave them empty).
```graphql
mutation Policy($shopPolicy: ShopPolicyInput!) {
  shopPolicyUpdate(shopPolicy: $shopPolicy) { shopPolicy { id type title url } userErrors { field message code } }
}
```
Check: `query { shop { shopPolicies { type title url } } }`. The ToS keeps the live placeholder "[LINK]"; the
merchant should fill it in.

**N12. Discounts: 4 × `discountAutomaticBxgyCreate`** (+ optional 1 free shipping + 3 visor tiers). See
`discounts.md` for the design, the exact mutation texts, and what cannot be reproduced. Verify with the 8
`draftOrderCalculate` cases in `discounts/verify-draft-orders.json` (nothing is saved). Expected subtotals:
69.99 / 139.98 / 279.96 / 159.97 / visor 36.99 / 59.99 / 74.99 / fire guard 37.99, with every gift line 100% off.

**N13. Shipping (1 lookup + 1 `deliveryProfileUpdate`, + extra profiles if the source has them).** Follow
`shipping.md` §3. Copy zones and rates exactly from S2. Ask the merchant before activating any rate. Check: the
`NovaShip` query and the draftOrderCalculate shipping check.

**N14. Markets and checkout (only with the merchant's OK).** Recreate the markets seen on live (US primary; CA CAD,
AU AUD, IE EUR, NZ NZD, UK GBP; others USD) from the source `Markets` answer. Copy checkout branding with
`checkoutBrandingUpsert` (from the `Branding` answer; images must be Nova files). These are global settings that change
what buyers see right away.

**N15. Final checks (read-only).**
- `tools/validate.py` → 0 problems. All placeholders resolved in ids.json.
- Counts on Nova: 13 products (12 new + main), 9 pages, 2 blogs, 56+ articles, 3 menus, ≥ 5 redirects,
  6 policies, ≥ 4 automatic discounts.
- Storefront (only once the new theme is live or in preview): /, /collections/all (13 products), each product page,
  /pages/track-order, both blogs, one article per blog, /policies/*.
- **Theme publishing: only with the merchant's explicit OK.**

### Call budget (writes)
| Step | Calls |
|---|---|
| N1 productSet | 12 |
| N2 publishablePublish | 12 |
| N3 fileUpdate (+ reorder only if needed) | 12 (+0–12) |
| N4 main product | 4 |
| N5 collection | 1–2 |
| N6 pageCreate | 9 |
| N7 blogs | 1–2 |
| N8 articleCreate | 56 (+ missing ones) |
| N9 menus | 3 |
| N10 redirects | 5 (+1 optional + source) |
| N11 policies | 6 |
| N12 discounts | 4 (+4 optional) |
| N13 shipping | 1+ |

About 125 core writes plus about 25 lookups/checks, all single mutations (no bulk operations).

### Open questions for the merchant
1. Crossed-out bundle prices: Kaching shows $169.98 / $339.96, the theme's quantity-break block shows $159.98 / $299.96
   (the brief's numbers). Which pair?
2. `contact-us`: Nova contact template with a form, or the default like live?
3. Warranty registration worker and geo popup (register-warranty): who updates the worker for Nova orders and CORS?
   Keep the redirect to novacare-official.com?
4. Google Form id for "Share Your Life Saved Story" (the placeholder is broken on live too).
5. Free shipping rule for the visor and fire guard (not reproducible with a simple subtotal threshold), and the US
   fire-guard deal.
6. "Ship from UK" (announcement bar) vs "Ships from USA" (articles).
7. Main product: remove the supplier images, compare-at price and weight on the first variant?
8. Article life-saved-168 contains `topctrading@gmail.com` (kept as on live). OK to publish on Nova?
