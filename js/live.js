/* ============================================================
   HOPE STREAM — LIVE SCHEDULE PAGE
   Day picker + chronological event list.
   API: GET /api/live/schedule?date=YYYY-MM-DD → { events: [] }
   ============================================================ */

/* DUMMY schedule keyed by 0..6 = today..+6 days. */
const SCHEDULE = {
  0: [
    { time:"06:00", end:"08:00", title:"Pre-Match: Champions Trophy", channel:"Hope Sports HD", live:false, sport:"Cricket" },
    { time:"08:30", end:"12:30", title:"India vs Australia — Final",  channel:"Hope Sports 4K", live:true,  sport:"Cricket" },
    { time:"13:00", end:"15:00", title:"Grand Slam Tennis: Semis",    channel:"Hope Sports 2",  live:true,  sport:"Tennis" },
    { time:"15:30", end:"17:00", title:"Hockey Pro League",            channel:"Hope Sports 3",  live:false, sport:"Hockey" },
    { time:"18:00", end:"20:00", title:"Premier League: Matchday 24",  channel:"Hope Sports HD", live:false, sport:"Football" },
    { time:"20:30", end:"22:30", title:"Kabaddi League: Knockouts",    channel:"Hope Sports 2",  live:false, sport:"Kabaddi" },
    { time:"23:00", end:"01:00", title:"F1 Practice: Monaco GP",       channel:"Hope Sports 3",  live:false, sport:"Motorsport" }
  ],
  1: [
    { time:"09:00", end:"12:00", title:"County Cricket: Day 1",       channel:"Hope Sports 2",  live:false, sport:"Cricket" },
    { time:"15:00", end:"17:00", title:"Athletics World Series",      channel:"Hope Sports HD", live:false, sport:"Athletics" },
    { time:"19:30", end:"22:00", title:"La Liga Showdown",            channel:"Hope Sports 3",  live:false, sport:"Football" }
  ],
  2: [{ time:"18:00", end:"20:00", title:"Boxing Night Live",        channel:"Hope Sports HD", live:false, sport:"Boxing" }],
  3: [{ time:"20:00", end:"23:00", title:"F1 Qualifying: Monaco GP", channel:"Hope Sports 3",  live:false, sport:"Motorsport" }],
  4: [{ time:"16:00", end:"19:00", title:"F1 Race: Monaco GP",       channel:"Hope Sports HD", live:false, sport:"Motorsport" }],
  5: [{ time:"19:00", end:"22:00", title:"Premier League Doubleheader", channel:"Hope Sports 2", live:false, sport:"Football" }],
  6: [{ time:"09:00", end:"17:00", title:"Tennis: Slam Finals",      channel:"Hope Sports HD", live:false, sport:"Tennis" }]
};

/* Build day picker + initial render. */
function initLive() {
  const picker   = document.getElementById("dayPicker");
  const schedule = document.getElementById("schedule");

  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today); d.setDate(today.getDate() + i); return d;
  });

  // Day pills — click changes the schedule view
  days.forEach((d, i) => {
    const pill = document.createElement("button");
    pill.className = "day-pill" + (i === 0 ? " is-active" : "");
    pill.innerHTML = `
      <span class="day-pill__dow">${i===0?"Today":d.toLocaleDateString(undefined,{weekday:"short"})}</span>
      <span class="day-pill__day">${d.getDate()}</span>`;
    pill.addEventListener("click", () => {
      picker.querySelectorAll(".day-pill").forEach(p => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      render(i);
    });
    picker.appendChild(pill);
  });

  render(0);

  /* Render events for a given day index. */
  function render(dayIdx) {
    schedule.innerHTML = "";
    const events = SCHEDULE[dayIdx] || [];
    if (!events.length) {
      schedule.innerHTML = `<div class="empty"><h3>No events scheduled</h3><p>Check back closer to match day.</p></div>`;
      return;
    }
    events.forEach(ev => {
      const el = document.createElement("article");
      el.className = "event" + (ev.live ? " event--live" : "");
      el.innerHTML = `
        <div class="event__time">${ev.time}<small>${ev.end}</small></div>
        <div class="event__body">
          <h4>${escapeHtml(ev.title)} ${ev.live ? '<span class="badge badge-live">Live</span>' : ''}</h4>
          <p>${escapeHtml(ev.channel)} • ${escapeHtml(ev.sport)}</p>
        </div>
        <div class="event__cta">
          ${ev.live
            ? `<a class="btn btn-primary" href="live.html?id=h2&title=${encodeURIComponent(ev.title)}">Watch Live</a>`
            : '<button class="btn btn-ghost">Set Reminder</button>'}
        </div>`;
      schedule.appendChild(el);
    });
  }
}