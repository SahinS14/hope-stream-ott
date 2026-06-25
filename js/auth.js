/* ============================================================
   HOPE STREAM — AUTH FLOW (client-side validation + stubs)
   Every submit handler logs the API contract the backend must
   implement. No real network calls — these are placeholders.
   ============================================================ */

/* ---------- Tiny helpers ---------- */

/* Show / clear inline field error */
function setFieldError(input, msg) {
  const wrap = input.closest(".field");
  const err  = wrap.querySelector(".field-error");
  if (msg) { wrap.classList.add("has-error"); err.textContent = msg; }
  else     { wrap.classList.remove("has-error"); err.textContent = ""; }
}

/* Email regex — loose, RFC-ish */
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

/* Toggle a password input's visibility (eye button) */
function bindEyeToggles(root = document) {
  root.querySelectorAll(".field-icon[data-toggle=pw]").forEach(btn => {
    btn.addEventListener("click", () => {
      const input = btn.parentElement.querySelector("input");
      input.type = input.type === "password" ? "text" : "password";
      btn.setAttribute("aria-pressed", input.type === "text");
    });
  });
}

/* ---------- LOGIN ---------- */
/* API: POST /api/auth/login   body: { email, password, remember }
   resp: { token, user, profiles[] }  -> redirect to /pages/profile-select.html */
function initLogin() {
  const form = document.getElementById("loginForm"); if (!form) return;
  bindEyeToggles(form);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email, pw = form.password;
    let ok = true;
    if (!isEmail(email.value.trim())) { setFieldError(email, "Please enter a valid email."); ok = false; } else setFieldError(email, "");
    if (pw.value.length < 4)          { setFieldError(pw,    "Your password must contain between 4 and 60 characters."); ok = false; } else setFieldError(pw, "");
    if (!ok) return;
    // TODO(backend): call /api/auth/login
    console.log("[auth] login", { email: email.value, remember: form.remember?.checked });
    window.location.href = "../index.html";
  });
}

/* ---------- SIGNUP ---------- */
/* API: POST /api/auth/signup  body: { name, email, password, plan }
   resp: { token, user }  -> redirect to /pages/verify-email.html */
function initSignup() {
  const form = document.getElementById("signupForm"); if (!form) return;
  bindEyeToggles(form);

  // Live password strength meter
  const pw = form.password;
  const bar = document.querySelector(".strength__bar");
  const lbl = document.querySelector(".strength__label");
  pw.addEventListener("input", () => {
    const s = scorePassword(pw.value);
    const pct = ["0%","25%","50%","75%","100%"][s];
    const col = ["#e87c03","#e87c03","#f2a81d","#7ac74f","#2ecc71"][s];
    const txt = ["Too weak","Weak","Fair","Good","Strong"][s];
    bar.style.width = pct; bar.style.background = col;
    lbl.textContent = pw.value ? `Password strength: ${txt}` : "";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    if (!form.name.value.trim())               { setFieldError(form.name,  "Enter your name.");           ok = false; } else setFieldError(form.name, "");
    if (!isEmail(form.email.value.trim()))     { setFieldError(form.email, "Please enter a valid email."); ok = false; } else setFieldError(form.email, "");
    if (scorePassword(pw.value) < 2)           { setFieldError(pw,         "Use 8+ chars with letters & numbers."); ok = false; } else setFieldError(pw, "");
    if (!form.terms.checked)                   { alert("Please accept the Terms of Use to continue."); ok = false; }
    if (!ok) return;
    console.log("[auth] signup", { name: form.name.value, email: form.email.value });
    window.location.href = "verify-email.html?email=" + encodeURIComponent(form.email.value);
  });
}
function scorePassword(v) {
  let s = 0;
  if (v.length >= 8) s++;
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++;
  if (/\d/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v) && v.length >= 12) s++;
  return s;
}

/* ---------- FORGOT PASSWORD ---------- */
/* API: POST /api/auth/forgot  body: { email }  resp: 200 always (don’t leak existence) */
function initForgot() {
  const form = document.getElementById("forgotForm"); if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isEmail(form.email.value.trim())) { setFieldError(form.email, "Please enter a valid email."); return; }
    setFieldError(form.email, "");
    console.log("[auth] forgot", { email: form.email.value });
    // Swap card to "check your inbox" success state
    document.getElementById("forgotInitial").hidden = true;
    document.getElementById("forgotSent").hidden = false;
  });
}

/* ---------- RESET PASSWORD ---------- */
/* API: POST /api/auth/reset  body: { token, password }  resp: 200 */
function initReset() {
  const form = document.getElementById("resetForm"); if (!form) return;
  bindEyeToggles(form);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const a = form.password, b = form.confirm;
    let ok = true;
    if (scorePassword(a.value) < 2) { setFieldError(a, "Use 8+ chars with letters & numbers."); ok = false; } else setFieldError(a, "");
    if (a.value !== b.value)        { setFieldError(b, "Passwords do not match.");              ok = false; } else setFieldError(b, "");
    if (!ok) return;
    console.log("[auth] reset", { token: qs("token") });
    document.getElementById("resetInitial").hidden = true;
    document.getElementById("resetDone").hidden = false;
  });
}

/* ---------- VERIFY EMAIL (6-digit OTP) ---------- */
/* API: POST /api/auth/verify  body: { email, code }  resp: 200 -> login */
function initVerify() {
  const row = document.getElementById("otpRow"); if (!row) return;
  const inputs = Array.from(row.querySelectorAll("input"));
  inputs.forEach((inp, i) => {
    inp.addEventListener("input", () => {
      inp.value = inp.value.replace(/\D/g, "").slice(0, 1);
      if (inp.value && i < inputs.length - 1) inputs[i + 1].focus();
      maybeSubmit();
    });
    inp.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !inp.value && i > 0) inputs[i - 1].focus();
    });
    inp.addEventListener("paste", (e) => {
      const txt = (e.clipboardData.getData("text") || "").replace(/\D/g, "").slice(0, 6);
      if (!txt) return;
      e.preventDefault();
      txt.split("").forEach((ch, k) => { if (inputs[k]) inputs[k].value = ch; });
      inputs[Math.min(txt.length, 5)].focus();
      maybeSubmit();
    });
  });
  function maybeSubmit() {
    const code = inputs.map(i => i.value).join("");
    if (code.length === 6) {
      console.log("[auth] verify", { email: qs("email"), code });
      setTimeout(() => { window.location.href = "../index.html"; }, 400);
    }
  }

  // Resend cooldown
  const resend = document.getElementById("resendBtn");
  const cd     = document.getElementById("resendCd");
  let t = 30;
  const tick = setInterval(() => {
    t--; cd.textContent = ` (${t}s)`;
    if (t <= 0) { clearInterval(tick); cd.textContent = ""; resend.disabled = false; }
  }, 1000);
  resend.addEventListener("click", () => {
    console.log("[auth] resend code", { email: qs("email") });
    resend.disabled = true; t = 30; cd.textContent = ` (${t}s)`;
    const tk = setInterval(() => { t--; cd.textContent = ` (${t}s)`; if (t<=0){clearInterval(tk); cd.textContent=""; resend.disabled=false;} }, 1000);
  });
}

/* ---------- SOCIAL CALLBACK ---------- */
/* OAuth redirect lands here; backend already exchanged code+token cookie. */
function initCallback() {
  const status = document.getElementById("cbStatus"); if (!status) return;
  // Simulate the exchange
  const provider = qs("provider") || "google";
  console.log("[auth] oauth callback", { provider, code: qs("code") });
  setTimeout(() => {
    status.textContent = `Signed in with ${provider}. Taking you home…`;
    setTimeout(() => { window.location.href = "../index.html"; }, 800);
  }, 900);
}

/* ---------- ACCOUNT LOCKED ---------- */
function initLocked() {
  const btn = document.getElementById("unlockBtn"); if (!btn) return;
  btn.addEventListener("click", () => {
    console.log("[auth] request unlock email");
    btn.textContent = "Email sent — check your inbox";
    btn.disabled = true;
  });
}

/* ---------- bootstrap based on body[data-auth] ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const key = document.body.dataset.auth;
  ({ login:initLogin, signup:initSignup, forgot:initForgot, reset:initReset,
     verify:initVerify, callback:initCallback, locked:initLocked }[key] || (()=>{}))();
});

/* qs() helper duplicate (auth pages don’t load shared.js) */
function qs(name){ return new URLSearchParams(window.location.search).get(name); }