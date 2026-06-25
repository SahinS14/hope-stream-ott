/* ============================================================
   HOPE STREAM — HOME PAGE CONTROLLER
   Hydrates hero + rows, wires nav, search, hero pager, row arrows.
   Depends on data.js (loaded first).
   ============================================================ */

/* Run after DOM is ready. */
document.addEventListener("DOMContentLoaded", () => {
  initHero();
  initRows();
  initFooterYear();
  // Wire hero CTAs to current slide id
  updateHeroLinks();
});

/* ------------------------------------------------------------
   NAV — scroll background, search toggle, mobile burger.
   ------------------------------------------------------------ */
function initNav() {
  const nav = document.getElementById("nav");
  // Add solid background after the user scrolls past hero edge
  window.addEventListener("scroll", () => {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
  });

  // Toggle the search input open/closed
  const searchBox = document.getElementById("navSearch");
  const searchBtn = document.getElementById("navSearchToggle");
  searchBtn.addEventListener("click", () => {
    searchBox.classList.toggle("is-open");
    if (searchBox.classList.contains("is-open")) searchBox.querySelector("input").focus();
  });

  // Submit search → would navigate to /search page (Phase 3)
  // API: GET /api/search?q={query}
  searchBox.querySelector("input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.value.trim()) {
      // TODO(backend): redirect to search results page
      console.log("[search] query:", e.target.value.trim());
    }
  });
}

/* ------------------------------------------------------------
   HERO — rotating featured items with pager dots & auto-advance.
   ------------------------------------------------------------ */
let heroIndex = 0;
let heroTimer = null;

function initHero() {
  const pager = document.getElementById("heroPager");
  // Build pager dots from HERO_ITEMS
  HERO_ITEMS.forEach((_, i) => {
    const btn = document.createElement("button");
    btn.setAttribute("aria-label", `Featured item ${i + 1}`);
    btn.addEventListener("click", () => setHero(i)); // Jump to slide on dot click
    pager.appendChild(btn);
  });
  setHero(0);
  heroTimer = setInterval(() => setHero((heroIndex + 1) % HERO_ITEMS.length), 8000);
}

/* Render one hero slide. */
function setHero(idx) {
  heroIndex = idx;
  const item = HERO_ITEMS[idx];

  document.getElementById("heroTag").textContent = item.tag;
  document.getElementById("heroTitle").textContent = item.title;
  document.getElementById("heroDesc").textContent = item.desc;

  // Metadata strip (badges + dot-separated text)
  const meta = document.getElementById("heroMeta");
  meta.innerHTML = "";
  item.badges.forEach(b => {
    const span = document.createElement("span");
    span.className = `badge ${b.cls}`;
    span.textContent = b.text;
    meta.appendChild(span);
  });
  item.meta.forEach((m, i) => {
    if (i > 0 || item.badges.length) meta.appendChild(dot());
    const s = document.createElement("span");
    s.textContent = m;
    meta.appendChild(s);
  });

  // Active pager dot
  const dots = document.getElementById("heroPager").children;
  for (let i = 0; i < dots.length; i++) dots[i].classList.toggle("is-active", i === idx);
  updateHeroLinks();
}

/* Point Play/More Info buttons at the current hero item. */
function updateHeroLinks() {
  const item = HERO_ITEMS[heroIndex] || {};
  const play = document.getElementById("heroPlay");
  const info = document.getElementById("heroInfo");
  const isLive = (item.badges||[]).some(b => (b.cls||"").includes("live")) || /live/i.test(item.tag||"");
  if (play) play.href = isLive
    ? `./pages/live.html?id=${encodeURIComponent(item.id || "")}&title=${encodeURIComponent(item.title||"")}`
    : `./pages/watch.html?id=${encodeURIComponent(item.id || "")}&title=${encodeURIComponent(item.title||"")}`;
  if (info) info.href = `./pages/detail.html?id=${encodeURIComponent(item.id || "")}`;
}

/* Build a small dot separator span used in the hero meta strip. */
function dot() { const d = document.createElement("span"); d.className = "dot"; return d; }

/* ------------------------------------------------------------
   ROWS — render every carousel from HOME_ROWS.
   ------------------------------------------------------------ */
function initRows() {
  const root = document.getElementById("rowsRoot");
  HOME_ROWS.forEach(row => root.appendChild(buildRow(row)));
}

/* Build a single carousel row (header + arrows + horizontally scrolling track). */
function buildRow(row) {
  const section = document.createElement("section");
  section.className = "row";
  section.dataset.rowId = row.id;
  // Row is populated by API: GET /api/home/feed → rows[].items
  section.innerHTML = `
    <div class="row__header">
      <h2 class="row__title">${escapeHtml(row.title)}</h2>
      <a class="row__see-all" href="./pages/category.html?row=${encodeURIComponent(row.id)}">Explore all ›</a>
    </div>
    <div class="row__viewport">
      <button class="row__arrow row__arrow--left"  aria-label="Scroll left">‹</button>
      <div class="row__track no-scrollbar"></div>
      <button class="row__arrow row__arrow--right" aria-label="Scroll right">›</button>
    </div>
  `;

  const track = section.querySelector(".row__track");
  row.items.forEach(item => track.appendChild(
    row.variant === "rank" ? buildRankTile(item, row.items.indexOf(item) + 1) : buildTile(item, row.variant)
  ));

  // Arrow scroll handlers
  const step = () => track.clientWidth * 0.85; // scroll ~one viewport per click
  section.querySelector(".row__arrow--left").addEventListener("click",  () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  section.querySelector(".row__arrow--right").addEventListener("click", () => track.scrollBy({ left:  step(), behavior: "smooth" }));

  return section;
}

/* Build a standard landscape tile. */
function buildTile(item, variant) {
  const el = document.createElement("article");
  el.className = "tile";
  el.dataset.id = item.id;
  el.style.cursor = "pointer";
  el.addEventListener("click", () => { window.location.href = `./pages/detail.html?id=${encodeURIComponent(item.id)}`; });

  const badges = (item.badges || []).map(b => `<span class="badge badge-${b}">${badgeLabel(b)}</span>`).join("");
  const progress = variant === "progress"
    ? `<div style="position:absolute;left:0;right:0;bottom:0;height:3px;background:rgba(255,255,255,0.18);">
         <div style="width:${item.progress}%;height:100%;background:var(--color-primary);"></div>
       </div>` : "";

  el.innerHTML = `
    <div class="tile__art" style="background:${tileGradient(item.id)};"></div>
    <div class="tile__badges">${badges}</div>
    <div class="tile__overlay">
      <div class="tile__title">${escapeHtml(item.title)}</div>
      <div class="tile__meta">
        <span>${escapeHtml(item.rating)}</span>
        <span class="dot" style="width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6"></span>
        <span>${escapeHtml(item.duration)}</span>
        <span class="dot" style="width:3px;height:3px;border-radius:50%;background:currentColor;opacity:.6"></span>
        <span>${escapeHtml((item.genres || []).slice(0,2).join(" • "))}</span>
      </div>
    </div>
    ${progress}
  `;
  return el;
}

/* Build a Top-10 ranked tile (big numeral beside poster). */
function buildRankTile(item, rank) {
  const el = document.createElement("article");
  el.className = "tile-rank";
  el.dataset.id = item.id;
  el.style.cursor = "pointer";
  el.addEventListener("click", () => { window.location.href = `./pages/detail.html?id=${encodeURIComponent(item.id)}`; });
  el.innerHTML = `
    <div class="tile-rank__num">${rank}</div>
    <div class="tile-rank__art" style="background:${tileGradient(item.id)};"></div>
  `;
  return el;
}

/* Map badge key → human label. */
function badgeLabel(key) {
  return { live:"Live", new:"New", original:"Original", trending:"Trending", kids:"Kids", doc:"Doc" }[key] || key;
}

/* Minimal HTML escape so dummy strings cannot inject markup. */
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]));
}

/* Stamp current year into footer. */
function initFooterYear() {
  const y = document.getElementById("footerYear");
  if (y) y.textContent = new Date().getFullYear();
}