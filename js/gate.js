/* =========================================================
   AGENCY REDO – stanje stranice (admin → Pregled → Stanje stranice)
   live        = normalno
   maintenance = „U izradi – uskoro se vraćamo”
   off         = stranica isključena
   Admin vidi pravu stranicu ako otvori link s ?preview=1.
   Stranice za klijente (/s/…) i /upload rade uvijek.
   ========================================================= */
(function () {
  "use strict";
  var path = location.pathname;
  if (/\/admin\//.test(path) || /^\/[sp]\//.test(path) || /\/(upload|share|offer|privacy)(\.html)?$/.test(path) || /politika-privatnosti/.test(path)) return;
  var cfg = window.REDO_CONFIG || {};
  if (!cfg.supabaseUrl || !cfg.supabaseKey) return;
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var preview = false;
  try {
    var qs = new URLSearchParams(location.search).get("preview");
    if (qs === "1") sessionStorage.setItem("redo-preview", "1");
    if (qs === "0") sessionStorage.removeItem("redo-preview");
    preview = sessionStorage.getItem("redo-preview") === "1";
    if (/^[0-9a-f-]{36}\.[0-9a-f]{16,64}$/i.test(qs || "")) preview = true;   // tajni link za pregled nacrta projekta
  } catch (e) {}
  if (preview) return;

  var de = document.documentElement;
  var cached = ls("redo-mode");
  // dok ne znamo stanje, sakrij sadržaj (osim ako je zadnji put bilo „live”) – najviše 2,5 s
  if (cached && cached !== "live") de.classList.add("redo-gate");
  else if (!cached) de.classList.add("redo-gate");
  var style = document.createElement("style");
  style.textContent = "html.redo-gate body{visibility:hidden}" +
    "html.redo-closed,html.redo-closed body{overflow:hidden!important;height:100%}" +
    "html.redo-closed body>*:not(.redo-closed-screen){display:none!important}" +
    ".redo-closed-screen{position:fixed;inset:0;z-index:2147483647;background:#000;color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(24px,5vw,60px);font-family:'Source Sans 3',system-ui,sans-serif}" +
    ".redo-closed-screen img{height:42px;width:auto;align-self:flex-start}" +
    ".redo-closed-screen h1{font-family:'Monument Extended','Arial Black',sans-serif;font-weight:800;text-transform:uppercase;font-size:clamp(34px,8vw,120px);line-height:.95;margin:0 0 24px;letter-spacing:-.01em}" +
    ".redo-closed-screen p{font-size:clamp(17px,1.6vw,22px);max-width:34ch;margin:0;color:#cfcfcf;line-height:1.4}" +
    ".redo-closed-screen .rc-foot{display:flex;flex-wrap:wrap;gap:10px 28px;font-size:15px;color:#9b9b9b}" +
    ".redo-closed-screen a{color:#fff;text-decoration:none;border-bottom:1px solid rgba(255,255,255,.35)}" +
    ".redo-closed-screen a:hover{border-color:#fff}" +
    ".redo-closed-screen .rc-dot{display:inline-block;width:.16em;height:.16em;border-radius:50%;background:#f2a31b;margin-right:.18em;vertical-align:.32em;animation:rcPulse 1.6s ease-in-out infinite}" +
    "@keyframes rcPulse{50%{opacity:.25}}";
  (document.head || de).appendChild(style);
  var release = function () { de.classList.remove("redo-gate"); };
  var timer = setTimeout(release, 2500);

  function closedScreen(mode, data) {
    var hr = (ls("redo-lang") || "hr") !== "en";
    var txt = hr ? (data.maintenance_hr || "") : (data.maintenance_en || "");
    var title, body;
    if (mode === "maintenance") {
      title = hr ? "U izradi" : "Under construction";
      body = txt || (hr ? "Radimo na nečemu novom. Uskoro se vraćamo." : "We're working on something new. Be back soon.");
    } else {
      title = hr ? "Uskoro" : "Be back soon";
      body = txt || (hr ? "Stranica trenutno nije dostupna." : "The website is currently unavailable.");
    }
    var email = data.email || "os.agency.redo@gmail.com";
    var phone = data.phone || "+385 99 8459 320";
    var ig = data.instagram || "";
    var s = document.createElement("div");
    s.className = "redo-closed-screen";
    s.setAttribute("role", "main");
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    s.innerHTML =
      '<img src="/slike/redo_multimediaagency1.png" alt="Agency Redo" onerror="this.remove()">' +
      '<div><h1>' + (mode === "maintenance" ? '<span class="rc-dot"></span>' : "") + esc(title) + '</h1><p>' + esc(body) + '</p></div>' +
      '<div class="rc-foot"><a href="mailto:' + esc(email) + '">' + esc(email) + '</a><a href="tel:' + esc(phone.replace(/\s+/g, "")) + '">' + esc(phone) + '</a>' +
      (/^https:\/\//.test(ig) ? '<a href="' + esc(ig) + '" target="_blank" rel="noopener">Instagram</a>' : "") + '<span>Osijek</span></div>';
    var show = function () {
      document.body.appendChild(s);
      de.classList.add("redo-closed");
      document.title = "Agency Redo – " + title;
      var m = document.createElement("meta"); m.name = "robots"; m.content = "noindex"; document.head.appendChild(m);
      document.querySelectorAll("video").forEach(function (v) { try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} });
      release();
    };
    if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
  }

  var url = cfg.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/page_content?select=data&key=eq.settings";
  fetch(url, { headers: { apikey: cfg.supabaseKey }, cache: "no-store" })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) {
      var data = (rows && rows[0] && rows[0].data) || {};
      var mode = ["maintenance", "off"].indexOf(data.site_mode) >= 0 ? data.site_mode : "live";
      ls("redo-mode", mode);
      clearTimeout(timer);
      if (mode === "live") release();
      else closedScreen(mode, data);
    })
    .catch(function () { clearTimeout(timer); release(); });
})();
