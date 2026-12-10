/* =====================================================================
   ✏️  EDIT THIS FILE — everything she reads lives here.
   ---------------------------------------------------------------------
   PHOTOS: put 15 pictures in the /photos folder named
           01.jpg, 02.jpg … 15.jpg  (or change the names below).
           Tip: resize them to ~1600px on the long side so the
           page loads fast on her phone.
   The comment next to each photo says where it appears.
   ===================================================================== */

window.MAGAZINE = {
  /* ---------- The basics ---------- */
  herName: "NAMRATA",           // big masthead on the cover
  yourName: "Shivang",          // her nicknames for you are used in a few places below
  issueDate: "10 DEC 2026",     // her birthday
  issueNo: "01",
  edition: "The Birthday Edition",
  price: "PRICELESS",

  /* ---------- Photos (15) ----------
     Either "photos/01.jpg" or { src, focus } — focus is the part of the
     photo that stays visible when a frame crops it ("x% y%", 50% 0% = top). */
  photos: {
    cover:       { src: "photos/01.jpg", focus: "58% 30%" }, // cover
    editor:      { src: "photos/02.jpg", focus: "50% 25%" }, // editor's letter
    contents:    { src: "photos/03.jpg", focus: "50% 45%" }, // contents page
    coverStory:  { src: "photos/04.jpg", focus: "55% 20%" }, // full-page feature
    tenThings:   { src: "photos/05.jpg", focus: "45% 40%" }, // "10 things" circle
    collage1:    { src: "photos/06.jpg", focus: "50% 55%" }, // polaroids
    collage2:    { src: "photos/07.jpg", focus: "35% 50%" },
    collage3:    { src: "photos/08.jpg", focus: "50% 40%" },
    lookbook:    { src: "photos/09.jpg", focus: "50% 30%" }, // "the look"
    timeline:    { src: "photos/10.jpg", focus: "50% 50%" }, // heart photo
    fullPage:    { src: "photos/11.jpg", focus: "50% 30%" }, // full page + quote
    numbers:     { src: "photos/12.jpg", focus: "50% 40%" }, // by the numbers
    booth1:      { src: "photos/13.jpg", focus: "50% 45%" }, // photobooth
    booth2:      { src: "photos/14.jpg", focus: "50% 32%" },
    final:       { src: "photos/15.jpg", focus: "55% 50%" }  // last page
  },

  /* Cut-out cover: see README. Leave false for a normal photo. */
  coverCutout: false,

  /* ---------- Cover ---------- */
  cover: {
    sideTagline: "nom nom · nikki · namrata",
    lines: [
      { kicker: "Exclusive", text: "Happy birthday, Nikki",       page: "04" },
      { kicker: "Inside",    text: "10 reasons she's iconic",     page: "05" },
      { kicker: "Special",   text: "The story so far",            page: "08" }
    ],
    bottomScript: "the birthday",
    bottomWord: "GIRL"
  },

  /* ---------- Page 2: Editor's letter ---------- */
  editorsLetter: {
    title: "Letter from the Editor",
    paragraphs: [
      "Happy birthday, Nom Nom! Welcome to the very first issue of a magazine with exactly one subject and exactly one reader. Every page was made with you in mind, because a regular card felt far too small for someone like you.",
      "Turn the pages slowly. Some of it is silly, some of it is sweet, and all of it is true."
    ],
    signoff: "Your biggest fan,",
    signName: "TT"
  },

  /* ---------- Page 3: Contents ---------- */
  contents: [
    { page: "02", title: "From the Editor",      note: "a few words first" },
    { page: "04", title: "Cover Story",          note: "the birthday girl" },
    { page: "05", title: "10 Reasons She's Iconic", note: "it was hard to stop at ten" },
    { page: "06", title: "Snapshots",            note: "moments I keep" },
    { page: "07", title: "The Look",             note: "a style report" },
    { page: "08", title: "The Story So Far",     note: "a short timeline" },
    { page: "10", title: "By the Numbers",       note: "the stats don't lie" },
    { page: "11", title: "Birthday Forecast",    note: "the stars agree" },
    { page: "13", title: "A Letter",             note: "read this one twice" },
    { page: "15", title: "Birthday Coupons",     note: "redeemable forever" }
  ],

  /* ---------- Pages 4–5: Cover story ---------- */
  coverStory: {
    kicker: "Cover Story",
    headline: "Happy birthday, Namrata",
    byline: "Deku Feku",
    pullQuote: "Some people light up a room. Nikki lights up the whole group chat."
  },
  tenTitle: { top: "reasons she's", bottom: "iconic" },
  tenThings: [
    "The way you laugh at your own jokes before you finish them",
    "You remember the smallest details about everyone",
    "Your silly faces (the tongue one especially)",
    "You always share your food (eventually)",
    "Your playlists are always a vibe",
    "You're kind to everyone, cats included",
    "The face you make when you're thinking",
    "You make any boring plan fun",
    "You cheer for people even when they doubt themselves",
    "Simply that you're you"
  ],

  /* ---------- Page 6: Collage ---------- */
  collage: {
    title: "Snapshots",
    subtitle: "moments I keep replaying",
    captions: ["two cuties", "cat whisperer", "that face!"]
  },

  /* ---------- Page 7: The look ---------- */
  lookbook: {
    title: "The Look",
    subtitle: "Style report",
    notes: [
      { label: "The smile", text: "never out of season" },
      { label: "The eyes",  text: "always sparkling" },
      { label: "The vibe",  text: "effortless, always" },
      { label: "Rating",    text: "10/10, editor's pick" }
    ]
  },

  /* ---------- Page 8: Timeline (swap "Chapter 01" etc. for real dates if you like) ---------- */
  timeline: {
    title: "The Story So Far",
    events: [
      { date: "Chapter 01",  title: "The day we met",           text: "Little did I know how much fun the days after would be." },
      { date: "Chapter 02",  title: "The first real conversation", text: "We talked for ages, and it felt like five minutes." },
      { date: "Chapter 03",  title: "Laughing till it hurt",    text: "Still not sure what was so funny. Still laughing." },
      { date: "Chapter 04",  title: "Every day since",          text: "Calls, food, silly faces and a lot of laughing." },
      { date: "10 Dec 2026", title: "Your birthday",            text: "And the best chapters are still ahead." }
    ]
  },

  /* ---------- Page 9: Full-page photo ---------- */
  fullPage: {
    quote: "Main character energy, every single day.",
    credit: "— TT, editor-in-chief"
  },

  /* ---------- Page 10: By the numbers ---------- */
  numbers: {
    title: "By the Numbers",
    stats: [
      { value: "∞",     label: "times you made me laugh" },
      { value: "10.12", label: "the best day of the year" },
      { value: "3",     label: "names: Namrata, Nikki, Nom Nom" },
      { value: "100%",  label: "chance of cake today" },
      { value: "24",    label: "hours of being the main character" },
      { value: "1",     label: "birthday girl" }
    ]
  },

  /* ---------- Page 11: Forecast ---------- */
  forecast: {
    title: "Birthday Forecast",
    subtitle: "Sagittarius season, written just for you",
    items: [
      { label: "Heart",   text: "This year brings big wins and even bigger laughs." },
      { label: "Luck",    text: "Expect cake, surprise snacks and unexpected treats." },
      { label: "Mood",    text: "Glowing. Annoyingly beautiful. As usual." },
      { label: "Advice",  text: "Make a big wish. It's your year." }
    ],
    luckyNumber: "10.12",
    luckyColour: "Pink, obviously"
  },

  /* ---------- Page 12: Photobooth ---------- */
  photobooth: {
    title: "Photobooth",
    caption: "two favourites",
    frameTop: "happy birthday",
    frameBottom: "Nikki"
  },

  /* ---------- Page 13: Letter ---------- */
  letter: {
    greeting: "Dear Nom Nom,",
    paragraphs: [
      "Happy birthday! I wanted to make you something you could keep, something a little more special than a text at midnight.",
      "Thank you for the laughs, the long conversations, the patience and for making ordinary days feel like they're worth remembering. You make everyone around you better, me included.",
      "I hope this year gives you everything you've been wishing for, and a few things you didn't even know to wish for."
    ],
    signoff: "Your biggest fan,",
    signName: "Shivang"
  },

  /* ---------- Page 14: Final photo ---------- */
  final: {
    headline: "To be continued…",
    text: "Happy birthday, Nikki. This is only Issue 01. Here's to many more birthdays to celebrate."
  },

  /* ---------- Page 15: Coupons ---------- */
  coupons: {
    title: "Birthday Coupons",
    subtitle: "Screenshot & send to Deku Feku. No expiry date.",
    items: [
      { title: "One day out",             text: "You pick the place. I plan the rest." },
      { title: "Unlimited rants",         text: "I'll listen. No judgement." },
      { title: "One birthday wish",       text: "Granted. No questions asked." },
      { title: "Winning an argument",     text: "One-time use. Choose wisely." }
    ]
  },

  /* ---------- Back cover ---------- */
  backCover: {
    line: "Happy birthday, Nikki. Made just for you.",
    smallPrint: "No other copies exist."
  }
};
