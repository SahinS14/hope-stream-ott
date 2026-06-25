/* ============================================================
   HOPE STREAM — PLANS / CHECKOUT / BILLING LOGIC
   ============================================================ */

/* Plan catalog. Backend will replace via:
   API: GET /api/plans -> [{ id, name, priceMonthly, priceYearly, features[], best }] */
const PLANS = [
  { id:"mobile",  name:"Mobile",   m: 149, y:1499, tag:"Phone & tablet only",
    features:["Watch on 1 device","SD (480p) quality","Ads on most shows","Unlimited movies & TV","Cancel anytime"],
    off:["4K + HDR","Download on 4 devices"]
  },
  { id:"basic",   name:"Basic",    m: 249, y:2499, tag:"Good if you watch alone",
    features:["Watch on 1 device","HD (720p) quality","No ads on most shows","Unlimited movies & TV","Download on 1 device"],
    off:["4K + HDR","Up to 4 simultaneous streams"]
  },
  { id:"standard",name:"Standard", m: 449, y:4499, tag:"Most chosen",  best:true,
    features:["Watch on 2 devices","Full HD (1080p)","No ads","Unlimited movies & TV","Download on 2 devices","Live sports"],
    off:["4K + HDR"]
  },
  { id:"premium", name:"Premium",  m: 649, y:6499, tag:"Best for families & sports",
    features:["Watch on 4 devices","4K + HDR + Dolby Atmos","No ads","Unlimited movies & TV","Download on 4 devices","Live sports in 4K","Multi-cam & commentary"]
  }
];

/* ---------- Plans page ----------
   API: POST /api/billing/select-plan { planId, cycle:'monthly'|'yearly' }
        -> redirect to /pages/checkout.html?plan=... */
function initPlans() {
  const grid = document.getElementById("planGrid"); if (!grid) return;
  const CURRENT = "standard";    // pretend the user is on Standard
  let cycle = "monthly";

  function render() {
    grid.innerHTML = "";
    PLANS.forEach(p => {
      const price = cycle === "yearly" ? p.y : p.m;
      const per   = cycle === "yearly" ? "/year" : "/month";
      const isCurrent = p.id === CURRENT;
      const col = document.createElement("div");
      col.className = "plan-col" + (p.best ? " is-best" : "");
      col.innerHTML = `
        <h3 class="plan-name">${p.name}</h3>
        <div class="plan-price">₹${price}<span class="per">${per}</span></div>
        <p class="plan-tag">${p.tag}</p>
        <ul class="plan-features">
          ${p.features.map(f => `<li>${f}</li>`).join("")}
          ${(p.off||[]).map(f => `<li class="is-off">${f}</li>`).join("")}
        </ul>
        <a class="plan-cta ${isCurrent ? "is-current" : ""}"
           href="checkout.html?plan=${p.id}&cycle=${cycle}">
          ${isCurrent ? "Your current plan" : "Choose " + p.name}
        </a>`;
      grid.appendChild(col);
    });
  }

  document.querySelectorAll(".billing-toggle button").forEach(b => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".billing-toggle button").forEach(x => x.classList.remove("is-on"));
      b.classList.add("is-on");
      cycle = b.dataset.cycle;
      render();
    });
  });

  render();
}

/* ---------- Checkout page ---------- */
function initCheckout() {
  const root = document.getElementById("summary"); if (!root) return;
  const planId = new URLSearchParams(location.search).get("plan") || "standard";
  const cycle  = new URLSearchParams(location.search).get("cycle") || "monthly";
  const plan   = PLANS.find(p => p.id === planId) || PLANS[2];
  const base   = cycle === "yearly" ? plan.y : plan.m;
  const tax    = Math.round(base * 0.18);   // 18% GST
  const total  = base + tax;

  document.getElementById("sumPlan").textContent = `${plan.name} (${cycle === "yearly" ? "Annual" : "Monthly"})`;
  document.getElementById("sumBase").textContent = `₹${base}`;
  document.getElementById("sumTax").textContent  = `₹${tax}`;
  document.getElementById("sumTotal").textContent = `₹${total}`;
  const next = new Date(); next.setMonth(next.getMonth() + (cycle === "yearly" ? 12 : 1));
  document.getElementById("nextBill").textContent = next.toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" });

  // Payment method picker
  document.querySelectorAll(".pay-tile").forEach(t => {
    t.addEventListener("click", () => {
      document.querySelectorAll(".pay-tile").forEach(x => x.classList.remove("is-on"));
      t.classList.add("is-on");
      document.getElementById("methodLabel").textContent = t.dataset.method;
    });
  });

  // Promo code
  document.getElementById("promoBtn").addEventListener("click", (e) => {
    e.preventDefault();
    const code = document.getElementById("promoInput").value.trim();
    if (!code) return;
    console.log("[billing] apply promo", { code });
    document.getElementById("promoMsg").textContent = "Code applied — 10% off first month.";
    document.getElementById("promoMsg").style.color = "#2ecc71";
  });

  // Submit
  document.getElementById("payBtn").addEventListener("click", (e) => {
    e.preventDefault();
    console.log("[billing] charge", { planId, cycle, total });
    window.location.href = "checkout-success.html?plan=" + planId;
  });
}

/* ---------- Checkout success ---------- */
function initSuccess() {
  const el = document.getElementById("sucPlan"); if (!el) return;
  const planId = new URLSearchParams(location.search).get("plan") || "standard";
  const plan = PLANS.find(p => p.id === planId) || PLANS[2];
  el.textContent = plan.name;
}

/* ---------- Cancel membership ---------- */
function initCancel() {
  const f = document.getElementById("cancelForm"); if (!f) return;
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const reason = f.querySelector("input[name=reason]:checked")?.value || "unspecified";
    console.log("[billing] cancel", { reason });
    document.getElementById("cancelStep1").hidden = true;
    document.getElementById("cancelStep2").hidden = false;
  });
}

/* ---------- Redeem ---------- */
function initRedeem() {
  const f = document.getElementById("redeemForm"); if (!f) return;
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = f.code.value.trim();
    if (code.length < 6) { document.getElementById("redeemMsg").textContent = "Code must be at least 6 characters."; return; }
    console.log("[billing] redeem", { code });
    document.getElementById("redeemMsg").style.color = "#2ecc71";
    document.getElementById("redeemMsg").textContent = "Code redeemed. ₹500 added to your account.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const k = document.body.dataset.plans;
  ({ plans:initPlans, checkout:initCheckout, success:initSuccess,
     cancel:initCancel, redeem:initRedeem }[k] || (()=>{}))();
});