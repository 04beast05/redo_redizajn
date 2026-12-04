/* =========================================================
   AGENCY REDO – BRIEF (brief.html)
   Upitnik u 5 koraka. Odgovori se spremaju u Supabase (tablica
   "briefs") i vide se u adminu → Briefovi (s PDF-om).
   Obavijest na mail (Resend) – vidi supabase/brief-function.ts.
   ========================================================= */
(function () {
  "use strict";
  const form = document.getElementById("brief-form");
  if (!form) return;

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const cfg = window.REDO_CONFIG || {};
  const steps = $$(".brief-step", form);
  const sideItems = $$("#brief-steps li");
  const bar = $("#brief-bar");
  const back = $("#brief-back");
  const nextLabel = $("#brief-next-label");
  const statusEl = $("#brief-status");
  const DRAFT = "redo-brief-draft";
  let cur = 0;
  let maxReached = 0;

  // tekstovi se prevode preko js/i18n.js (ako je stranica na hrvatskom)
  const T = (s) => (window.REDO_I18N && window.REDO_I18N.lang === "hr" && window.REDO_I18N.tr(s)) || s;
  const setLabel = (t) => { t = T(t); nextLabel.dataset.text = t; nextLabel.textContent = t; };
  const setStatus = (msg, type) => { statusEl.textContent = msg ? T(msg) : ""; statusEl.dataset.type = type || ""; };

  /* ---------- koraci ---------- */
  // korak "Video" postoji samo ako je odabrana foto/video produkcija
  const wantsVideo = () => !!form.querySelector('.chips[data-name="services"] input[value="Photo/video production"]:checked');
  const isOn = (k) => steps[k].dataset.if !== "video" || wantsVideo();
  const onList = () => steps.map((_, k) => k).filter(isOn);
  const nextOn = (k, dir) => { do { k += dir; } while (k >= 0 && k < steps.length && !isOn(k)); return k; };
  const isLast = () => nextOn(cur, 1) >= steps.length;
  function syncSide() {
    sideItems.forEach((li, k) => { li.hidden = !isOn(k); });
    const list = onList();
    sideItems.filter((li) => !li.hidden).forEach((li, n) => li.style.setProperty("--n", n + 1));
    bar.style.width = ((list.indexOf(cur) + 1) / list.length) * 100 + "%";
    setLabel(isLast() ? "Send brief" : "Next");
  }
  function show(i, focus) {
    cur = Math.max(0, Math.min(steps.length - 1, i));
    maxReached = Math.max(maxReached, cur);
    steps.forEach((s, k) => { s.hidden = k !== cur; s.classList.toggle("is-active", k === cur); });
    sideItems.forEach((li, k) => {
      li.classList.toggle("is-active", k === cur);
      li.classList.toggle("is-done", k < cur || (k <= maxReached && k !== cur));
      li.tabIndex = k <= maxReached ? 0 : -1;
    });
    back.hidden = cur === 0;
    syncSide();
    setStatus("");
    if (focus) {
      const top = document.getElementById("brief").getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" });
      const first = $("input:not([type=checkbox]):not([type=radio]), textarea", steps[cur]);
      if (first && window.matchMedia("(min-width: 900px)").matches) setTimeout(() => first.focus({ preventScroll: true }), 250);
    }
  }
  sideItems.forEach((li, k) => {
    const go = () => { if (k <= maxReached && isOn(k)) show(k, true); };
    li.addEventListener("click", go);
    li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  back.addEventListener("click", () => show(nextOn(cur, -1), true));

  /* ---------- provjera obaveznih polja ---------- */
  function validate(step) {
    let ok = true, firstBad = null;
    $$(".field", step).forEach((f) => f.classList.remove("is-error"));
    $$("[required]", step).forEach((el) => {
      let bad = false;
      if (el.type === "checkbox") bad = !el.checked;
      else if (el.type === "email") bad = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim());
      else bad = !el.value.trim();
      if (bad) {
        ok = false;
        const f = el.closest(".field") || el.closest(".brief-consent");
        if (f) f.classList.add("is-error");
        firstBad = firstBad || el;
      }
    });
    $$(".chips[data-required]", step).forEach((g) => {
      if (!$("input:checked", g)) { ok = false; g.closest(".field").classList.add("is-error"); firstBad = firstBad || $("input", g); }
    });
    if (!ok) {
      setStatus("Please fill in the marked fields.", "error");
      if (firstBad) firstBad.focus({ preventScroll: false });
    }
    return ok;
  }

  /* ---------- skica se čuva u pregledniku (da se ništa ne izgubi) ---------- */
  function saveDraft() {
    const d = {};
    $$("input, textarea", form).forEach((el) => {
      if (el.classList.contains("hp")) return;
      const key = (el.closest(".chips") ? el.closest(".chips").dataset.name + ":" + el.value : el.name);
      if (!key) return;
      d[key] = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
    });
    try { localStorage.setItem(DRAFT, JSON.stringify(d)); } catch (e) {}
  }
  function loadDraft() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(DRAFT) || "null"); } catch (e) {}
    if (!d) return;
    $$("input, textarea", form).forEach((el) => {
      const key = (el.closest(".chips") ? el.closest(".chips").dataset.name + ":" + el.value : el.name);
      if (!(key in d)) return;
      if (el.type === "checkbox" || el.type === "radio") el.checked = !!d[key]; else el.value = d[key];
    });
  }
  form.addEventListener("input", saveDraft);
  form.addEventListener("change", (e) => {
    saveDraft();
    const f = e.target.closest(".field, .brief-consent");
    if (f) f.classList.remove("is-error");
    if (e.target.closest('.chips[data-name="services"]')) syncSide();
    if (!form.querySelector(".is-error") && statusEl.dataset.type === "error") setStatus("");
  });
  loadDraft();

  /* ---------- skupi odgovore (pitanje + odgovor, kako ih je klijent vidio) ---------- */
  const clean = (t) => String(t || "").replace(/\s+/g, " ").trim();
  function collect() {
    const items = [];
    steps.forEach((step, k) => {
      if (!isOn(k)) return;
      const section = clean($(".brief-legend", step).textContent);
      $$(".field", step).forEach((f) => {
        const lab = $("label, .field-label", f);
        const q = clean(lab ? Array.from(lab.childNodes).filter((n) => !(n.classList && n.classList.contains("opt"))).map((n) => n.textContent).join(" ") : "");
        const chips = $(".chips", f);
        let a, key;
        if (chips) {
          key = chips.dataset.name;
          a = $$("input:checked", chips).map((i) => clean(i.nextElementSibling.textContent));
          if (!a.length) return;
        } else {
          const el = $("input, textarea, select", f);
          if (!el || !el.name) return;
          key = el.name;
          a = el.value.trim();
          if (!a) return;
          if (el.type === "date") { const [y, m, d] = a.split("-"); a = `${d}.${m}.${y}.`; }
        }
        items.push({ section, key, q, a });
      });
    });
    return items;
  }

  /* ---------- slanje ---------- */
  async function send() {
    if (form.hp_field.value) { done(); return; } // bot
    const items = collect();
    const get = (k) => { const it = items.find((x) => x.key === k); return it ? (Array.isArray(it.a) ? it.a.join(", ") : it.a) : ""; };
    const row = {
      name: get("name").slice(0, 120),
      email: get("email").slice(0, 160),
      company: get("company").slice(0, 160),
      services: get("services").slice(0, 400),
      lang: (window.REDO_I18N && window.REDO_I18N.lang) || "en",
      data: { items }
    };
    const btn = $("#brief-next");
    btn.disabled = true;
    setStatus("Sending…");
    try {
      if (!cfg.supabaseUrl || !cfg.supabaseKey) throw new Error("no-config");
      const base = cfg.supabaseUrl.replace(/\/+$/, "");
      const res = await fetch(base + "/rest/v1/briefs", {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: cfg.supabaseKey, Prefer: "return=minimal" },
        body: JSON.stringify(row)
      });
      if (!res.ok) throw new Error("Error " + res.status);
      // obavijest na mail (Resend) – radi tek kad se postavi Edge funkcija "brief"
      fetch(base + "/functions/v1/" + (cfg.briefFunction || "brief"), {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: cfg.supabaseKey },
        body: JSON.stringify({ name: row.name, email: row.email, company: row.company, services: row.services })
      }).catch(() => {});
      done();
    } catch (e) {
      btn.disabled = false;
      if (e.message === "no-config") {
        // bez Supabasea: otvori mail s odgovorima
        const body = items.map((it) => it.q + ":\n" + (Array.isArray(it.a) ? it.a.join(", ") : it.a)).join("\n\n");
        window.location.href = "mailto:" + (cfg.contactEmail || "os.agency.redo@gmail.com") + "?subject=" + encodeURIComponent("Brief – " + row.name) + "&body=" + encodeURIComponent(body);
        return;
      }
      setStatus("Something went wrong. Please try again or email us directly.", "error");
    }
  }
  function done() {
    try { localStorage.removeItem(DRAFT); } catch (e) {}
    steps.forEach((s) => { s.hidden = true; });
    $("#brief-nav").hidden = true;
    setStatus("");
    sideItems.forEach((li) => { li.classList.remove("is-active"); li.classList.add("is-done"); });
    bar.style.width = "100%";
    const d = $("#brief-done");
    d.hidden = false;
    d.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate(steps[cur])) return;
    if (!isLast()) show(nextOn(cur, 1), true);
    else send();
  });
  // Enter u običnom polju = sljedeći korak (ne u textarea)
  form.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && !/checkbox|radio/.test(e.target.type)) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : $("#brief-next").click(); }
  });

  // prijevod (i18n) se primijeni malo kasnije – osvježi natpis gumba
  show(0, false);
  setTimeout(() => setLabel(isLast() ? "Send brief" : "Next"), 1200);
})();
