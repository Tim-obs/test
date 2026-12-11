# page / share-your-life-saved-story (instance of `main-page`, default `page.json`)

- Live https://novacareus.com/pages/share-your-life-saved-story -> Nova `/pages/share-your-life-saved-story`.
  Shots: `shots/page__share-your-life-saved-story_desktop.png` (1440 x 3202), `..._mobile.png` (390 x 3978).
- Content source (verbatim): `/home/user/test/novacare-build/tomorrow/pages/share-your-life-saved-story.json` (body = merchant `<style>` + `.nc-report-page`;
  its one image already points to the Nova CDN:
  `https://cdn.shopify.com/s/files/1/0868/9988/4268/files/LIFE_SAVED_STORY_329cb2e1-e35f-4133-8174-c8f896f8e807.png`, 1920 x 1080, alt "").

## 1. Content (outline)
- `.nc-report-hero`: tag "your story could save another family!" (uppercased by CSS); h1 = the image + "Have You Used NovaCare To **Save A Life**?"
  ("Save A Life" span #f5d020); p "If you have used your NovaCare in a choking emergency, please fill out the form below to receive a free replacement
  of your NovaCare unit."; `.nc-badge` "We'll Replace Your Device - Free".
- `.nc-stats-bar`: "173+ Lives Saved" / "1,600+ Families Protected" / "1 Press Is All It Takes".
- `.nc-section-title` h2 "Incident Details" + "Please fill out the form below to share your story and receive a free replacement unit."
- `form.nc-form` (POST, target _blank) with 4 groups (h3): Personal Information (Full Name*, Email*, Phone Number*, Order Number),
  Patient Information (Patient's Name*, Patient's Age*, Date of Choking Incident* (date), Patient's Gender (select)),
  NovaCare Device Information (4 required selects: relation, place, cause, alone), Incident Details (presses select*, story textarea*,
  recommend select), consent checkbox*, note "After submitting, our team will verify your story and send you a free replacement NovaCare unit
  within 5-7 business days.", submit "Submit Your Story". Field names `entry.1000001` ... `entry.1000016`; option lists are in the payload.

## 2. Layout (measured)
| block | 1440 | 390 |
|---|---|---|
| page h1 (2 lines) | 726 x 136, mb 40 | 360 x 104, mb 30 |
| `.nc-report-page` (max 900 -> limited by the 726 wrapper, padding 40 20 80, system font) | 726 x 3024.9 at y 176 | 360 x 3843.3 at y 134 |
| `.nc-report-hero` (gradient 135deg #1f4f7a -> #0d2d4a, radius 12, padding 50 30 / 35 20 mobile, centred text) | 686 x 752.1 | 320 x 632.6 |
| hero image inside the h1 (radius 12) | 626 x 352.1 | 280 x 157.5 |
| hero h1 text (Poppins via the theme h1 rule, ls 0.78px) | 36px / 43.2px 800 white | 26px / 31.2px |
| `.nc-stats-bar` (3 columns; num 32px 800 #1F4F7A, label 13px uppercase #777) | 686 x 85 | 320 x 173.4 (stacked) |
| `.nc-section-title` (h2 22px 800 ls 2px uppercase) | 686 x 89.1 | 320 x 116.1 |
| `.nc-form` (padding 40, radius 12, border 1px #e8e8e8; rows 2 x 292 gap 20; inputs 45 high) | 686 x 1843.8 | 320 x 2666.3 (1 column) |
| submit `.nc-submit-btn` | 604 x 52 | 278 x 52 |
| section height | 3200.9 | 3977.3 |

## 3. Implementation / fixes
- No section-specific code (`templates/page.json`). Reserved merchant classes: nc-badge, nc-checkbox-group, nc-form, nc-form-group, nc-form-row,
  nc-form-section, nc-replacement-note, nc-report-hero, nc-report-page, nc-req, nc-section-title, nc-stat-item, nc-stat-label, nc-stat-num,
  nc-stats-bar, nc-submit-btn, nc-tag. COLLISIONS with the theme today: `.nc-badge` and `.nc-form-row` (base.css / main-contact / main-article) -> rename the theme ones.
- BROKEN on live: the form action is `https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse` (placeholder) - every submission is lost.
  Proposal (merchant decision): (a) merchant supplies the real Google Form id + entry ids and the body is updated; or (b) Nova template
  `page.share-story.json` = `main-page` + a native `story-form` section (`{% form 'contact' %}`, same labels/fields as `contact[...]`,
  tag `contact[tags]=life-saved-story`) and the merchant form removed from the body. Default for launch: keep the body verbatim (as live).
