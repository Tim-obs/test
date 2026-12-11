# Native product reviews (no review app)

The Nova theme shows the product reviews itself; it does not use Loox or any other review app. This folder
holds the tool that turns the review capture into theme files, and the capture itself.

| Path | What it is |
|---|---|
| `build_reviews_data.py` | The generator (Python 3, standard library only). |
| `capture/` | The review capture: `summary.json` (live totals per product) and one `<handle>.json` per product (every review, in the live widget's featured order). This is a copy of the build capture's `src/apps/reviews/`. |
| `media_files.txt` | The media files the data uses (`name<TAB>bytes`), written on every run. |
| `last_run.json` | Report of the last run (counts, chunk sizes, media map). |
| `media/` | The downloaded review photos and video posters: 509 files, about 41 MB, a copy of the build capture's `src/apps/reviews/media/`. The 488 files listed in `media_files.txt` (39.9 MB) are the ones the data uses; all of them are here. **This folder is the source for N15** (review media to Nova Files, `tomorrow/PLAN.md`). |
| `media_url_map.json` | Optional, not present yet: URL rewrites for the media (see "Media" below). |

## What it writes (in `novacare-theme/`)

- `assets/reviews-data-<key>.js`, `-2.js`, ...: every review of a product as compact records. Chunk 1 holds
  the first 48 featured reviews and is loaded as the section nears the viewport. The other chunks (about 120 KB
  each) load only when the shopper sorts, filters, pages past chunk 1 or opens a review that is not in chunk 1.
- `snippets/review-summary.liquid`: a `case` table, handle -> totals, used by the star badges and the
  section header. It also holds the first 12 featured reviews per product, so the section can render its
  first cards and the Product JSON-LD on the server.

Do not edit these files by hand; re-run the script. The theme files that use them are
`sections/reviews.liquid`, `assets/reviews.js`, `assets/section-reviews.css` and `snippets/review-badge.liquid`.

## Run

```
python3 novacare-build/reviews/build_reviews_data.py
node novacare-build/scripts/lint.js novacare-theme/snippets/review-summary.liquid novacare-theme/assets/reviews-data-*.js
```

| Option | Default | Use |
|---|---|---|
| `--src DIR` | `capture/` (the scratchpad capture if `capture/` is missing) | Where `summary.json` and the product files are. |
| `--media DIR` | `<src>/media`, else the scratchpad capture's `media/` | Only used to size the files in `media_files.txt`. Pass `--media novacare-build/reviews/media` once the scratchpad is gone. |
| `--theme DIR` | `novacare-theme/` | Theme root to write into. Earlier `reviews-data-*.js` files are deleted first. |
| `--map FILE` | `media_url_map.json` | Media URL rewrites, if the file exists. |
| `--nova-files` | off | Serve every captured photo and poster from Nova's Files (see "Media"). |
| `--ssr N` | 12 | Server-rendered reviews per product. |
| `--first-chunk N` | 48 | Reviews in chunk 1. |
| `--chunk-kb N` | 120 | Target size of the other chunks. |

The script exits with 1 if a data file is over 400 KB. `last_run.json` and `media_files.txt` are always
written next to the script, even with another `--theme`.

## Totals and handles

- When every review of a product was collected (all 13 products today: 1,517 reviews), the count, average and
  star distribution come from the collected reviews. Otherwise the live totals from `summary.json` are used,
  so the badges stay right even if the collection is partial.
- Products with no reviews (first aid kit, XL mask) get no entry. The badges then render nothing, and the
  section shows "No reviews yet" with the write button.
- Each product is listed under its live handle and under the Nova handles in `HANDLE_ALIASES` (for example,
  `novacare-one-button-anti-choking-device` is also `novacare-anti-choking-device`). If a Nova product has
  another handle, add it there and re-run. Alternatively, set the reviews section's "Review data handle"
  setting; that changes only the section, not the badges.
- Texts that name the old domain (`novacareus.com`) say `novahcare.us` instead. E-mail addresses such as
  `support@novacareus.com` are left as they are.

## Media

Today the review photos and video posters load from Loox's image CDN (`images.loox.io`). The 10 review
videos are HLS streams on Loox's Cloudflare Stream account. These keep working only while Loox keeps the
files. To move the photos and posters to Nova:

1. In the Nova admin (Content > Files), upload the files listed in `media_files.txt`, from
   `novacare-build/reviews/media/`, keeping their names.
2. Run `python3 novacare-build/reviews/build_reviews_data.py --nova-files`. Every photo and poster then
   points to `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/<name>`.
3. Open a few of those URLs to check them. If Shopify renamed a file (it adds a suffix when the name already
   exists), map it in `media_url_map.json` and run again:
   `{"by_file": {"<name in media_files.txt>": "<Nova file name or full URL>"}}`.

Videos: no MP4 files were captured (the stream host could not be reached from the build). To move them,
download each video as MP4, upload it to Files, and add it to the map. The key is the review id and the
media number from `capture/<handle>.json`:
`{"video": {"<review id>_<n>": "https://cdn.shopify.com/.../<file>.mp4"}}`. MP4 files play in a `<video>`
element. HLS links play natively where the browser supports them, otherwise in Cloudflare's player iframe.

`media_url_map.json` can also be a flat `{"<old url>": "<new url>"}` map, or hold `"by_url"` next to
`"by_file"` and `"video"`. A map entry always wins over `--nova-files`.

## New reviews

By default the section's write-review form sends the review (rating, name, e-mail, text, product) to the
store's contact e-mail through Shopify's contact form. The section can instead link to a page or a
`mailto:` address ("Write a review" settings). Nothing is published automatically. To publish a review:

1. Add a record to `capture/<handle>.json`. The minimum fields are:
   ```json
   {"id": "nova-0001", "rating": 5, "author": "Jane D.", "date_ms": 1796956936000, "body": "...",
    "disclosures": [{"key": "OnSiteReviewDescription"}]}
   ```
   Optional fields are `"verified": true`, `"item_type"`, `"reply"` (store reply), `"featured_rank"` and
   `"media"`. A review without `featured_rank` goes after the ranked ones in the default order; "Newest"
   sorting uses `date_ms`.
2. Re-run the script, lint, and upload the changed theme files. The totals update by themselves.

Disclosure keys are `VerifiedPurchaseDescription`, `VerifiedReviewDescription`, `ImportedReviewDescription`
and `OnSiteReviewDescription`; a review without any shows no disclosure. For an edited review,
use `{"key": "EditedReviewDescription", "date": <ms>, "reason": "..."}`. The texts are in
`locales/en.default.json` under `reviews.disclosures`.

## Record format (`assets/reviews-data-*.js`)

Each file calls one loader:
`window.NCReviewsData[key] = {meta, chunks: {1: [...], 2: [...]}}`. Only chunk 1 carries `meta`:
`n` count, `a` average, `d` distribution [5, 4, 3, 2, 1 stars], `c` reviews collected, `k` number of chunks.

| Key | Meaning |
|---|---|
| `i` | review id |
| `r` | rating 1 to 5 |
| `a` | author as shown ("Anthony B.") |
| `n` | avatar initial, only when it is not the first letter of `a` |
| `t` | date, Unix seconds |
| `b` | text |
| `v` | 1 = verified buyer |
| `s` | 1 = Shop app badge instead of "Verified" |
| `it` | item type ("Adult Mask") |
| `rp` | store reply |
| `d` | disclosure codes: `p` verified purchase, `o` verified by the store, `i` imported, `s` written on the site. Missing means `p`; empty means none. |
| `e` | edited: [Unix seconds, reason?] |
| `m` | media: `t` `p` (photo) or `v` (video), `s` thumbnail (for videos, the clean poster), `l` large photo (photos only), `u` video URL (videos only), `w`/`h` size, `c` placeholder colour, `a` alt text |

The server-rendered records in `snippets/review-summary.liquid` are described in that file's comment.
