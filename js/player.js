/* ============================================================
   HOPE STREAM — VOD PLAYER CONTROLLER
   Wraps Video.js with a custom Netflix/Hotstar style overlay.
   - Auto-hides overlay after 3s of inactivity
   - Click anywhere to toggle play/pause
   - Keyboard: space, ←/→ (±10s), ↑/↓ (volume), F (fullscreen),
     M (mute), N (next episode)
   - Settings popovers: subtitles, audio, quality, speed, next-ep
   Backend integration points are commented inline.
   ============================================================ */

let vjs = null;       // Video.js instance
let hideTimer = null; // overlay auto-hide timer

/* DUMMY episodes — same shape as detail page. API: GET /api/content/{id}/episodes */
const PLAYER_EPISODES = [
  { n:1, t:"The River Remembers",  d:"A body washes ashore near Babughat.", len:"48m" },
  { n:2, t:"Below the Tideline",   d:"Old case files surface.",              len:"51m" },
  { n:3, t:"Lanterns on the Ghat", d:"A festival night turns sinister.",     len:"46m" },
  { n:4, t:"Salt and Smoke",       d:"Roy follows a lead to an old mill.",   len:"49m" },
  { n:5, t:"The Painter's Letter", d:"A handwritten clue changes everything.", len:"53m" },
  { n:6, t:"Currents",             d:"Loyalties shift inside the team.",      len:"47m" },
  { n:7, t:"Confluence",           d:"Two investigations collide.",           len:"50m" },
  { n:8, t:"Tides of Bengal",      d:"The truth finally surfaces.",           len:"58m" }
];

/* Boot the player. */
function initPlayer() {
  document.body.classList.add("player-page");

  // Title text from query params (?title=, ?ep=)
  const title = qs("title") || "The Tides of Bengal";
  const ep    = parseInt(qs("ep") || "1", 10);
  const epObj = PLAYER_EPISODES.find(e => e.n === ep) || PLAYER_EPISODES[0];
  document.getElementById("ptTitle").textContent = title;
  document.getElementById("ptSub").textContent   = `S1:E${epObj.n} • ${epObj.t}`;

  // Init Video.js. Source URL would come from GET /api/playback/{id}?ep= → { src, drm }
  vjs = videojs("playerVideo", {
    autoplay: false,
    preload: "auto",
    controls: false,
    fluid: false,
  });

  wireOverlay();
  wireCenterControls();
  wireBottomControls();
  wireScrubber();
  wirePopovers();
  wireEpisodePanel();
  wireKeyboard();
  wireNextEpisode();
  scheduleHide();
}

/* ----- Overlay auto-hide on inactivity ----- */
function wireOverlay() {
  const overlay = document.getElementById("overlay");
  // Show overlay on any movement; restart hide timer
  ["mousemove","touchstart","keydown"].forEach(ev =>
    document.addEventListener(ev, () => { overlay.classList.remove("is-hidden"); scheduleHide(); })
  );
  // Clicking the empty area toggles play/pause
  overlay.addEventListener("click", (e) => {
    if (e.target.closest("button, a, input, .scrub, .pop, .ep-panel, .next-ep")) return;
    togglePlay();
  });
}
function scheduleHide() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => document.getElementById("overlay").classList.add("is-hidden"), 3000);
}

/* ----- Center play/pause + skip ±10s ----- */
function wireCenterControls() {
  document.getElementById("centerPlay").addEventListener("click", togglePlay);  // Big play/pause
  document.getElementById("centerBack").addEventListener("click", () => skip(-10));
  document.getElementById("centerFwd").addEventListener("click",  () => skip(+10));
}
function togglePlay() {
  if (vjs.paused()) vjs.play(); else vjs.pause();
  updatePlayIcons();
}
function skip(s) { vjs.currentTime(Math.max(0, vjs.currentTime() + s)); }
function updatePlayIcons() {
  const playing = !vjs.paused();
  document.querySelectorAll("[data-icon=play]").forEach(el => el.hidden = playing);
  document.querySelectorAll("[data-icon=pause]").forEach(el => el.hidden = !playing);
}

/* ----- Bottom: play, volume, time, episodes button, fullscreen, etc ----- */
function wireBottomControls() {
  document.getElementById("btnPlay").addEventListener("click", togglePlay);
  document.getElementById("btnFull").addEventListener("click", () => {
    const el = document.documentElement;
    if (!document.fullscreenElement) el.requestFullscreen?.(); else document.exitFullscreen?.();
  });
  // Mute toggle
  document.getElementById("btnMute").addEventListener("click", () => { vjs.muted(!vjs.muted()); updateVolumeIcon(); });
  // Volume slider input
  document.getElementById("vol").addEventListener("input", (e) => { vjs.volume(+e.target.value); vjs.muted(+e.target.value === 0); updateVolumeIcon(); });

  vjs.on("play",  updatePlayIcons);
  vjs.on("pause", updatePlayIcons);
  vjs.on("timeupdate", () => { updateScrub(); updateTime(); });
  vjs.on("loadedmetadata", () => { updateTime(); });
  vjs.on("progress", updateBuffer);
}
function updateVolumeIcon() {
  const v = vjs.muted() ? 0 : vjs.volume();
  document.querySelector("[data-icon=vol-mute]").hidden = v > 0;
  document.querySelector("[data-icon=vol-on]").hidden = v === 0;
}
function fmtTime(t) {
  if (!isFinite(t)) return "0:00";
  t = Math.max(0, Math.floor(t));
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h ? `${h}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}` : `${m}:${String(s).padStart(2,"0")}`;
}
function updateTime() {
  document.getElementById("timeCur").textContent = fmtTime(vjs.currentTime());
  document.getElementById("timeDur").textContent = fmtTime(vjs.duration());
}

/* ----- Scrubber ----- */
function wireScrubber() {
  const scrub = document.getElementById("scrub");
  let dragging = false;
  // Click to seek; drag to scrub
  const seek = (clientX) => {
    const r = scrub.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    vjs.currentTime(pct * (vjs.duration() || 0));
  };
  scrub.addEventListener("mousedown", (e) => { dragging = true; seek(e.clientX); });
  window.addEventListener("mousemove", (e) => { if (dragging) seek(e.clientX); });
  window.addEventListener("mouseup", () => dragging = false);
}
function updateScrub() {
  const pct = (vjs.currentTime() / (vjs.duration() || 1)) * 100;
  document.getElementById("scrubFill").style.width  = pct + "%";
  document.getElementById("scrubThumb").style.left   = pct + "%";
}
function updateBuffer() {
  const b = vjs.buffered();
  if (!b.length) return;
  const pct = (b.end(b.length - 1) / (vjs.duration() || 1)) * 100;
  document.getElementById("scrubBuf").style.width = pct + "%";
}

/* ----- Popovers (subtitles / audio / quality / speed) ----- */
function wirePopovers() {
  const map = { btnSubs:"popSubs", btnAudio:"popAudio", btnSettings:"popSettings" };
  Object.entries(map).forEach(([btnId, popId]) => {
    document.getElementById(btnId).addEventListener("click", (e) => {
      e.stopPropagation();
      document.querySelectorAll(".pop").forEach(p => { if (p.id !== popId) p.classList.remove("is-open"); });
      document.getElementById(popId).classList.toggle("is-open");
    });
  });
  // Clicking outside any popover closes them
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".pop, [data-pop]")) {
      document.querySelectorAll(".pop").forEach(p => p.classList.remove("is-open"));
    }
  });
  // Single-select inside each popover (visual toggle only — wire to API as needed)
  document.querySelectorAll(".pop").forEach(p => {
    p.querySelectorAll(".pop__item").forEach(item => {
      item.addEventListener("click", () => {
        // POST /api/me/preferences { subtitle: "en", audio: "hi", quality:"auto", speed: 1 }
        p.querySelectorAll(".pop__item").forEach(x => x.classList.remove("is-on"));
        item.classList.add("is-on");
      });
    });
  });
}

/* ----- Episode panel (slide-in right) ----- */
function wireEpisodePanel() {
  const panel = document.getElementById("epPanel");
  document.getElementById("btnEpisodes").addEventListener("click", () => panel.classList.add("is-open"));
  document.getElementById("epClose").addEventListener("click", () => panel.classList.remove("is-open"));

  const body = document.getElementById("epBody");
  // API: GET /api/content/{id}/episodes
  PLAYER_EPISODES.forEach(ep => {
    const row = document.createElement("div");
    row.className = "episode";
    row.addEventListener("click", () => location.search = `?title=${encodeURIComponent(qs("title")||"")}&ep=${ep.n}`);
    row.innerHTML = `
      <div class="episode__num">${ep.n}</div>
      <div class="episode__thumb" style="background:${tileGradient('ep'+ep.n)}"></div>
      <div class="episode__body"><h4>${escapeHtml(ep.t)}</h4><p>${escapeHtml(ep.d)}</p></div>
      <div class="episode__dur">${ep.len}</div>`;
    body.appendChild(row);
  });
}

/* ----- Keyboard shortcuts ----- */
function wireKeyboard() {
  document.addEventListener("keydown", (e) => {
    if (["INPUT","TEXTAREA"].includes(e.target.tagName)) return;
    switch (e.key) {
      case " ": e.preventDefault(); togglePlay(); break;
      case "ArrowLeft":  skip(-10); break;
      case "ArrowRight": skip(+10); break;
      case "ArrowUp":    vjs.volume(Math.min(1, vjs.volume()+0.1)); updateVolumeIcon(); break;
      case "ArrowDown":  vjs.volume(Math.max(0, vjs.volume()-0.1)); updateVolumeIcon(); break;
      case "f": case "F": document.getElementById("btnFull").click(); break;
      case "m": case "M": document.getElementById("btnMute").click(); break;
      case "n": case "N": document.getElementById("nextEpGo")?.click(); break;
    }
  });
}

/* ----- Next episode card appears in final 30 seconds ----- */
function wireNextEpisode() {
  const card = document.getElementById("nextEp");
  vjs.on("timeupdate", () => {
    const remaining = (vjs.duration() || 0) - vjs.currentTime();
    card.classList.toggle("is-visible", remaining > 0 && remaining < 30);
  });
  document.getElementById("nextEpGo").addEventListener("click", () => {
    const next = (parseInt(qs("ep")||"1",10) + 1);
    if (next <= PLAYER_EPISODES.length) {
      location.search = `?title=${encodeURIComponent(qs("title")||"")}&ep=${next}`;
    }
  });
}