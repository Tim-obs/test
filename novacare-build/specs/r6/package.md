# R6b package: final ZIP and merchant notes

Date: 2026-12-11. Role: package. I built the final ZIP, checked it, and wrote the merchant notes. **No theme code,
spec, template, locale, settings or `tomorrow/` file was changed.** No blocking problem was found, so nothing needed
a fix.

## 1. Files written

| File | What |
|---|---|
| `novacare-build/dist/novacare-theme.zip` | Rebuilt with `scripts/package_theme.py` (the previous interim ZIP was 589,468 bytes, sha256 d8d29f85…). |
| `novacare-build/dist/THEME-NOTES.md` | Notes for the merchant, in 9 sections: contents and replaced apps, upload, template assignments, publish order, settings, gaps, improvements, 21 open questions, technical appendix. |
| `novacare-build/specs/r6/package.md` | This report. |

`find novacare-build novacare-theme -newer specs/r6/recheck.md` (ignoring `harness/out`) lists only the ZIP and the
notes. My renders wrote only to the git-ignored `harness/out/` and to my scratch folder. I started no server and no
browser, so there is nothing to stop.

## 2. The ZIP

| Check | Result |
|---|---|
| Path | `/home/user/test/novacare-build/dist/novacare-theme.zip` |
| Size | 601,129 bytes (0.57 MB); 2,125,354 bytes uncompressed. The limit is 50 MB. |
| SHA-256 | `b0957c368af920f579082247f48caf1235c92bdd332a7340014b35e605f2e662` (re-packaged after the orchestrator restored the live Trustpilot link in `templates/product.json`; first build `1f4b92fe…8bae`) |
| Entries | 213 files, 0 directory entries, all deflate |
| Root | `assets config layout locales sections snippets templates`. `blocks/` is empty in the theme, so it is not in the ZIP (optional folder). |
| Per folder | layout 2, config 2, locales 1, sections 42 (40 sections + 2 group JSONs), snippets 54, templates 30, assets 82 |
| Depth | at most 2 (only `templates/customers/*`) |
| Hidden or dev files | 0: no dotfiles, `__MACOSX`, `~`, `.tmp`, `.bak`, `.orig` or `.lock`; no absolute or `..` paths; no non-ASCII names |
| Same as the theme folder | 213/213 files, 0 missing, 0 extra, 0 SHA-256 mismatches |
| `testzip()` | None (no CRC errors) |
| Largest entry | `assets/reviews-data-novacare-one-button-anti-choking-device-2.js`, 123,166 bytes |

`package_theme.py` output: "wrote …/novacare-theme.zip: 213 files, 0.57 MB" and, for its own extracted copy,
"40 sections, 0 theme blocks, 2.03 MB; 0 errors, 0 warnings".

## 3. Checks on a separately extracted copy

I unzipped the ZIP to a fresh folder in my scratch area (`tmp/package/extracted`) and ran:

| Check | Result |
|---|---|
| `validate_theme.py <extracted>` | 0 errors, 0 warnings; exit 0 |
| `node harness/render.js --all --strict --theme <extracted>` | 30/30 templates rendered; exit 0 |
| Strict render matrix (`tmp/package/matrix.sh`) | **57/57 pass**. It covers: the device (default, 2 variants, `--missing-gifts`), Christmas, the 4 accessory handles, fire guard, hero kit, pouch, fire blanket, first aid kit, XL mask, visor; carts (empty, device1, device2gifts, giftCharged, pouchMix, device2gifts with bxgy and with none); 9 pages, page.contact, page.track-order; blog.news (+p2), saved-lives (+p2), 2 articles; collection all (+p2), frontpage, list-collections; search (query, empty, no match); 404; password; gift card; 7 customer templates. |
| Bad-string scan over 87 renders | 0 "Liquid error", 0 "translation missing", 0 NaN, 0 Infinity, 0 "5,241", 0 claudeusercontent, 0 "Could not find asset", 0 visible "undefined", 0 "[object Object]", 0 Trustpilot links to novahcare.us |
| `lint.js --theme <extracted>` | 0 errors, 3 warnings (AssetPreload font preloads: `layout/theme.liquid:15,18`, `layout/password.liquid:13`; the known baseline) |

Template content, checked in the extracted templates:
- Offers exist only in `product.json` (only_handles: both device handles), `product.fire-guard.json` (tier totals
  59.98 / 89.96) and `product.visor.json` (59.99 / 74.99). All three have `add_gifts` false and `skip_cart` true.
  Reward fallbacks are "$49.99" / "$3.99".
- `show_buy_now` is false in all 9 product templates.
- CA values: the only "69.99" is a customer's review text ("They wanted 69.99 for it") in
  `snippets/review-summary.liquid` and `assets/reviews-data-universal-guide-tube.js`. There is no 55.00, 88.00,
  110.00, 109.00 or 163.00, and no fake count (5,241 / 3,543 / 1,522 / 1,865).
- External hosts:
  - images.loox.io: 626 references (review photos, until N15).
  - cdn.shopify.com: 205.
  - The Loox Cloudflare Stream host: 10 (review videos).
  - t.17track.net: 2. fonts.shopifycdn.com: 2. schema.org.
  - claudeusercontent.com: 3, only as the match patterns of the article link guard.
  - No kaching, klaviyo, geojs or cjdropshipping. "annify", "track123" and "synctrack" appear only in comments.

## 4. Final gates (run on the theme folder, after writing the notes)

| Gate | Result |
|---|---|
| `python3 novacare-build/scripts/validate_theme.py novacare-theme` | exit 0: "40 sections, 0 theme blocks, 2.03 MB; 0 errors, 0 warnings" |
| `node novacare-build/scripts/lint.js` | exit 0: 0 errors, 3 warnings (the same AssetPreload baseline). I touched no theme file. |
| `python3 novacare-build/scripts/assemble_templates.py --check` | exit 0: all 9 templates unchanged; "13 product payloads … all assigned to built templates" |
| ZIP | SHA-256 unchanged; no theme file is newer than the ZIP |

## 5. Notes file: decisions and corrections

- **Sources merged:**
  - recheck.md (remaining issues and known gaps);
  - critic.md (coverage, MQ1–MQ5);
  - fix.md (P1–P14);
  - the three QA reports (merchant notes);
  - `tomorrow/PLAN.md` (N1–N16, Q1–Q13), `discounts.md` and `checkout/checkout.md`;
  - `reviews/README.md`.
- **Open questions:** 21 in total, with no duplicates.
  - MQ1–MQ5 and Q1–Q13 are merged (MQ2/P9 into the guide tube question, MQ4 into the review videos question).
  - Added: the time zone, the support e-mail and the optional sticky bar price.
- **Corrections against the QA merchant notes:**
  - The 500-character review cut is the "Product reviews" setting **"Cut long review texts after"** (500 in all 9
    templates). "Shorten long reviews" is the line-based setting (0).
  - "Contact page must use page.contact" (qa-platform) is superseded. The critic, qa-visual and P8 recommend the
    default page template, which matches live (1.4% vs 28.6%). The notes recommend the default and leave the choice
    to the merchant (question 13).
  - The low-contrast red is in `.ncm-4min-body strong` (6 templates) and `.ncm-5min-body strong` (fire guard), not
    in the "VS" title gradient.
- **Verified before writing:**
  - installments on/off per template (live parity: on in 7 templates, off on device, Christmas and fire guard);
  - sticky bar price (unit, except visor: selection);
  - the console message text in `assets/bundle-offer.js`;
  - locale strings ("No reviews yet", "Choose options");
  - the content-protection exemptions (form fields, theme editor);
  - the free-shipping currency guard;
  - the warranty page hosts;
  - the Christmas deadline (2026-12-13 05:00 UTC);
  - the payload patch items (P2/P10, P3, P4 with 9 redirects, P8).

## 6. Observations for the orchestrator (no action taken by me)

1. `fix_tomorrow_payloads.py --apply` has not been run yet. Its effect is described in the notes' appendix; use
   `--skip P8` only if the merchant picks the contact form (Q2/question 13).
2. `tomorrow/PLAN.md` N12c still says the theme's product templates are stubs with no offer block. That is out of date:
   the ZIP carries the three offers. The notes say so.
3. PLAN N12c's device Buy 2 + add-ons acceptance check expects the gift pouch line ×2 at $0.00. With the current theme,
   the free pouch landing on the add-on line shows as swapped labels with the right total (qa-journey §6 item 2). The
   check should accept either allocation; the notes say so.
4. MQ3 is time-sensitive: the "Order by December 12" line removes itself at 2026-12-13 05:00 UTC.
5. The harness mock page bodies (live crawl) still say "novacareus.com". The `tomorrow/pages` payloads already say
   novahcare.us for the website, but keep `support@novacareus.com` in 7 page texts (question 20).

## 7. Scratch files

All are under `/tmp/claude-0/s/025389632190/scratchpad/build/tmp/package/`:

| File | Content |
|---|---|
| `extracted/` | the unzipped copy |
| `validate-extracted.json` | validator result on the copy |
| `render-all-strict.log` | the `--all --strict` render log |
| `matrix.sh`, `matrix.log`, `renders/` | the strict render matrix |
| `lint-extracted.log`, `lint-theme.log`, `lint-final.log` | lint logs |
| `assemble-check.log`, `assemble-check-final.log` | generator check logs |
| `validate-final.log` | final validator log |
