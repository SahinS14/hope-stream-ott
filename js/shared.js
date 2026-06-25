/* ============================================================
   HOPE STREAM — SHARED LAYOUT (nav + footer)
   Injects identical chrome on every page. Each page only needs
   <div id="layoutNav"></div> and <div id="layoutFooter"></div>.
   ============================================================ */

/* Render top nav into #layoutNav. `active` highlights one menu item. */
function renderNav(active = "home", basePath = "./") {
  const root = document.getElementById("layoutNav");
  if (!root) return;
  // Menu items — each will eventually be a real route
  const items = [
    { id: "home",    label: "Home",            href: `${basePath}index.html` },
    { id: "tv",      label: "TV Shows",        href: `${basePath}pages/browse.html?type=series` },
    { id: "movies",  label: "Movies",          href: `${basePath}pages/browse.html?type=movie` },
    { id: "sports",  label: "Sports",          href: `${basePath}pages/live-schedule.html` },
    { id: "kids",    label: "Kids",            href: `${basePath}pages/browse.html?type=kids` },
    { id: "new",     label: "New & Popular",   href: `${basePath}pages/new-releases.html` },
    { id: "mylist",  label: "My List",         href: `${basePath}pages/browse.html?list=mine` }
  ];

  root.innerHTML = `
    <header class="nav" id="nav" role="banner">
      <div class="nav__left">
        <a class="nav__logo" href="${basePath}index.html" aria-label="Hope Stream home">
          <img src="${basePath}assets/logo.png" alt="" class="nav__logo-img" />
          <span class="nav__logo-text">HOPE<em>STREAM</em></span>
        </a>
        <nav class="nav__menu" aria-label="Primary">
          ${items.map(i => `<a class="nav__link ${i.id===active?'is-active':''}" href="${i.href}">${i.label}</a>`).join("")}
        </nav>
      </div>
      <div class="nav__right">
        <div class="nav__search" id="navSearch">
          <input type="search" placeholder="Search titles, genres, people" aria-label="Search" />
        </div>
        <button class="nav__search-toggle btn-icon" id="navSearchToggle" aria-label="Open search">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        </button>
        <a class="nav__notif btn-icon" href="${basePath}pages/notifications.html" aria-label="Notifications">
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>
        </a>
        <a class="nav__avatar" href="${basePath}pages/account.html" aria-label="Account"></a>
        <button class="nav__burger" aria-label="Open menu">
          <svg class="icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </header>`;

  // Solid background after scroll
  const navEl = document.getElementById("nav");
  window.addEventListener("scroll", () => navEl.classList.toggle("is-scrolled", window.scrollY > 40));

  // Search expand on toggle, submit redirects to search page
  // API: GET /api/search?q={query}
  const sb = document.getElementById("navSearch");
  const tg = document.getElementById("navSearchToggle");
  tg.addEventListener("click", () => { sb.classList.toggle("is-open"); if (sb.classList.contains("is-open")) sb.querySelector("input").focus(); });
  sb.querySelector("input").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.value.trim()) {
      window.location.href = `${basePath}pages/search.html?q=${encodeURIComponent(e.target.value.trim())}`;
    }
  });
}

/* Render footer into #layoutFooter. */
function renderFooter(basePath = "./") {
  const root = document.getElementById("layoutFooter");
  if (!root) return;
  const p = basePath; // shorthand
  root.innerHTML = `
    <footer class="footer" role="contentinfo">
      <div class="footer__brand">
        <img src="${p}assets/logo.png" alt="Kolkata Nurture Foundation" />
        <div>
          <div class="footer__brand-title">HOPE STREAM</div>
          <div class="footer__brand-sub">A service of Kolkata Nurture Foundation — Blossoming Humanity…</div>
        </div>
      </div>
      <div class="footer__social" aria-label="Social media">
        <a href="#" aria-label="Facebook"><svg class="icon" viewBox="0 0 24 24" fill="currentColor"><path d="M13 22v-8h3l1-4h-4V7.5C13 6.4 13.4 6 14.6 6H17V2.2C16.3 2.1 15 2 13.8 2 11 2 9 3.7 9 6.9V10H6v4h3v8h4z"/></svg></a>
        <a href="#" aria-label="Instagram"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
        <a href="#" aria-label="X"><svg class="icon" viewBox="0 0 24 24" fill="currentColor"><path d="m17 3h3l-7 9 8 9h-6l-5-6-5 6H2l8-9L3 3h6l4 5z"/></svg></a>
        <a href="#" aria-label="YouTube"><svg class="icon" viewBox="0 0 24 24" fill="currentColor"><path d="M23 7.5a3 3 0 0 0-2-2C19 5 12 5 12 5s-7 0-9 .5a3 3 0 0 0-2 2C.5 9.5.5 12 .5 12s0 2.5.5 4.5a3 3 0 0 0 2 2C5 19 12 19 12 19s7 0 9-.5a3 3 0 0 0 2-2c.5-2 .5-4.5.5-4.5s0-2.5-.5-4.5zM10 15.5v-7l6 3.5-6 3.5z"/></svg></a>
      </div>
      <div class="footer__cols">
        <div class="footer__col">
          <h4>Watch</h4>
          <a href="${p}index.html">Home</a>
          <a href="${p}pages/browse.html?type=movie">Movies</a>
          <a href="${p}pages/browse.html?type=series">TV Shows</a>
          <a href="${p}pages/live-schedule.html">Live Sports</a>
          <a href="${p}pages/browse.html?type=kids">Kids</a>
          <a href="${p}pages/new-releases.html">New &amp; Popular</a>
        </div>
        <div class="footer__col">
          <h4>Account</h4>
          <a href="${p}pages/account.html">Account</a>
          <a href="${p}pages/profile-manage.html">Profiles</a>
          <a href="${p}pages/devices.html">Devices</a>
          <a href="${p}pages/billing-history.html">Billing History</a>
          <a href="${p}pages/payment-methods.html">Payment Methods</a>
          <a href="${p}pages/parental-controls.html">Parental Controls</a>
        </div>
        <div class="footer__col">
          <h4>Plans &amp; Gifts</h4>
          <a href="${p}pages/plans.html">Plans</a>
          <a href="${p}pages/gift-cards.html">Gift Cards</a>
          <a href="${p}pages/redeem.html">Redeem</a>
          <a href="${p}pages/cancel-membership.html">Cancel Membership</a>
        </div>
        <div class="footer__col">
          <h4>Company</h4>
          <a href="${p}pages/about.html">About</a>
          <a href="${p}pages/help-center.html">Help Center</a>
          <a href="#">Contact Us</a>
          <a href="#">Jobs</a>
          <a href="#">Investor Relations</a>
        </div>
        <div class="footer__col">
          <h4>Legal</h4>
          <a href="${p}pages/terms.html">Terms of Use</a>
          <a href="${p}pages/privacy.html">Privacy</a>
          <a href="${p}pages/cookies.html">Cookie Preferences</a>
          <a href="#">Legal Notices</a>
          <a href="#">Audio Description</a>
        </div>
      </div>
      <div class="footer__bottom">
        <span class="footer__service">Service Code · NSES-IN-${Math.floor(Math.random()*900+100)}</span>
        <p class="footer__legal">© <span id="footerYear"></span> Hope Stream · Kolkata Nurture Foundation. Dummy content for development.</p>
      </div>
    </footer>`;
  document.getElementById("footerYear").textContent = new Date().getFullYear();
}

/* Read a URL query parameter. */
function qs(name) { return new URLSearchParams(window.location.search).get(name); }

/* Build a poster tile (vertical 2:3) used on browse / search / category pages. */
function buildPosterTile(item, basePath = "../") {
  const a = document.createElement("a");
  a.className = "poster";
  a.href = `${basePath}pages/detail.html?id=${encodeURIComponent(item.id)}`;
  const badges = (item.badges || []).map(b => `<span class="badge badge-${b}">${badgeLabel(b)}</span>`).join("");
  a.innerHTML = `
    <div class="poster__art" style="background:${tileGradient(item.id)};"></div>
    <div class="poster__badges">${badges}</div>
    <div class="poster__body">
      <div class="poster__title">${escapeHtml(item.title)}</div>
      <div class="poster__meta">${escapeHtml(item.rating)} • ${escapeHtml(item.duration)}</div>
      <div class="poster__genre">${escapeHtml((item.genres||[]).slice(0,2).join(" • "))}</div>
    </div>`;
  return a;
}

/* Shared helpers re-exported so detail page can use them too. */
function badgeLabelShared(key){ return badgeLabel(key); }