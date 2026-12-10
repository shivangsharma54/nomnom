# Issue 01, The Birthday Edition, for Namrata

A pink, flip-through magazine website. On a laptop it opens as a two-page spread with a real page curl that follows your cursor. On an iPhone each page fills the whole screen and you swipe to turn it.

## 1. Photos (already done)
All 15 photos are already in `photos/`, resized for fast loading. To swap one, keep its file name (e.g. `04.jpg`). If a crop cuts off her face, change its `focus` value in `js/content.js` (for example `"50% 20%"` keeps more of the top).

To start from scratch, put 15 photos in the `photos/` folder named `01.jpg`, `02.jpg` … `15.jpg`.
(`.jpeg`, `.png` and `.webp` work too. HEIC photos straight from an iPhone **won't** work in every browser, so export them as JPG first.)

Which photo goes where is listed at the top of `js/content.js`. A few tips:
- **01 (cover)**: a portrait photo with some space above her head. The name sits at the top.
- **04 and 11**: full-page photos, so portrait (tall) works best.
- **13 and 14**: photobooth frames, landscape or square crops.
- Resize to about **1600 px** on the long side so the site loads quickly on mobile data.

**Magazine-style cover (optional):** on iPhone, open her photo, long-press her, then use *Copy* or *Share* to save the cut-out as a PNG. Save it as `photos/01.png`, set `photos.cover` to `"photos/01.png"` and `coverCutout: true` in `content.js`. Her name will then sit *behind* her, like a real magazine cover.

## 2. Words (already written, edit anything)
Open `js/content.js` and change anything in quotes: her name (shown in capitals on the cover), the date, the letter, the 10 things, the timeline dates, the stats, the coupons… You don't need to touch any other file.

## 3. Preview it
Double-click `index.html`, or for the most accurate preview run this in the folder:

```
python3 -m http.server 8000
```
Then open http://localhost:8000.
Navigate with **arrow keys**, by **clicking a page**, or by **dragging a corner**.

To test the phone layout, open the browser dev tools and turn on device mode (iPhone, 402 × 874).

## 4. Put it online (free)
Any static host works. The easiest:
- **Netlify Drop**: go to app.netlify.com/drop and drag this whole folder onto the page. You get a link immediately. Rename the site to something hard to guess.
- **Vercel** or **Cloudflare Pages** work the same way.
- **GitHub Pages** also works, but a public repo makes her photos public, so use a private repo with Pages or one of the options above.

The page has `noindex` set so search engines won't list it. Still, anyone who has the link can open it.

## 5. The iPhone experience
- Every page fits the full screen. Swipe left/right (or drag from the edge) to turn.
- For a true full-screen version with no Safari bars: *Share → Add to Home Screen*. It opens like an app.

## Files
```
index.html            page shell
js/content.js         ← all the text and photo names (edit this)
js/app.js             builds the pages, handles flipping/resizing
js/page-flip.browser.js  page-curl engine (StPageFlip, MIT, slightly patched)
css/style.css         all the styling (colours at the top)
fonts/                Playfair Display, Allura, DM Sans (bundled, works offline)
photos/               your 15 photos go here
```
