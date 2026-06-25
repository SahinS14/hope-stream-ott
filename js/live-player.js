/* ============================================================
   HOPE STREAM — LIVE PLAYER CONTROLLER
   Same overlay as VOD but:
   - LIVE pill replaces title sub
   - Scrubber shows DVR window only (last 30 min)
   - "Go to LIVE" button jumps to edge
   - Multi-camera + language popovers
   ============================================================ */

let lvjs = null;
let lHide = null;

function initLivePlayer() {
  document.body.classList.add("player-page");

  const title = qs("title") || "India vs Australia — Final";
  document.getElementById("ptTitle").textContent = title;

  // Source from GET /api/live/{id} → { hlsUrl, dvrWindowSec, languages, cameras }
  lvjs = videojs("playerVideo", { autoplay: false, controls: false, preload: "auto" });

  liveWireOverlay();
  liveWireCenter();
  liveWireBottom();
  liveWireScrub();
  liveWirePopovers();
  liveWireKeyboard();
  liveSchedHide();
}

function liveWireOverlay() {
  const o = document.getElementById("overlay");
  ["mousemove","touchstart","keydown"].forEach(ev =>
    document.addEventListener(ev, () => { o.classList.remove("is-hidden"); liveSchedHide(); }));
  o.addEventListener("click", (e) => {
    if (e.target.closest("button,a,input,.scrub,.pop")) return;
    if (lvjs.paused()) lvjs.play(); else lvjs.pause();
    liveUpdatePlay();
  });
}
function liveSchedHide() {
  clearTimeout(lHide);
  lHide = setTimeout(() => document.getElementById("overlay").classList.add("is-hidden"), 3000);
}

function liveWireCenter() {
  document.getElementById("centerPlay").addEventListener("click", () => {
    if (lvjs.paused()) lvjs.play(); else lvjs.pause();
    liveUpdatePlay();
  });
  // DVR rewind / fast-forward 10 s
  document.getElementById("centerBack").addEventListener("click", () => lvjs.currentTime(Math.max(0, lvjs.currentTime() - 10)));
  document.getElementById("centerFwd").addEventListener("click",  () => lvjs.currentTime(lvjs.currentTime() + 10));
}
function liveUpdatePlay() {
  const playing = !lvjs.paused();
  document.querySelectorAll("[data-icon=play]").forEach(el => el.hidden = playing);
  document.querySelectorAll("[data-icon=pause]").forEach(el => el.hidden = !playing);
}

function liveWireBottom() {
  document.getElementById("btnPlay").addEventListener("click", () => {
    if (lvjs.paused()) lvjs.play(); else lvjs.pause();
    liveUpdatePlay();
  });
  document.getElementById("btnFull").addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });
  document.getElementById("btnMute").addEventListener("click", () => { lvjs.muted(!lvjs.muted()); liveUpdateVol(); });
  document.getElementById("vol").addEventListener("input", (e) => { lvjs.volume(+e.target.value); lvjs.muted(+e.target.value===0); liveUpdateVol(); });

  // Go-to-LIVE jumps to the live edge
  document.getElementById("btnGoLive").addEventListener("click", () => {
    const d = lvjs.duration();
    if (isFinite(d)) lvjs.currentTime(d);
  });

  lvjs.on("play",  liveUpdatePlay);
  lvjs.on("pause", liveUpdatePlay);
  lvjs.on("timeupdate", liveUpdateScrub);
}
function liveUpdateVol() {
  const v = lvjs.muted() ? 0 : lvjs.volume();
  document.querySelector("[data-icon=vol-mute]").hidden = v > 0;
  document.querySelector("[data-icon=vol-on]").hidden = v === 0;
}

function liveWireScrub() {
  const scrub = document.getElementById("scrub");
  let dragging = false;
  // DVR seek within whatever the player has buffered
  const seek = (clientX) => {
    const r = scrub.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    lvjs.currentTime(pct * (lvjs.duration() || 0));
  };
  scrub.addEventListener("mousedown", (e) => { dragging = true; seek(e.clientX); });
  window.addEventListener("mousemove", (e) => { if (dragging) seek(e.clientX); });
  window.addEventListener("mouseup", () => dragging = false);
}
function liveUpdateScrub() {
  const pct = (lvjs.currentTime() / (lvjs.duration() || 1)) * 100;
  document.getElementById("scrubFill").style.width  = pct + "%";
  document.getElementById("scrubThumb").style.left  = pct + "%";
  const behind = Math.max(0, (lvjs.duration() || 0) - lvjs.currentTime());
  document.getElementById("dvrNote").textContent = behind < 2 ? "● You are watching LIVE" : `Behind live by ${Math.round(behind)}s`;
}

function liveWirePopovers() {
  const map = { btnAudio:"popAudio", btnCams:"popCams", btnSettings:"popSettings" };
  Object.entries(map).forEach(([b,p]) => {
    document.getElementById(b).addEventListener("click", (e) => {
      e.stopPropagation();
      document.querySelectorAll(".pop").forEach(x => { if (x.id !== p) x.classList.remove("is-open"); });
      document.getElementById(p).classList.toggle("is-open");
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".pop,[data-pop]")) document.querySelectorAll(".pop").forEach(p => p.classList.remove("is-open"));
  });
  document.querySelectorAll(".pop").forEach(p => {
    p.querySelectorAll(".pop__item").forEach(item => item.addEventListener("click", () => {
      // Camera switch: POST /api/live/{id}/camera { id }
      // Language switch: POST /api/me/preferences { audio }
      p.querySelectorAll(".pop__item").forEach(x => x.classList.remove("is-on"));
      item.classList.add("is-on");
    }));
  });
}

function liveWireKeyboard() {
  document.addEventListener("keydown", (e) => {
    if (["INPUT","TEXTAREA"].includes(e.target.tagName)) return;
    if (e.key === " ")        { e.preventDefault(); document.getElementById("btnPlay").click(); }
    if (e.key === "f"||e.key==="F") document.getElementById("btnFull").click();
    if (e.key === "m"||e.key==="M") document.getElementById("btnMute").click();
    if (e.key === "l"||e.key==="L") document.getElementById("btnGoLive").click();
  });
}