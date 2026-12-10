/* Magazine engine — builds the pages from content.js and wires up the
   page-flip library. You shouldn't need to edit this file. */
(function () {
  "use strict";

  const M = window.MAGAZINE;
  const $ = (s, r = document) => r.querySelector(s);
  const stage = $("#stage");
  const scene = $("#scene");
  const label = $("#pageLabel");
  const hint = $("#hint");
  const isTouch = matchMedia("(hover: none) and (pointer: coarse)").matches;

  let flip = null;
  let layout = null;
  let currentPage = 0;
  let hintDone = false;

  /* ------------------------------------------------------------ helpers */
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Name in "Title Case" for handwritten bits (the masthead stays in capitals)
  const niceName = () => String(M.herName || "").toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

  const photo = (key, cls = "", alt = "") => {
    // A photo can be "photos/01.jpg" or { src: "photos/01.jpg", focus: "50% 20%" }
    // (focus = which part of the photo stays visible when it's cropped: "x% y%")
    const v = M.photos[key] || "";
    const src = typeof v === "string" ? v : v.src || "";
    const focus = typeof v === "object" && v.focus ? ` style="object-position:${esc(v.focus)}"` : "";
    return `<div class="ph ${cls}" data-label="${esc(src)}"><img src="${esc(src)}" alt="${esc(alt)}" draggable="false" decoding="async"${focus} /></div>`;
  };

  const folio = (n, side) =>
    `<footer class="folio folio--${side}"><span class="folio__num">${String(n).padStart(2, "0")}</span><span class="folio__name">${esc(M.herName)} · Issue ${esc(M.issueNo)}</span></footer>`;

  // Deterministic barcode from a string
  function barcode(seed) {
    let h = 2166136261;
    for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
    let x = 2, bars = "";
    bars += `<rect x="0" y="0" width="1" height="40"/><rect x="2" y="0" width="1" height="40"/>`;
    x = 4;
    while (x < 92) {
      const w = 1 + Math.floor(rnd() * 3);
      bars += `<rect x="${x}" y="0" width="${w}" height="34"/>`;
      x += w + 1 + Math.floor(rnd() * 2);
    }
    bars += `<rect x="95" y="0" width="1" height="40"/><rect x="97" y="0" width="1" height="40"/>`;
    return `<svg class="barcode__bars" viewBox="0 0 98 40" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`;
  }

  /* Hand-drawn style stickers (original artwork) */
  const STICKERS = {
    heart: `<svg viewBox="0 0 100 90"><path d="M50 86C22 64 4 48 4 27 4 13 15 3 28 3c9 0 17 5 22 13C55 8 63 3 72 3c13 0 24 10 24 24 0 21-18 37-46 59z" fill="#ff4f9a" stroke="#fff" stroke-width="5"/><path d="M24 18c-6 2-9 8-8 14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></svg>`,
    sparkle: `<svg viewBox="0 0 100 100"><path d="M50 2C54 34 66 46 98 50 66 54 54 66 50 98 46 66 34 54 2 50 34 46 46 34 50 2z" fill="#ffc2dc" stroke="#fff" stroke-width="4"/></svg>`,
    bow: `<svg viewBox="0 0 120 100"><g stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M60 42C44 20 18 8 10 20s6 38 40 30z" fill="#ff8cc0"/><path d="M60 42C76 20 102 8 110 20s-6 38-40 30z" fill="#ff8cc0"/><path d="M52 46L34 92l14-6 8 12 8-50z" fill="#ff6aa8"/><path d="M68 46l18 46-14-6-8 12-8-50z" fill="#ff6aa8"/><ellipse cx="60" cy="44" rx="11" ry="12" fill="#ff4f9a"/></g><path d="M22 22c6-4 14-2 22 6M98 22c-6-4-14-2-22 6" stroke="#ffd1e4" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
    cherries: `<svg viewBox="0 0 100 100"><path d="M34 64C40 40 50 22 70 8M66 70C64 46 64 26 70 8" stroke="#5c8a3a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M70 8c10-6 24-2 26 6-10 6-22 4-26-6z" fill="#7dbb52" stroke="#fff" stroke-width="3"/><circle cx="32" cy="72" r="18" fill="#ff5c9d" stroke="#fff" stroke-width="4"/><circle cx="68" cy="76" r="18" fill="#ff4f9a" stroke="#fff" stroke-width="4"/><circle cx="26" cy="66" r="4" fill="#fff" opacity=".85"/><circle cx="62" cy="70" r="4" fill="#fff" opacity=".85"/></svg>`,
    cake: `<svg viewBox="0 0 100 100"><g stroke="#fff" stroke-width="3.5" stroke-linejoin="round"><rect x="14" y="52" width="72" height="36" rx="6" fill="#ff6aa8"/><rect x="22" y="34" width="56" height="22" rx="5" fill="#ffc2dc"/><path d="M14 64c8 6 16-6 24 0s16-6 24 0 16-6 24 0" fill="none" stroke="#fff"/></g><rect x="47" y="16" width="6" height="18" rx="2" fill="#fff"/><path d="M50 4c5 6 4 11 0 12-4-1-5-6 0-12z" fill="#ffb02e"/><circle cx="34" cy="44" r="2.5" fill="#ff3f8e"/><circle cx="50" cy="46" r="2.5" fill="#ff3f8e"/><circle cx="66" cy="44" r="2.5" fill="#ff3f8e"/></svg>`,
    kiss: `<svg viewBox="0 0 120 70"><path d="M60 22C52 8 36 4 22 12 12 18 6 28 2 34c14 2 26 4 34 0 8-4 16-6 24-6s16 2 24 6c8 4 20 2 34 0-4-6-10-16-20-22C84 4 68 8 60 22z" fill="#ff3d8e"/><path d="M2 34c10 20 30 32 58 32s48-12 58-32c-14 2-26 4-34 0-8-4-16-6-24-6s-16 2-24 6c-8 4-20 2-34 0z" fill="#e8267a"/><path d="M14 36c12 3 22 1 30-3" stroke="#ff9cc6" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
  };
  const sticker = (name, cls) => `<div class="sticker sticker--${name} ${cls || ""}" aria-hidden="true">${STICKERS[name]}</div>`;

  /* ------------------------------------------------------------ pages */
  function pageCover() {
    const c = M.cover;
    const tick = Array(8).fill(`${esc(M.issueDate)} <i>✦</i> `).join("");
    const lines = c.lines
      .map((l) => `<li><span class="cl__kicker">${esc(l.kicker)}</span><span class="cl__text">${esc(l.text)}</span><span class="cl__page">p.${esc(l.page)}</span></li>`)
      .join("");
    return `
    <div class="page cover-page"><div class="pg cover ${M.coverCutout ? "cover--cutout" : "cover--photo"}">
      <div class="cover__bg"></div>
      ${M.coverCutout ? "" : photo("cover", "cover__photo", M.herName)}
      <div class="cover__shade"></div>
      <div class="cover__top">
        <div class="cover__meta"><span>Issue ${esc(M.issueNo)}</span><span>${esc(M.edition || "The special edition")}</span><span>${esc(M.price)}</span></div>
        <h1 class="masthead">${esc(M.herName)}</h1>
        <div class="cover__ticker"><div class="cover__tickerInner">${tick}</div></div>
      </div>
      ${M.coverCutout ? photo("cover", "cover__photo cover__photo--cut", M.herName) : ""}
      <div class="cover__side">${esc(c.sideTagline)}</div>
      <ul class="cover__lines">${lines}</ul>
      <div class="cover__bottom"><span class="cover__script">${esc(c.bottomScript)}</span><span class="cover__word">${esc(c.bottomWord)}</span></div>
      <div class="barcode">${barcode(M.herName + M.issueDate)}<span>${esc(M.issueNo)} · ${esc(M.issueDate)}</span></div>
      ${sticker("bow", "s-cover-bow")}
      ${sticker("cherries", "s-cover-cherry")}
      ${sticker("cake", "s-cover-kiss")}
      ${sticker("sparkle", "s-cover-spark")}
    </div></div>`;
  }

  function pageEditor() {
    const e = M.editorsLetter;
    return `
    <div class="page"><div class="pg paper editor">
      <header class="pg__head"><span>From the editor</span><span>Issue ${esc(M.issueNo)}</span></header>
      <h2 class="title">${esc(e.title)}</h2>
      <div class="editor__body">
        ${photo("editor", "editor__photo")}
        ${e.paragraphs.map((p, i) => `<p${i === 0 ? ' class="dropcap"' : ""}>${esc(p)}</p>`).join("")}
        <div class="sign"><span>${esc(e.signoff)}</span><span class="sign__name${(e.signName || M.yourName).length <= 3 ? " sign__name--initials" : ""}">${esc(e.signName || M.yourName)}</span></div>
      </div>
      ${sticker("sparkle", "s-editor")}
      ${folio(2, "left")}
    </div></div>`;
  }

  function pageContents() {
    const rows = M.contents
      .map((c) => `<li><span class="toc__n">${esc(c.page)}</span><span class="toc__t">${esc(c.title)}<em>${esc(c.note)}</em></span></li>`)
      .join("");
    return `
    <div class="page"><div class="pg paper contents">
      <header class="pg__head"><span>Inside this issue</span><span>${esc(M.issueDate)}</span></header>
      <div class="contents__top">
        <h2 class="contents__title">Contents</h2>
        ${photo("contents", "contents__photo")}
      </div>
      <ol class="toc">${rows}</ol>
      ${folio(3, "right")}
    </div></div>`;
  }

  function pageCoverStory() {
    const s = M.coverStory;
    return `
    <div class="page"><div class="pg bleed story">
      ${photo("coverStory", "bleed__photo")}
      <div class="bleed__shade"></div>
      <div class="story__text">
        <span class="kicker kicker--light">${esc(s.kicker)}</span>
        <h2 class="story__headline">${esc(s.headline)}</h2>
        <span class="story__by">words by ${esc(s.byline || M.yourName)}</span>
      </div>
      ${folio(4, "left")}
    </div></div>`;
  }

  function pageTenThings() {
    const items = M.tenThings.map((t, i) => `<li><span class="ten__n">${String(i + 1).padStart(2, "0")}</span><span>${esc(t)}</span></li>`).join("");
    return `
    <div class="page"><div class="pg paper ten">
      <header class="pg__head"><span>Cover story · continued</span><span>Exclusive</span></header>
      <div class="ten__top">
        <h2 class="ten__title"><span class="ten__big">10</span><span class="ten__words">${esc((M.tenTitle || {}).top || "things I adore")}<br/><em>${esc((M.tenTitle || {}).bottom || "about her")}</em></span></h2>
        ${photo("tenThings", "ten__photo")}
      </div>
      <ol class="ten__list">${items}</ol>
      <blockquote class="pull">“${esc(M.coverStory.pullQuote)}”</blockquote>
      ${folio(5, "right")}
    </div></div>`;
  }

  function pageCollage() {
    const c = M.collage;
    const pol = (k, i) => `<figure class="polaroid polaroid--${i + 1}">${photo(k, "polaroid__img")}<figcaption>${esc(c.captions[i] || "")}</figcaption><span class="tape"></span></figure>`;
    return `
    <div class="page"><div class="pg dots collage">
      <header class="pg__head"><span>Memories</span><span>Vol. 1</span></header>
      <h2 class="title title--center">${esc(c.title)}</h2>
      <p class="subtitle">${esc(c.subtitle)}</p>
      <div class="collage__board">
        ${pol("collage1", 0)}${pol("collage2", 1)}${pol("collage3", 2)}
      </div>
      ${sticker("heart", "s-collage-heart")}
      ${sticker("sparkle", "s-collage-spark")}
      ${folio(6, "left")}
    </div></div>`;
  }

  function pageLook() {
    const l = M.lookbook;
    return `
    <div class="page"><div class="pg blush look">
      <header class="pg__head"><span>${esc(l.subtitle)}</span><span>Editor's pick</span></header>
      <h2 class="look__title">${esc(l.title)}</h2>
      <div class="look__frame">${photo("lookbook", "look__photo")}</div>
      <ul class="look__notes">${l.notes.map((n) => `<li><b>${esc(n.label)}</b><span>${esc(n.text)}</span></li>`).join("")}</ul>
      ${sticker("bow", "s-look-bow")}
      ${folio(7, "right")}
    </div></div>`;
  }

  function pageTimeline() {
    const t = M.timeline;
    return `
    <div class="page"><div class="pg paper timeline">
      <header class="pg__head"><span>Special report</span><span>Since day one</span></header>
      <div class="timeline__top">
        <h2 class="title">${esc(t.title)}</h2>
        ${photo("timeline", "oval-photo")}
      </div>
      <ol class="tl">${t.events.map((e) => `<li><span class="tl__date">${esc(e.date)}</span><b class="tl__title">${esc(e.title)}</b><span class="tl__text">${esc(e.text)}</span></li>`).join("")}</ol>
      ${folio(8, "left")}
    </div></div>`;
  }

  function pageFull() {
    const f = M.fullPage;
    return `
    <div class="page"><div class="pg bleed full">
      ${photo("fullPage", "bleed__photo")}
      <div class="bleed__shade bleed__shade--top"></div>
      <blockquote class="full__quote"><span>${esc(f.quote)}</span><cite>${esc(f.credit)}</cite></blockquote>
      ${folio(9, "right")}
    </div></div>`;
  }

  function pageNumbers() {
    const n = M.numbers;
    return `
    <div class="page"><div class="pg paper numbers">
      <header class="pg__head"><span>The data</span><span>Verified by the editor</span></header>
      <div class="numbers__top">
        ${photo("numbers", "numbers__photo")}
        <h2 class="numbers__title">${esc(n.title)}</h2>
      </div>
      <div class="stats">${n.stats.map((s) => `<div class="stat"><span class="stat__v">${esc(s.value)}</span><span class="stat__l">${esc(s.label)}</span></div>`).join("")}</div>
      ${folio(10, "left")}
    </div></div>`;
  }

  function pageForecast() {
    const f = M.forecast;
    return `
    <div class="page"><div class="pg hot forecast">
      <header class="pg__head"><span>Stars & signs</span><span>This month</span></header>
      <div class="forecast__orb" aria-hidden="true"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 3"/><circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width=".8"/><path d="M50 22c2 16 12 26 28 28-16 2-26 12-28 28-2-16-12-26-28-28 16-2 26-12 28-28z" fill="currentColor"/></svg></div>
      <h2 class="forecast__title">${esc(f.title)}</h2>
      <p class="forecast__sub">${esc(f.subtitle)}</p>
      <dl class="forecast__list">${f.items.map((i) => `<div><dt>${esc(i.label)}</dt><dd>${esc(i.text)}</dd></div>`).join("")}</dl>
      <div class="forecast__lucky"><div><small>Lucky number</small><b>${esc(f.luckyNumber)}</b></div><div><small>Lucky colour</small><b>${esc(f.luckyColour)}</b></div></div>
      ${folio(11, "right")}
    </div></div>`;
  }

  function pageBooth() {
    const b = M.photobooth;
    return `
    <div class="page"><div class="pg dots booth">
      <header class="pg__head"><span>${esc(b.title)}</span><span>4 for ₹0</span></header>
      <div class="booth__wrap">
        <div class="booth__strip">
          ${photo("booth1", "booth__frame")}
          ${photo("booth2", "booth__frame")}
          <div class="booth__frame booth__frame--text"><span>${esc(b.frameTop || "happy birthday")}<i>✦</i>${esc(b.frameBottom || niceName())}</span></div>
          <div class="booth__date">${esc(M.issueDate)}</div>
        </div>
        <p class="booth__caption">${esc(b.caption)}</p>
      </div>
      ${sticker("heart", "s-booth-heart")}
      ${sticker("cherries", "s-booth-cherry")}
      ${folio(12, "left")}
    </div></div>`;
  }

  function pageLetter() {
    const l = M.letter;
    return `
    <div class="page"><div class="pg letter">
      <div class="letter__sheet">
        <span class="letter__greet">${esc(l.greeting)}</span>
        ${l.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}
        <div class="sign"><span>${esc(l.signoff)}</span><span class="sign__name${(l.signName || M.yourName).length <= 3 ? " sign__name--initials" : ""}">${esc(l.signName || M.yourName)}</span></div>
        <div class="seal" aria-hidden="true">✦</div>
      </div>
      ${folio(13, "right")}
    </div></div>`;
  }

  function pageFinal() {
    const f = M.final;
    return `
    <div class="page"><div class="pg blush final">
      <header class="pg__head"><span>Last word</span><span>Issue ${esc(M.issueNo)}</span></header>
      <div class="final__frame">${photo("final", "final__photo")}</div>
      <h2 class="final__headline">${esc(f.headline)}</h2>
      <p class="final__text">${esc(f.text)}</p>
      ${sticker("sparkle", "s-final-spark")}
      ${sticker("heart", "s-final-heart")}
      ${folio(14, "left")}
    </div></div>`;
  }

  function pageCoupons() {
    const c = M.coupons;
    return `
    <div class="page"><div class="pg paper coupons">
      <header class="pg__head"><span>Bonus</span><span>Cut along the line</span></header>
      <h2 class="title title--center">${esc(c.title)}</h2>
      <p class="subtitle">${esc(c.subtitle)}</p>
      <div class="tickets">${c.items.map((t, i) => `<div class="ticket"><span class="ticket__no">No. ${String(i + 1).padStart(2, "0")}</span><b>${esc(t.title)}</b><span class="ticket__text">${esc(t.text)}</span><span class="ticket__stub">♥</span></div>`).join("")}</div>
      ${folio(15, "right")}
    </div></div>`;
  }

  function pageBack() {
    const b = M.backCover;
    return `
    <div class="page cover-page"><div class="pg back">
      <div class="back__inner">
        <div class="back__heart">${STICKERS.heart}</div>
        <p class="back__line">${esc(b.line)}</p>
        <p class="back__from">from ${esc(M.yourName)}, to ${esc(niceName())}</p>
      </div>
      <div class="back__foot">
        <div class="barcode barcode--back">${barcode(M.yourName + M.issueNo)}<span>Issue ${esc(M.issueNo)} · ${esc(M.issueDate)}</span></div>
        <small>${esc(b.smallPrint)}</small>
      </div>
    </div></div>`;
  }

  const renderPages = () =>
    [pageCover, pageEditor, pageContents, pageCoverStory, pageTenThings, pageCollage, pageLook, pageTimeline,
     pageFull, pageNumbers, pageForecast, pageBooth, pageLetter, pageFinal, pageCoupons, pageBack]
      .map((f) => f()).join("");

  /* ------------------------------------------------------------ images */
  const EXT = [".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG", ".avif"];
  function wireImages(root) {
    root.querySelectorAll(".ph img").forEach((img) => {
      const orig = img.getAttribute("src");
      const base = orig.replace(/\.[a-z0-9]+$/i, "");
      let tries = EXT.filter((e) => base + e !== orig).map((e) => base + e);
      const fail = () => {
        if (tries.length) { img.src = tries.shift(); return; }
        img.closest(".ph").classList.add("ph--empty");
        img.removeEventListener("error", fail);
      };
      img.addEventListener("error", fail);
      img.addEventListener("load", () => img.closest(".ph").classList.add("ph--loaded"), { once: true });
      if (img.complete && img.naturalWidth === 0 && orig) fail();
      if (!orig) fail();
    });
  }

  /* Size the masthead so any name fills the cover width */
  function fitMasthead() {
    const name = String(M.herName || "");
    const c = document.createElement("canvas").getContext("2d");
    c.font = '900 100px "Playfair Display", serif';
    const tracking = -0.02; // em, keep in sync with CSS
    const em = c.measureText(name).width / 100 + tracking * Math.max(0, name.length - 1);
    const size = em > 0 ? 92 / em : 30; // in cqw: fill 92% of the cover width
    document.documentElement.style.setProperty("--masthead", size.toFixed(2));
  }

  /* ------------------------------------------------------------ layout */
  const RATIO = 0.72; // page width / height on desktop (magazine-ish)

  function computeLayout() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const single = vw < 700 || vw / vh < 1.05;
    if (single) {
      let w = vw, h = vh;
      // On phones the page IS the screen. On odd wide-but-small windows keep a page shape.
      if (w / h > 0.82) {
        h = vh - 32;
        w = h * RATIO;
        if (w > vw - 16) { w = vw - 16; h = w / RATIO; }
      }
      return { single: true, w: Math.floor(w), h: Math.floor(h) };
    }
    const availH = vh - 84;   // just enough room for the floating controls
    const availW = vw - 48;
    const h = Math.min(availH, availW / 2 / RATIO, 1150);
    return { single: false, w: Math.floor(h * RATIO), h: Math.floor(h) };
  }

  function build(start) {
    layout = computeLayout();
    const root = document.documentElement;
    root.classList.toggle("is-single", layout.single);
    root.classList.toggle("is-spread", !layout.single);
    root.classList.toggle("is-fullscreen-page", layout.single && layout.w === window.innerWidth);
    root.style.setProperty("--page-w", layout.w + "px");
    root.style.setProperty("--page-h", layout.h + "px");

    if (flip) { try { flip.destroy(); } catch (e) { /* noop */ } flip = null; }
    stage.innerHTML = "";
    const book = document.createElement("div");
    book.className = "book";
    book.innerHTML = renderPages();
    stage.appendChild(book);
    stage.style.width = (layout.single ? layout.w : layout.w * 2) + "px";
    stage.style.height = layout.h + "px";
    wireImages(book);

    flip = new St.PageFlip(book, {
      width: layout.w,
      height: layout.h,
      size: "fixed",
      autoSize: true,
      showCover: true,
      usePortrait: layout.single,
      startPage: start,
      drawShadow: true,
      maxShadowOpacity: 0.42,
      flippingTime: layout.single ? 650 : 900,
      mobileScrollSupport: false,
      swipeDistance: 18,
      showPageCorners: !isTouch,
      disableFlipByClick: false,
      useMouseEvents: true,
    });
    flip.loadFromHTML(book.querySelectorAll(".page"));

    flip.on("flip", (e) => { currentPage = e.data; update(); if (currentPage !== 0) dismissHint(); });
    flip.on("changeState", (e) => {
      root.classList.toggle("is-flipping", e.data !== "read");
      if (e.data === "user_fold" || e.data === "flipping") dismissHint();
    });
    currentPage = flip.getCurrentPageIndex();
    window.__flip = flip;
    update(true);
  }

  /* Center the closed book (cover / back cover) like a real magazine on a table */
  function update(instant) {
    const total = flip ? flip.getPageCount() : 16;
    let shift = 0;
    if (!layout.single) {
      if (currentPage === 0) shift = -layout.w / 2;
      else if (currentPage >= total - 1) shift = layout.w / 2;
    }
    stage.style.setProperty("--sh-l", !layout.single && currentPage === 0 ? "50%" : "0%");
    stage.style.setProperty("--sh-r", !layout.single && currentPage >= total - 1 ? "50%" : "0%");
    stage.style.transition = instant ? "none" : "";
    stage.style.transform = `translate3d(${shift}px,0,0)`;
    if (instant) requestAnimationFrame(() => (stage.style.transition = ""));

    if (currentPage === 0) label.textContent = "Cover";
    else if (currentPage >= total - 1) label.textContent = "Back cover";
    else if (layout.single) label.textContent = `${currentPage + 1} / ${total}`;
    else {
      const l = currentPage % 2 === 1 ? currentPage : currentPage - 1;
      label.textContent = `${l + 1}–${l + 2} / ${total}`;
    }
    $("#prevBtn").disabled = currentPage === 0;
    $("#nextBtn").disabled = currentPage >= total - 1;
  }

  /* ------------------------------------------------------------ hint */
  function showHint() {
    hint.innerHTML = isTouch
      ? `<span class="hint__hand">👆</span> swipe to open`
      : `drag the corner — or click — to turn the page`;
    hint.classList.add("is-on");
    setTimeout(dismissHint, 6500);
  }
  function dismissHint() {
    if (hintDone) return;
    hintDone = true;
    hint.classList.remove("is-on");
  }

  /* ------------------------------------------------------------ input */
  $("#prevBtn").addEventListener("click", () => flip && flip.flipPrev("bottom"));
  $("#nextBtn").addEventListener("click", () => flip && flip.flipNext("bottom"));
  window.addEventListener("keydown", (e) => {
    if (!flip) return;
    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); flip.flipNext("bottom"); dismissHint(); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); flip.flipPrev("bottom"); dismissHint(); }
  });
  // Stop iOS rubber-banding / pinch while reading
  document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 || !e.target.closest(".book")) e.preventDefault(); }, { passive: false });
  document.addEventListener("gesturestart", (e) => e.preventDefault());

  // Controls fade away while she's reading and come back when the mouse moves
  let idleTimer = null;
  const wake = () => {
    document.documentElement.classList.remove("is-idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => document.documentElement.classList.add("is-idle"), 2600);
  };
  window.addEventListener("mousemove", wake);
  window.addEventListener("keydown", wake);
  wake();

  let resizeTimer = null;
  let lastSize = `${innerWidth}x${innerHeight}`;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const size = `${innerWidth}x${innerHeight}`;
      if (size === lastSize) return;
      lastSize = size;
      const next = computeLayout();
      if (layout && next.single === layout.single && next.w === layout.w && next.h === layout.h) return;
      build(currentPage);
    }, 180);
  });

  /* ------------------------------------------------------------ boot */
  async function boot() {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load('900 100px "Playfair Display"'),
          document.fonts.load('400 40px "Allura"'),
          document.fonts.load('400 16px "DM Sans"'),
          document.fonts.load('italic 400 20px "Playfair Display"'),
        ]),
        new Promise((r) => setTimeout(r, 2500)),
      ]);
    } catch (e) { /* fonts are optional */ }
    fitMasthead();
    build(0);
    document.documentElement.classList.add("is-ready");
    setTimeout(() => $("#loader").remove(), 900);
    setTimeout(showHint, 1100);
  }
  boot();
})();
