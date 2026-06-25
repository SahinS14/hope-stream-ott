/* ============================================================
   HOPE STREAM — BROWSE / CATEGORY / NEW-RELEASES PAGE LOGIC
   Reads dummy data, renders poster grid, wires filter pills.
   ============================================================ */

/* Pool of every dummy title across data.js — backend will replace
   with a paginated call: GET /api/browse?type=&genre=&sort=&page= */
function allItems() {
  return [].concat(TRENDING, ORIGINALS, LIVE_SPORTS, NEW_RELEASES, KIDS, DOCS)
    .filter((v, i, a) => a.findIndex(x => x.id === v.id) === i);
}

/* Render a poster grid into #grid. */
function renderGrid(items) {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  if (!items.length) {
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><h3>Nothing here yet</h3><p>Try another filter or check back soon.</p></div>`;
    return;
  }
  items.forEach(it => grid.appendChild(buildPosterTile(it, "../")));
}

/* Wire genre filter pills + sort dropdown. */
function wireFilters(items) {
  const pills = document.querySelectorAll(".filter-pill");
  pills.forEach(p => p.addEventListener("click", () => {
    pills.forEach(x => x.classList.remove("is-active"));
    p.classList.add("is-active");
    const g = p.dataset.genre;
    // API equivalent: GET /api/browse?genre={g}
    renderGrid(g === "all" ? items : items.filter(i => (i.genres||[]).some(x => x.toLowerCase().includes(g))));
  }));

  const sort = document.getElementById("sort");
  // Sort dropdown → API: ?sort=suggested|az|new|rating
  if (sort) sort.addEventListener("change", () => {
    const sorted = [...items];
    if (sort.value === "az")     sorted.sort((a,b) => a.title.localeCompare(b.title));
    if (sort.value === "new")    sorted.reverse();
    if (sort.value === "rating") sorted.sort((a,b) => (b.year||0) - (a.year||0));
    renderGrid(sorted);
  });
}