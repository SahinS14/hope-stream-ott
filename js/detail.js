/* ============================================================
   HOPE STREAM — DETAIL PAGE
   Looks up the requested title from dummy data, renders hero
   plus episode list / about / related rail.
   Backend will replace with: GET /api/content/{id}
   ============================================================ */

function initDetail() {
  const id = qs("id");
  // Build a lookup pool from every dummy source so any ?id= works
  const pool = [].concat(
    HERO_ITEMS.map(h => ({
      id:h.id, title:h.title, rating:"U/A 16+", duration:"S1 • 8 Ep",
      genres:["Drama","Thriller"], type:"series", badges:["original"], year:2026
    })),
    TRENDING, ORIGINALS, LIVE_SPORTS, NEW_RELEASES, KIDS, DOCS
  );
  const item = pool.find(p => p.id === id) || pool[0];

  // DUMMY synopsis / cast — backend supplies in GET /api/content/{id}
  const synopsis = "A sweeping, character-driven story set against the markets, monsoons and music of present-day Bengal. Critics call it a slow-burn triumph and the most accomplished original of the year.";
  const cast = ["Rituparna Sen", "Arjun Bhattacharya", "Meera Iyer", "Kabir Mallick"];
  const creators = ["Anindita Roy"];
  const genresLine = (item.genres||["Drama"]).join(", ");

  // Populate hero
  document.getElementById("dTitle").textContent = item.title;
  document.getElementById("dArt").style.background =
    `${tileGradient(item.id)}, linear-gradient(135deg,#13315C,#0A1420)`;
  document.getElementById("dMeta").innerHTML = `
    <span class="match">98% Match</span>
    <span>${item.year || 2025}</span>
    <span>${item.rating || "U/A 16+"}</span>
    <span>${item.duration || "2h 14m"}</span>
    <span class="badge badge-original">Original</span>`;
  document.getElementById("dDesc").textContent = synopsis;
  document.getElementById("dCast").innerHTML = `
    <div><strong>Starring:</strong> <b>${cast.join(", ")}</b></div>
    <div><strong>Created by:</strong> <b>${creators.join(", ")}</b></div>
    <div><strong>Genres:</strong> <b>${genresLine}</b></div>`;

  // Wire Play / Trailer to YouTube-backed player
  const play = document.getElementById("detailPlay");
  const trail = document.getElementById("detailTrailer");
  const q = `?id=${encodeURIComponent(item.id)}&title=${encodeURIComponent(item.title)}`;
  if (play)  play.href  = "watch.html" + q;
  if (trail) trail.href = "watch.html" + q + "&ep=1";

  // Tab switching (Episodes / Trailers / Similar / About)
  document.querySelectorAll(".detail-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".detail-tab").forEach(t => t.classList.remove("is-active"));
      document.querySelectorAll(".tab-panel").forEach(p => p.hidden = true);
      tab.classList.add("is-active");
      document.getElementById("panel-" + tab.dataset.tab).hidden = false;
    });
  });

  // DUMMY episodes for Season 1
  // API: GET /api/content/{id}/episodes?season=1
  const episodes = [
    { n:1, t:"The River Remembers",  d:"A body washes ashore near Babughat. Detective Roy is pulled out of retirement.", len:"48m" },
    { n:2, t:"Below the Tideline",   d:"Old case files surface; a name from Roy's past returns unexpectedly.",          len:"51m" },
    { n:3, t:"Lanterns on the Ghat", d:"A festival night turns sinister when a witness vanishes mid-procession.",       len:"46m" },
    { n:4, t:"Salt and Smoke",       d:"Roy follows a lead to a derelict jute mill on the city's edge.",                len:"49m" },
    { n:5, t:"The Painter's Letter", d:"A handwritten clue rewrites everything Roy thought he knew about the case.",    len:"53m" },
    { n:6, t:"Currents",             d:"Loyalties shift; the team realises someone close has been listening in.",       len:"47m" },
    { n:7, t:"Confluence",           d:"Two investigations collide on the eve of the monsoon.",                          len:"50m" },
    { n:8, t:"Tides of Bengal",      d:"The truth surfaces and the city will never look the same again.",                len:"58m" }
  ];
  const epRoot = document.getElementById("episodes");
  episodes.forEach(ep => {
    const row = document.createElement("div");
    row.className = "episode";
    // Episode click → opens player (Phase 4). API: GET /api/playback/{id}?ep={n}
    row.addEventListener("click", () => {
      window.location.href = `watch.html?id=${encodeURIComponent(item.id)}&title=${encodeURIComponent(item.title)}&ep=${ep.n}`;
    });
    row.innerHTML = `
      <div class="episode__num">${ep.n}</div>
      <div class="episode__thumb" style="background:${tileGradient(item.id+ep.n)}"></div>
      <div class="episode__body"><h4>${escapeHtml(ep.t)}</h4><p>${escapeHtml(ep.d)}</p></div>
      <div class="episode__dur">${ep.len}</div>`;
    epRoot.appendChild(row);
  });

  // Related rail uses the poster tile grid.
  // API: GET /api/content/{id}/related
  const related = TRENDING.slice(0, 8);
  const relRoot = document.getElementById("related");
  related.forEach(r => relRoot.appendChild(buildPosterTile(r, "../")));
}