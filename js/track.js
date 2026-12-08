/* =========================================================
   AGENCY REDO – ANONIMNA STATISTIKA
   Broji samo preglede stranica: koja stranica, odakle (samo domena),
   vrsta uređaja i jezik. Bez kolačića, bez localStorage-a, bez IP adrese
   i bez ikakvog identifikatora posjetitelja. Rezultati: admin → Statistika.
   ========================================================= */
(function () {
  "use strict";
  const cfg = window.REDO_CONFIG || {};
  const base = (cfg.supabaseUrl || "").replace(/\/+$/, "");
  if (!base || !cfg.supabaseKey) return;
  if (/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent || "") || navigator.webdriver) return;
  if (/[?&]preview=/.test(location.search)) return;                 // pregled nacrta
  if (!/^(agencyredo\.com|www\.agencyredo\.com|redoredizajn\.vercel\.app)$/.test(location.hostname)) return;   // samo prava stranica

  const device = () => { const w = Math.min(screen.width || 0, window.innerWidth || 9999); return w < 700 ? "mobile" : w < 1100 ? "tablet" : "desktop"; };
  const lang = () => (window.REDO_I18N && window.REDO_I18N.lang) || (document.documentElement.lang || "").slice(0, 2);
  const ref = () => {
    try {
      if (!document.referrer) return "";
      const h = new URL(document.referrer).hostname.replace(/^www\./, "");
      return h === location.hostname.replace(/^www\./, "") ? "" : h;
    } catch (e) { return ""; }
  };
  const sent = new Set();
  function send(path) {
    if (sent.has(path)) return;
    sent.add(path);
    try {
      fetch(base + "/rest/v1/rpc/track_view", {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json", apikey: cfg.supabaseKey },
        body: JSON.stringify({ p_path: path, p_ref: ref(), p_device: device(), p_lang: lang() })
      }).catch(() => {});
    } catch (e) {}
  }
  let p = location.pathname.replace(/\/index\.html$/, "/");
  if (!/\.html$/.test(p) && p !== "/") p = p.replace(/\/$/, "") + ".html";
  // pričekaj da se odabere jezik pa pošalji
  setTimeout(() => send(p), 1500);
  // otvoren projekt (projects.html)
  document.addEventListener("redo:project", (e) => { if (e.detail) send("/projects.html#p:" + String(e.detail).slice(0, 120)); });
})();
