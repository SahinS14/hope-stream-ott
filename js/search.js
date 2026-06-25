/* ============================================================
   HOPE STREAM — SEARCH PAGE
   Live filters across dummy data. Backend will replace with:
   GET /api/search?q={query}&page= → { items, suggestions, total }
   ============================================================ */

function initSearch() {
  const input = document.getElementById("searchInput");
  const grid  = document.getElementById("grid");
  const hint  = document.getElementById("searchHint");
  const pool  = [].concat(TRENDING, ORIGINALS, LIVE_SPORTS, NEW_RELEASES, KIDS, DOCS)
                  .filter((v,i,a) => a.findIndex(x=>x.id===v.id)===i);

  // Pre-fill from ?q= and run an initial search
  const initial = qs("q") || "";
  input.value = initial;
  run(initial);

  // Debounced live filter as the user types
  let t;
  input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => run(input.value), 120); });

  /* Filter pool by title or genre substring and re-render grid. */
  function run(q) {
    const query = q.trim().toLowerCase();
    const matches = !query ? pool : pool.filter(i =>
      i.title.toLowerCase().includes(query) ||
      (i.genres||[]).some(g => g.toLowerCase().includes(query))
    );
    hint.textContent = query
      ? `${matches.length} result${matches.length===1?"":"s"} for "${q}"`
      : "Popular titles, originals, live events and more.";
    grid.innerHTML = "";
    matches.forEach(m => grid.appendChild(buildPosterTile(m, "../")));
  }
}