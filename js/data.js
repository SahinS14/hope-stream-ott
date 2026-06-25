/* ============================================================
   HOPE STREAM — DUMMY CONTENT DATA
   ============================================================
   All arrays below are DUMMY DATA for Phase 2 home page only.
   The backend engineer will replace each export with a real API
   response. Endpoints noted per block.
   Tile object shape (contract for backend):
   {
     id:       string,   // unique content id
     title:    string,
     year:     number,
     rating:   "U" | "U/A 7+" | "U/A 13+" | "U/A 16+" | "A",
     duration: string,   // "2h 14m" or "S2 • 8 Episodes"
     genres:   string[],
     type:     "movie" | "series" | "live" | "sports" | "kids",
     badges:   ("new"|"original"|"trending"|"live"|"kids"|"doc")[],
     art:      string    // poster URL (backend supplies)
   }
   ============================================================ */

/* DUMMY DATA — Hero featured carousel.
   API: GET /api/home/hero  → { items: HeroItem[] } */
const HERO_ITEMS = [
  {
    id: "h1",
    tag: "Hope Stream Original Series",
    title: "The Tides of Bengal",
    meta: ["2026", "U/A 16+", "Season 1 • 8 Episodes", "Drama", "Thriller"],
    desc: "A retired forensic detective is pulled back into service when a string of unsolved disappearances along the Hooghly riverfront points to a buried family secret.",
    badges: [{ cls: "badge-original", text: "Original" }, { cls: "badge-new", text: "New" }]
  },
  {
    id: "h2",
    tag: "Live Now",
    title: "Champions Trophy: Final",
    meta: ["LIVE", "Cricket", "India vs Australia", "Wankhede Stadium"],
    desc: "The high-stakes title decider streams live in 4K with multi-camera angles, real-time stats, and expert commentary in six languages.",
    badges: [{ cls: "badge-live", text: "Live" }]
  },
  {
    id: "h3",
    tag: "Hope Stream Film",
    title: "Letters to Calcutta",
    meta: ["2025", "U/A 13+", "2h 18m", "Romance", "Drama"],
    desc: "Two strangers exchange handwritten letters across decades, weaving a story of love, loss, and the city that quietly holds them together.",
    badges: [{ cls: "badge-original", text: "Original" }]
  }
];

/* Small helper to build a tile object with sensible defaults. */
function makeTile(id, title, opts = {}) {
  return {
    id,
    title,
    year: opts.year || 2025,
    rating: opts.rating || "U/A 13+",
    duration: opts.duration || "2h 04m",
    genres: opts.genres || ["Drama"],
    type: opts.type || "movie",
    badges: opts.badges || []
  };
}

/* DUMMY DATA — Trending Now.  API: GET /api/home/trending */
const TRENDING = [
  makeTile("t1","Midnight Express to Howrah",{ genres:["Thriller","Mystery"], duration:"S1 • 10 Ep", type:"series", badges:["trending"]}),
  makeTile("t2","Monsoon Lullaby",{ genres:["Romance","Drama"], duration:"2h 11m", badges:["new"]}),
  makeTile("t3","Silicon Bylanes",{ genres:["Tech","Documentary"], duration:"S2 • 6 Ep", type:"series", badges:["doc"]}),
  makeTile("t4","The Last Tigress",{ genres:["Wildlife","Documentary"], duration:"1h 32m", badges:["doc"]}),
  makeTile("t5","Code Name Vermilion",{ genres:["Action","Spy"], duration:"2h 24m", badges:["trending"]}),
  makeTile("t6","Festival of Lanterns",{ genres:["Family","Drama"], duration:"1h 58m"}),
  makeTile("t7","Cyclone Warning",{ genres:["Disaster","Drama"], duration:"2h 02m", badges:["new"]}),
  makeTile("t8","Tea Garden Killings",{ genres:["Crime","Thriller"], duration:"S1 • 8 Ep", type:"series"}),
  makeTile("t9","Rooftop Astronomers",{ genres:["Coming-of-age"], duration:"1h 47m"}),
  makeTile("t10","Saltwater Saints",{ genres:["Drama","Spiritual"], duration:"2h 09m"})
];

/* DUMMY DATA — Continue Watching (user-specific).
   API: GET /api/me/continue-watching → adds `progress` (0–100) */
const CONTINUE_WATCHING = [
  { ...makeTile("c1","The Tides of Bengal",{ duration:"S1:E3 • 42 min left", badges:["original"]}), progress: 36 },
  { ...makeTile("c2","Silicon Bylanes",{ duration:"S2:E1 • 18 min left", badges:["doc"]}), progress: 72 },
  { ...makeTile("c3","Letters to Calcutta",{ duration:"58 min left", badges:["original"]}), progress: 54 },
  { ...makeTile("c4","Code Name Vermilion",{ duration:"1h 12m left"}), progress: 18 },
  { ...makeTile("c5","Rooftop Astronomers",{ duration:"22 min left"}), progress: 88 }
];

/* DUMMY DATA — Hope Stream Originals.  API: GET /api/home/originals */
const ORIGINALS = [
  makeTile("o1","The Tides of Bengal",{ genres:["Thriller"], badges:["original","new"]}),
  makeTile("o2","Letters to Calcutta",{ genres:["Drama","Romance"], badges:["original"]}),
  makeTile("o3","Vermilion Skies",{ genres:["Period Drama"], badges:["original"]}),
  makeTile("o4","The Banyan Court",{ genres:["Legal","Drama"], badges:["original"]}),
  makeTile("o5","Park Street After Dark",{ genres:["Anthology"], badges:["original"]}),
  makeTile("o6","Workshop 14",{ genres:["Comedy"], badges:["original"]}),
  makeTile("o7","The Painter of Kumartuli",{ genres:["Biopic"], badges:["original"]}),
  makeTile("o8","Howrah Junction",{ genres:["Crime"], badges:["original"]})
];

/* DUMMY DATA — Top 10 in India.  API: GET /api/home/top10?region=IN */
const TOP_10 = TRENDING.slice(0, 10);

/* DUMMY DATA — Live & Sports.  API: GET /api/home/live */
const LIVE_SPORTS = [
  makeTile("l1","Champions Trophy Final",{ duration:"LIVE • Cricket", genres:["Sports"], type:"live", badges:["live"]}),
  makeTile("l2","Premier League: Matchday 24",{ duration:"Starts 8:30 PM", genres:["Football"], type:"live"}),
  makeTile("l3","Grand Slam Tennis: Semis",{ duration:"LIVE • Tennis", type:"live", badges:["live"]}),
  makeTile("l4","Kabaddi League: Knockouts",{ duration:"Starts 9:00 PM", type:"live"}),
  makeTile("l5","F1 Practice: Monaco GP",{ duration:"LIVE • Motorsport", type:"live", badges:["live"]}),
  makeTile("l6","Hockey Pro League",{ duration:"Starts Tomorrow", type:"live"}),
  makeTile("l7","Boxing Night Live",{ duration:"LIVE", type:"live", badges:["live"]}),
  makeTile("l8","Athletics World Series",{ duration:"Starts 6:00 PM", type:"live"})
];

/* DUMMY DATA — New Releases.  API: GET /api/home/new-releases */
const NEW_RELEASES = [
  makeTile("n1","Cyclone Warning",{ badges:["new"]}),
  makeTile("n2","Monsoon Lullaby",{ badges:["new"]}),
  makeTile("n3","The Painter of Kumartuli",{ badges:["new","original"]}),
  makeTile("n4","Tea Garden Killings",{ badges:["new"]}),
  makeTile("n5","Festival of Lanterns",{ badges:["new"]}),
  makeTile("n6","Salt of the Sundarbans",{ badges:["new","doc"]}),
  makeTile("n7","The Tabla Master",{ badges:["new","doc"]}),
  makeTile("n8","Twelve Tides",{ badges:["new"]})
];

/* DUMMY DATA — Kids & Family.  API: GET /api/home/kids */
const KIDS = [
  makeTile("k1","Pico & The Paper Boat",{ rating:"U", genres:["Animation"], duration:"24 Ep", type:"kids", badges:["kids"]}),
  makeTile("k2","Robo Tinkers",{ rating:"U", genres:["STEM"], duration:"18 Ep", type:"kids", badges:["kids"]}),
  makeTile("k3","Tales from the Banyan",{ rating:"U", genres:["Folklore"], duration:"32 Ep", type:"kids", badges:["kids"]}),
  makeTile("k4","Little Chef Big City",{ rating:"U", genres:["Cooking"], type:"kids", badges:["kids"]}),
  makeTile("k5","Sky Patrol Squad",{ rating:"U", genres:["Adventure"], type:"kids", badges:["kids"]}),
  makeTile("k6","Mira's Music Box",{ rating:"U", genres:["Music"], type:"kids", badges:["kids"]}),
  makeTile("k7","Dino Detectives",{ rating:"U", genres:["Mystery"], type:"kids", badges:["kids"]}),
  makeTile("k8","Brushstrokes",{ rating:"U", genres:["Art"], type:"kids", badges:["kids"]})
];

/* DUMMY DATA — Documentaries.  API: GET /api/home/documentaries */
const DOCS = [
  makeTile("d1","The Last Tigress",{ genres:["Wildlife"], badges:["doc"]}),
  makeTile("d2","Salt of the Sundarbans",{ genres:["Nature"], badges:["doc"]}),
  makeTile("d3","The Tabla Master",{ genres:["Music","Biography"], badges:["doc"]}),
  makeTile("d4","Silicon Bylanes",{ genres:["Tech"], badges:["doc"]}),
  makeTile("d5","Voices of the Loom",{ genres:["Craft"], badges:["doc"]}),
  makeTile("d6","River Without Borders",{ genres:["Travel"], badges:["doc"]}),
  makeTile("d7","Climate Frontline: Bengal",{ genres:["Environment"], badges:["doc"]}),
  makeTile("d8","Streets of Hope",{ genres:["Social"], badges:["doc"]})
];

/* All rows in display order. Backend will return this shape from
   GET /api/home/feed → { rows: [{ title, endpoint, items }] } */
const HOME_ROWS = [
  { id:"continue",  title:"Continue Watching",        items: CONTINUE_WATCHING, variant:"progress" },
  { id:"trending",  title:"Trending Now",             items: TRENDING },
  { id:"top10",     title:"Top 10 in India Today",    items: TOP_10,            variant:"rank" },
  { id:"originals", title:"Hope Stream Originals",    items: ORIGINALS },
  { id:"live",      title:"Live & Sports",            items: LIVE_SPORTS },
  { id:"new",       title:"New Releases This Week",   items: NEW_RELEASES },
  { id:"docs",      title:"Award-Winning Documentaries", items: DOCS },
  { id:"kids",      title:"Hope Kids",                items: KIDS }
];

/* Deterministic tile artwork — keeps look stable without images.
   Replace with poster URL from API in production. */
function tileGradient(id) {
  const palettes = [
    "linear-gradient(135deg,#13315C,#2E63B5)",
    "linear-gradient(135deg,#D8372B,#F2A81D)",
    "linear-gradient(135deg,#D63A7A,#13315C)",
    "linear-gradient(135deg,#5BA7C4,#13315C)",
    "linear-gradient(135deg,#A8A53B,#0B1622)",
    "linear-gradient(135deg,#F2A81D,#D8372B)",
    "linear-gradient(135deg,#2E63B5,#0A1420)",
    "linear-gradient(135deg,#0B1622,#1C2D3E)"
  ];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return palettes[h % palettes.length];
}

/* ============================================================
   YOUTUBE MAPPING — id → YouTube video id (or playlist).
   Used by watch.html / live.html / detail.html play buttons.
   Replace with real CDN HLS later; until then, dummy trailers
   make the entire UI fully testable end-to-end.
   ============================================================ */
const YT_DEFAULT  = "aqz-KE-bpKQ"; // Big Buck Bunny (CC-licensed)
const YT_LIVE_DEFAULT = "jfKfPfyJRdk"; // lofi hip hop radio (24/7 live)
const YT_MAP = {
  h1: "EXeTwQWrcwY", // dummy thriller trailer
  h2: "jfKfPfyJRdk", // live
  h3: "VYOjWnS4cMY",
  t1: "rokGy0huYEA", t2: "8g18jFHCLXk", t3: "ScMzIvxBSi4", t4: "BBJa32lCaaY",
  t5: "hA6hldpSTF8", t6: "JfVOs4VSpmA", t7: "uYPbbksJxIg", t8: "QH2-TGUlwu4",
  t9: "ZbZSe6N_BXs", t10:"YQHsXMglC9A"
};
function ytIdFor(id, opts = {}) {
  if (!id) return opts.live ? YT_LIVE_DEFAULT : YT_DEFAULT;
  return YT_MAP[id] || (opts.live ? YT_LIVE_DEFAULT : YT_DEFAULT);
}