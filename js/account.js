/* ============================================================
   HOPE STREAM — ACCOUNT / PROFILE LOGIC
   Drives profile picker, profile edit, parental controls,
   notifications, devices, watch history, help center.
   Dispatched via <body data-account="..."> on each page.
   ============================================================ */

/* Dummy profile catalog. Backend will replace via:
   API: GET /api/profiles  -> [{ id, name, isKids, locked, color }] */
const PROFILES = [
  { id: "p1", name: "Arnab",     isKids:false, color:"#F2A81D" },
  { id: "p2", name: "Priya",     isKids:false, color:"#E74C3C", locked:true },
  { id: "p3", name: "Rohan",     isKids:false, color:"#2ECC71" },
  { id: "p4", name: "Little A",  isKids:true,  color:"#3498DB" }
];

/* Build a single profile tile (also reused by profile-manage page) */
function buildProfileTile(p, opts = {}) {
  const a = document.createElement(opts.manage ? "a" : "a");
  a.className = "picker-item";
  a.href = opts.manage
    ? `profile-edit.html?id=${p.id}`
    : `../index.html`;
  a.innerHTML = `
    <div class="picker-avatar ${p.isKids ? "is-kids" : ""}" style="background:linear-gradient(135deg, ${p.color}, ${p.color}99);">
      ${initials(p.name)}
      ${p.locked ? '<span class="lock-badge"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span>' : ""}
    </div>
    <div class="picker-name">${p.name}</div>`;
  return a;
}
function initials(n){ return n.split(" ").map(s=>s[0]).join("").slice(0,2).toUpperCase(); }

/* ---------- Profile picker ("Who's watching?") ----------
   API: GET /api/profiles  -> active session sets cookie/profile-id */
function initPicker() {
  const grid = document.getElementById("pickerGrid"); if (!grid) return;
  PROFILES.forEach(p => grid.appendChild(buildProfileTile(p)));

  // Add-profile tile (max 5 like Netflix)
  if (PROFILES.length < 5) {
    const add = document.createElement("a");
    add.className = "picker-item";
    add.href = "profile-edit.html?new=1";
    add.innerHTML = `
      <div class="picker-avatar is-add">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/></svg>
      </div>
      <div class="picker-name">Add Profile</div>`;
    grid.appendChild(add);
  }
}

/* ---------- Profile management (edit list) ---------- */
function initManage() {
  const grid = document.getElementById("pickerGrid"); if (!grid) return;
  PROFILES.forEach(p => {
    const tile = buildProfileTile(p, { manage:true });
    // Add pencil overlay on hover
    tile.querySelector(".picker-avatar").insertAdjacentHTML("beforeend",
      `<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.5);opacity:0;transition:opacity .15s;" class="pencil-overlay">
         <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>
       </span>`);
    tile.addEventListener("mouseenter", () => tile.querySelector(".pencil-overlay").style.opacity = "1");
    tile.addEventListener("mouseleave", () => tile.querySelector(".pencil-overlay").style.opacity = "0");
    grid.appendChild(tile);
  });
}

/* ---------- Profile edit / create form ----------
   API: POST /api/profiles  or  PATCH /api/profiles/:id
        DELETE /api/profiles/:id */
function initProfileEdit() {
  const form = document.getElementById("profileEditForm"); if (!form) return;
  const isNew = new URLSearchParams(location.search).get("new") === "1";
  const id    = new URLSearchParams(location.search).get("id");
  const p     = PROFILES.find(x => x.id === id) || { name:"", isKids:false };

  if (!isNew) {
    form.name.value = p.name;
    form.isKids.checked = !!p.isKids;
    document.getElementById("avatarText").textContent = initials(p.name || "?");
  }
  document.getElementById("editTitle").textContent = isNew ? "Add Profile" : "Edit Profile";

  form.name.addEventListener("input", () => {
    document.getElementById("avatarText").textContent = initials(form.name.value || "?");
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    console.log("[account] save profile", { id, name: form.name.value, isKids: form.isKids.checked });
    window.location.href = "profile-select.html";
  });

  // Delete (only when editing existing, never on primary profile p1)
  const del = document.getElementById("deleteBtn");
  if (del) {
    if (isNew || id === "p1") del.style.display = "none";
    del.addEventListener("click", () => {
      if (!confirm("Delete this profile? Viewing history and My List will be lost.")) return;
      console.log("[account] delete profile", { id });
      window.location.href = "profile-select.html";
    });
  }
}

/* ---------- Parental controls ---------- */
function initParental() {
  const pin = document.getElementById("pinRow");
  if (pin) {
    const ins = Array.from(pin.querySelectorAll("input"));
    ins.forEach((inp, i) => {
      inp.addEventListener("input", () => {
        inp.value = inp.value.replace(/\D/g,"").slice(0,1);
        if (inp.value && i < ins.length - 1) ins[i+1].focus();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !inp.value && i > 0) ins[i-1].focus();
      });
    });
  }

  document.querySelectorAll(".maturity-tile").forEach(t => {
    t.addEventListener("click", () => {
      // Single-select: highest rating ON, everything at-or-below ON
      const tiles = Array.from(document.querySelectorAll(".maturity-tile"));
      const idx = tiles.indexOf(t);
      tiles.forEach((x, i) => x.classList.toggle("is-on", i <= idx));
    });
  });

  const f = document.getElementById("parentalForm");
  if (f) f.addEventListener("submit", (e) => {
    e.preventDefault();
    const pinVal = Array.from(document.querySelectorAll("#pinRow input")).map(i=>i.value).join("");
    const maxRating = document.querySelector(".maturity-tile.is-on:last-of-type strong")?.textContent || "ALL";
    console.log("[account] save parental", { pin: pinVal.length===4, maxRating });
    alert("Parental controls saved.");
  });
}

/* ---------- Help center FAQ accordion ---------- */
function initHelp() {
  document.querySelectorAll(".faq-item").forEach(item => {
    item.addEventListener("click", () => item.classList.toggle("is-open"));
  });
}

/* ---------- Devices sign-out ----------
   API: POST /api/devices/:id/signout */
function initDevices() {
  document.querySelectorAll("[data-signout]").forEach(b => {
    b.addEventListener("click", (e) => {
      e.preventDefault();
      const row = b.closest(".row-card");
      console.log("[account] sign out device", { id: b.dataset.signout });
      row.style.opacity = "0.4";
      b.textContent = "Signed out";
      b.style.pointerEvents = "none";
    });
  });
  const all = document.getElementById("signOutAll");
  if (all) all.addEventListener("click", () => {
    if (!confirm("Sign out of all devices? You'll be signed out everywhere except this device.")) return;
    console.log("[account] sign out all");
    alert("Signed out of all other devices.");
  });
}

/* ---------- bootstrap ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const k = document.body.dataset.account;
  ({ picker:initPicker, manage:initManage, edit:initProfileEdit,
     parental:initParental, help:initHelp, devices:initDevices }[k] || (()=>{}))();
});