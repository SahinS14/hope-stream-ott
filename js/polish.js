/* HOPE STREAM — PHASE 9 POLISH: drawer, cookies, toast, skeletons, SW. */
(function () {
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
  }

  function ensureToastRoot() {
    let r = document.getElementById("toastRoot");
    if (!r) { r = document.createElement("div"); r.id = "toastRoot"; r.className = "toast-root"; document.body.appendChild(r); }
    return r;
  }
  window.toast = function (msg, opts = {}) {
    const root = ensureToastRoot();
    const t = document.createElement("div");
    t.className = "toast toast--" + (opts.type || "info");
    t.textContent = msg;
    root.appendChild(t);
    requestAnimationFrame(() => t.classList.add("is-show"));
    setTimeout(() => { t.classList.remove("is-show"); setTimeout(() => t.remove(), 300); }, opts.duration || 3200);
  };

  window.skeletonGrid = function (target, count = 12) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return;
    el.innerHTML = "";
    for (let i = 0; i < count; i++) {
      const s = document.createElement("div");
      s.className = "skel-card";
      el.appendChild(s);
    }
  };

  document.addEventListener("click", e => {
    const burger = e.target.closest && e.target.closest(".nav__burger");
    if (burger) { e.preventDefault(); openDrawer(); }
    if (e.target.classList && e.target.classList.contains("drawer__scrim")) closeDrawer();
    const cdc = e.target.closest && e.target.closest("[data-drawer-close]");
    if (cdc) closeDrawer();
  });

  function openDrawer() {
    if (document.getElementById("mobileDrawer")) return;
    const menu = document.querySelectorAll(".nav__menu .nav__link");
    const links = Array.from(menu).map(a => `<a href="${a.href}" data-drawer-close>${a.textContent}</a>`).join("");
    const wrap = document.createElement("div");
    wrap.id = "mobileDrawer";
    wrap.className = "drawer";
    wrap.innerHTML = `
      <div class="drawer__scrim"></div>
      <aside class="drawer__panel" role="dialog" aria-label="Menu">
        <button class="drawer__close" aria-label="Close" data-drawer-close>✕</button>
        <nav class="drawer__nav">${links}</nav>
        <hr/>
        <nav class="drawer__nav drawer__nav--sub">
          <a href="/pages/account.html" data-drawer-close>Account</a>
          <a href="/pages/notifications.html" data-drawer-close>Notifications</a>
          <a href="/pages/help-center.html" data-drawer-close>Help</a>
          <a href="/pages/login.html" data-drawer-close>Sign out</a>
        </nav>
      </aside>`;
    document.body.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add("is-open"));
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    const d = document.getElementById("mobileDrawer");
    if (!d) return;
    d.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => d.remove(), 250);
  }

  function initCookieBanner() {
    if (localStorage.getItem("hs.cookie.consent")) return;
    const b = document.createElement("div");
    b.className = "cookie-banner";
    b.innerHTML = `
      <p>We use cookies to personalise content, run analytics, and improve Hope Stream. See our <a href="/pages/cookies.html">cookie policy</a>.</p>
      <div class="cookie-banner__actions">
        <button class="btn btn-secondary" data-cookie="reject">Reject all</button>
        <button class="btn btn-primary" data-cookie="accept">Accept all</button>
      </div>`;
    document.body.appendChild(b);
    b.addEventListener("click", e => {
      const v = e.target.dataset && e.target.dataset.cookie;
      if (!v) return;
      localStorage.setItem("hs.cookie.consent", v);
      localStorage.setItem("hs.cookie.consent.at", new Date().toISOString());
      b.remove();
      if (window.toast) window.toast(v === "accept" ? "Cookie preferences saved." : "Only essential cookies will be used.", { type: "success" });
    });
  }

  document.addEventListener("DOMContentLoaded", initCookieBanner);
})();