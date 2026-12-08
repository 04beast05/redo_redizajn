/* =========================================================
   AGENCY REDO – učitavanje sadržaja iz Supabasea (admin panel)
   1) pročita podatke (projekti, kategorije, slike luka, videi,
      About, Services) preko Supabase REST API-ja
   2) ubaci ih u stranicu
   3) tek onda pokrene script.js (animacije)
   Ako Supabase nije podešen ili nešto ne radi, ostaje sadržaj iz HTML-a.
   ========================================================= */
(function () {
  "use strict";

  const cfg = window.REDO_CONFIG || {};
  const page = document.body.dataset.page || "";
  const TIMEOUT = 3500;

  // prijevod HR / EN (js/i18n.js) – učita se odmah, primijeni prije animacija
  const wantsHr = (() => { try { return localStorage.getItem("redo-lang") !== "en"; } catch (e) { return true; } })();
  let i18nPairs = null, i18nPairsEn = null;
  const i18nReady = new Promise((res) => {
    if (window.REDO_I18N) return res();
    const s = document.createElement("script");
    s.src = "js/i18n.js";
    s.onload = s.onerror = () => res();
    document.head.appendChild(s);
  });

  // slike u 3D prstenu izbornika – iste na svim stranicama.
  // Prazni blokovi prstena (bez <img>) se popune ovim slikama redom.
  // Za promjenu slika samo zamijeni nazive ispod (manje, brže verzije slika su u mapi slike/web/).
  const RING_IMAGES = [
    "slike/web/_DSC3682.webp",
    "slike/web/_DSC4766.webp",
    "slike/web/_DSC4273.webp",
    "slike/web/_DSC4359.webp",
    "slike/web/_DSC6751.webp",
    "slike/web/0-1-62.webp"
  ];
  function fillRing() {
    const panels = Array.from(document.querySelectorAll("#ring .ring-panel"));
    panels.forEach((p, i) => {
      if (p.querySelector("img, video")) return;
      const img = document.createElement("img");
      img.src = RING_IMAGES[i % RING_IMAGES.length];
      img.alt = "";
      img.decoding = "async";
      p.appendChild(img);
    });
  }

  // ako mapa slike/web/ (smanjene slike) nije postavljena na server,
  // automatski koristi originale iz slike/ – da se slike uvijek vide
  function webFallback(img) {
    const src = img.getAttribute("src") || "";
    if (src.indexOf("slike/web/") !== 0 || img.dataset.fb) return;
    const swap = () => { img.dataset.fb = "1"; img.src = src.replace("slike/web/", "slike/"); };
    if (img.complete && !img.naturalWidth) swap();
    else img.addEventListener("error", swap, { once: true });
  }
  document.querySelectorAll('img[src^="slike/web/"]').forEach(webFallback);

  function startSite() {
    if (window.__redoStarted) return;
    window.__redoStarted = true;
    try { fillRing(); } catch (e) { console.warn("[Redo] prsten:", e); }
    document.querySelectorAll('#ring img[src^="slike/web/"]').forEach(webFallback);
    i18nReady.then(() => {
      try { if (window.REDO_I18N) window.REDO_I18N.init(i18nPairs, i18nPairsEn); } catch (e) { console.warn("[Redo] prijevod:", e); }
      const s = document.createElement("script");
      s.src = "js/script.js";
      s.onload = () => {
        if (!window.REDO_PREVIEW_ID) return;
        setTimeout(() => {
          const card = Array.from(document.querySelectorAll(".project-card")).find((c) => { try { return JSON.parse(c.dataset.project).id === window.REDO_PREVIEW_ID; } catch (e) { return false; } });
          if (card) card.click();
        }, 900);
      };
      document.body.appendChild(s);
    });
  }

  if (!cfg.supabaseUrl || !cfg.supabaseKey) { startSite(); return; }

  const base = cfg.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/";
  const api = (path) =>
    fetch(base + path, { headers: { apikey: cfg.supabaseKey }, cache: "no-store" }).then((r) => {
      if (!r.ok) throw new Error("Supabase " + r.status);
      return r.json();
    });

  /* ---------- pomoćne funkcije ---------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  // sigurno stvaranje elemenata (bez ubacivanja HTML-a iz baze)
  function el(tag, props, children) {
    const n = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v == null) continue;
        if (k === "class") n.className = v;
        else if (k === "text") n.textContent = v;
        else if (k === "data") Object.assign(n.dataset, v);
        else n.setAttribute(k, v);
      }
    }
    if (tag === "video") n.muted = true; // potrebno za autoplay
    (children || []).forEach((c) => c != null && n.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return n;
  }
  // tekst s novim redovima -> tekst + <br>
  function lines(text) {
    const out = [];
    String(text || "").split(/\n/).forEach((t, i) => {
      if (i) out.push(el("br"));
      out.push(document.createTextNode(t));
    });
    return out;
  }
  const ARROW = () => {
    const a = el("span", { class: "arrow" });
    a.innerHTML = '<svg viewBox="0 0 14 8" fill="none" stroke="currentColor"><path d="M0 4h13M9.5 .5 13 4 9.5 7.5"/></svg><svg viewBox="0 0 14 8" fill="none" stroke="currentColor"><path d="M0 4h13M9.5 .5 13 4 9.5 7.5"/></svg>';
    return a;
  };
  const isVideo = (url) => /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(url || "");

  /* =========================================================
     ZAJEDNIČKO: kategorije u izborniku + kontakt forma
     ========================================================= */
  function renderCategories(cats) {
    if (!cats || !cats.length) return;
    // izbornik (PRODUCTION / SOFTWARE / MARKETING) je fiksan u HTML-u
    const sel = $("#cf-service");
    if (sel) {
      $$("option:not([value=''])", sel).forEach((o) => o.remove());
      cats.forEach((c) => sel.appendChild(el("option", { text: c.name })));
      sel.appendChild(el("option", { text: "Other" }));
    }
  }

  /* =========================================================
     NASLOVNICA: slike luka + videi kategorija
     ========================================================= */
  function renderWheel(rows) {
    const wheel = $("#wheel");
    if (!wheel || !rows || !rows.length) return;
    wheel.textContent = "";
    rows.forEach((r, i) => {
      const media = isVideo(r.url)
        ? el("video", { src: r.url, muted: "", loop: "", autoplay: "", playsinline: "" })
        : el("img", { src: r.url, alt: "", decoding: "async" });
      wheel.appendChild(el("figure", null, [el("div", { class: "ph", "data-label": "Slika " + (i + 1) }, [media])]));
    });
  }

  // videi na naslovnici – koliko god ih je u adminu, svaki se može uključiti/isključiti.
  // Svi dobiju isti "tekući" prijelaz (računa ga js/script.js prema broju videa).
  const isOn = (r) => r.enabled !== false;
  function renderVideos(rows) {
    if (!rows || !rows.length) return;
    rows = rows.slice().sort((a, b) => a.slot - b.slot);
    const section = $("#categories");
    const wrap = $("#cat-layers");
    const capWrap = $("#cat-captions");
    if (!section || !wrap || !capWrap) return;
    const htmlLayers = $$(".cat-media", wrap);           // videi iz index.html (rezerva)
    const tmpl = $(".category-caption", capWrap);        // predložak natpisa (s gumbom)
    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const shown = rows.filter(isOn);
    if (!shown.length) { section.remove(); document.body.classList.add("no-categories"); return; }
    wrap.textContent = "";
    capWrap.textContent = "";
    shown.forEach((r, i) => {
      const url = (mobile && r.video_url_mobile) || r.video_url;
      let layer;
      if (url) {
        layer = el("div", { class: "cat-media ph", "data-label": (r.title || "Video") + " (loop)" });
        const v = el("video", { src: url, muted: "", loop: "", autoplay: "", playsinline: "", preload: i === 0 ? "auto" : "metadata" });
        v.muted = true;
        layer.appendChild(v);
      } else if (htmlLayers[r.slot]) {
        layer = htmlLayers[r.slot];
      } else {
        layer = el("div", { class: "cat-media ph", "data-label": (r.title || "Video") + " (loop)" });
      }
      layer.classList.toggle("is-active", i === 0);
      layer.style.opacity = "";
      wrap.appendChild(layer);
      // natpis (uvodni video, slot 0, nema natpis)
      if (r.slot > 0 && r.title) {
        let cap;
        if (tmpl) {
          cap = tmpl.cloneNode(true);
          $("h3", cap).textContent = r.title;
        } else {
          cap = el("div", { class: "category-caption" }, [el("h3", { text: r.title }), el("a", { class: "cta", href: "projects.html" }, [el("span", { class: "label", "data-t": "cta_projects", text: "Discover all the projects" })])]);
        }
        cap.removeAttribute("data-index");
        cap.dataset.layer = String(i);
        const a = $("a.cta", cap);
        if (a) a.setAttribute("href", r.category_slug ? "projects.html#" + r.category_slug : "projects.html");
        capWrap.appendChild(cap);
      }
    });
  }

  // izbornik (na svim stranicama) = uključeni videi s naslovom, istim redom
  function renderMenu(rows) {
    const ul = $(".menu-main");
    if (!ul || !rows || !rows.length) return;
    const items = rows.slice().sort((a, b) => a.slot - b.slot).filter((r) => isOn(r) && r.slot > 0 && r.title);
    if (!items.length) return;
    ul.textContent = "";
    items.forEach((r) => ul.appendChild(el("li", null, [el("a", {
      href: r.category_slug ? "projects.html#" + r.category_slug : "projects.html",
      text: r.title.toUpperCase()
    })])));
  }

  /* =========================================================
     PROJECTS
     ========================================================= */
  function renderProjects(cats, projects) {
    const list = $("#projects-list");
    const tabs = $("#project-tabs");
    if (!list || !cats || !cats.length || !projects) return;
    list.textContent = "";
    if (tabs) tabs.textContent = "";
    let first = true;
    cats.forEach((c) => {
      const items = projects.filter((p) => p.category_id === c.id);
      if (!items.length) return;
      const grid = el("div", { class: "project-grid", "data-stagger": "" });
      items.forEach((p) => {
        const meta = [p.subtitle, p.year, p.tag].filter(Boolean).join(" / ");
        const media = el("div", { class: "pc-media ph", "data-label": p.title });
        if (p.cover_url) {
          media.appendChild(isVideo(p.cover_url)
            ? el("video", { src: p.cover_url, muted: "", loop: "", autoplay: "", playsinline: "" })
            : el("img", { src: p.cover_url, alt: p.title, loading: "lazy", "data-no-i18n": "" }));
        }
        const data = Object.assign({}, p, { category: c.name });
        grid.appendChild(el("article", {
          class: "project-card", tabindex: "0", role: "button",
          data: { project: JSON.stringify(data) }
        }, [media, el("h3", { class: "pc-name", text: p.title, "data-no-i18n": "" }), meta ? el("p", { class: "pc-meta", text: meta }) : null]));
      });
      list.appendChild(el("section", { class: "project-category", id: c.slug }, [
        el("div", { class: "pcat-head" }, [
          el("h2", { class: "pcat-title", text: c.name }),
          el("span", { class: "pcat-count", text: "(" + String(items.length).padStart(2, "0") + ")" })
        ]),
        grid
      ]));
      if (tabs) tabs.appendChild(el("a", { class: "tab-link" + (first ? " active" : ""), href: "#" + c.slug, text: c.name }));
      first = false;
    });
    if (!list.children.length) list.appendChild(el("p", { class: "projects-empty", text: "Projects coming soon." }));
  }

  /* =========================================================
     POSTAVKE (kontakt podaci, footer, cookie, naslovi) – sve stranice
     ========================================================= */
  function applySettings(st) {
    if (!st) return;
    const each = (k, fn) => $$('[data-cms="' + k + '"]').forEach(fn);
    if (st.phone != null) each("phone", (a) => {
      st.phone = String(st.phone).trim();
      a.textContent = st.phone;
      a.setAttribute("href", "tel:" + st.phone.replace(/[^\d+]/g, ""));
      a.hidden = !st.phone;
      if (a.parentNode && a.parentNode.tagName === "P") a.parentNode.hidden = !st.phone;
    });
    if (st.email) {
      each("email", (a) => { a.textContent = st.email; a.setAttribute("href", "mailto:" + st.email); });
      each("email-link", (a) => a.setAttribute("href", "mailto:" + st.email));
      cfg.contactEmail = st.email;
    }
    if (st.address) {
      each("address", (n) => { n.textContent = ""; lines(st.address).forEach((x) => n.appendChild(x)); });
      each("address-inline", (n) => { n.textContent = st.address.split("\n").map((x) => x.trim()).filter(Boolean).join(", "); });
    }
    if (st.instagram != null) each("instagram", (a) => { a.setAttribute("href", st.instagram || "#"); a.hidden = !st.instagram; });
    if (st.linkedin != null) each("linkedin", (a) => { a.setAttribute("href", st.linkedin || "#"); a.hidden = !st.linkedin; });
    if (st.copyright) each("copyright", (n) => { n.textContent = st.copyright; });
    // stari zadani tekst (prije politike privatnosti) se ignorira; link na politiku ostaje
    if (st.cookie_text && st.cookie_text !== "This website uses cookies. By continuing to browse, you accept the use of cookies.")
      each("cookie", (n) => { const a = n.querySelector(".cookie-more"); n.textContent = st.cookie_text + " "; if (a) n.appendChild(a); });
    if (st.contact_title) each("contact-title", (n) => { n.textContent = ""; lines(st.contact_title).forEach((x) => n.appendChild(x)); });
    if (st.projects_title) each("projects-title", (n) => { n.textContent = st.projects_title; });
    // ostali tekstovi (footer, izbornik, gumbi, kontakt forma, cookie…) – admin → Footer / Postavke
    const tx = st.texts || {};
    $$("[data-t]").forEach((n) => { const v = tx[n.dataset.t]; if (v != null && String(v).trim() !== "") n.textContent = v; });
    $$("[data-t-href]").forEach((n) => { const v = tx[n.dataset.tHref]; if (v && String(v).trim()) n.setAttribute("href", v); });
    // SEO (naslov i opis stranice za Google)
    const seo = (st.seo || {})[page] || {};
    if (seo.title) {
      document.title = seo.title;
      $$('meta[property="og:title"], meta[name="twitter:title"]').forEach((m) => m.setAttribute("content", seo.title));
    }
    if (seo.description) {
      $$('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').forEach((m) => m.setAttribute("content", seo.description));
    }
  }

  /* =========================================================
     NASLOVNICA – tekst ispod luka slika
     ========================================================= */
  function renderHomeText(d) {
    if (!d) return;
    const h = $(".statement .split");
    if (h && Array.isArray(d.statement) && d.statement.length) {
      h.textContent = "";
      d.statement.filter((t) => t.trim()).forEach((t) => h.appendChild(el("span", { class: "flex-line", text: t })));
    }
    const cta = $(".statement .cta");
    if (cta) {
      if (d.cta_label) $(".label", cta).textContent = d.cta_label;
      if (d.cta_link) cta.setAttribute("href", d.cta_link);
      cta.hidden = d.cta_label === "";
    }
  }

  /* =========================================================
     ABOUT
     ========================================================= */
  function renderAbout(d) {
    if (!d) return;
    const hero = $(".about-hero");
    if (hero && Array.isArray(d.hero) && d.hero.length) {
      hero.textContent = "";
      d.hero.forEach((t) => hero.appendChild(t.trim() ? el("span", { class: "flex-line", text: t }) : el("span", { class: "flex-gap", "aria-hidden": "true" })));
    }
    const media = $(".about-media");
    if (media && d.video_url) {
      $$("video, img", media).forEach((n) => n.remove());
      const v = isVideo(d.video_url)
        ? el("video", { src: d.video_url, muted: "", loop: "", autoplay: "", playsinline: "" })
        : el("img", { src: d.video_url, alt: "" });
      media.insertBefore(v, media.firstChild);
    }
    const intro = $(".about-text");
    if (intro && d.intro) { intro.textContent = ""; lines(d.intro).forEach((n) => intro.appendChild(n)); }
    const sec = $(".principles");
    if (sec && Array.isArray(d.principles)) {
      if (d.principles_title) $(".section-title", sec).textContent = d.principles_title;
      const ul = $(".list-container", sec);
      ul.textContent = "";
      d.principles.forEach((p) => ul.appendChild(el("li", { class: "list-item" }, [
        el("h3", null, lines(p.title)),
        el("div", { class: "text" }, [el("p", { text: p.text || "" })])
      ])));
    }
  }

  /* =========================================================
     SERVICES
     ========================================================= */
  function serviceSection(s, isFirst) {
    const ul = el("ul", { class: "list-container" + (Number(s.columns) === 2 ? " cols-2" : ""), "data-stagger": "" });
    (s.items || []).forEach((it) => {
      const p = el("p");
      (it.lines || []).forEach((l, i) => { if (i) p.appendChild(el("br")); p.appendChild(document.createTextNode("+ " + l)); });
      ul.appendChild(el("li", { class: "list-item" }, [el("h3", null, lines(it.title)), el("div", { class: "text" }, [p])]));
    });
    return el("section", { class: "page-section services-block" }, [
      el(isFirst ? "h1" : "h2", { class: "section-title", text: s.title || "" }),
      el("div", { class: "list" }, [ul])
    ]);
  }
  function renderServices(d) {
    if (!d || !Array.isArray(d.sections)) return;
    const main = $("#main");
    const nav = $(".tab-nav", main);
    $$(":scope > section", main).forEach((n) => n.remove());
    d.sections.forEach((s, i) => {
      main.insertBefore(serviceSection(s, i === 0), nav);
      if (i === 0 && Array.isArray(d.clients) && d.clients.length) {
        const grid = el("div", { class: "clients-grid", "data-no-i18n": "" });
        d.clients.forEach((c) => grid.appendChild(el("div", { class: "client" }, [el("h2", { class: "name", text: c })])));
        main.insertBefore(el("section", { class: "clients" }, [el("h2", { class: "section-title", text: d.clients_title || "Our clients" }), grid]), nav);
      }
    });
  }

  /* =========================================================
     POKRETANJE
     ========================================================= */
  // ako sadržaj stigne nakon što su se animacije već pokrenule (spor internet),
  // više se ne ubacuje – inače bi se pokvarili luk slika, kartice projekata...
  const late = (fn) => (x) => { if (!window.__redoStarted) return fn(x); };
  const jobs = [];
  const catsP = api("categories?select=*&order=sort.asc,name.asc");
  jobs.push(catsP.then(late(renderCategories)));
  jobs.push(api("page_content?select=data&key=eq.settings").then(late((r) => applySettings(r[0] && r[0].data))));
  jobs.push(api("page_content?select=data&key=eq.translations").then((r) => {
    const d = (r[0] && r[0].data) || {};
    i18nPairs = d.pairs; i18nPairsEn = d.pairs_en;
  }));

  // videi naslovnice: na naslovnici scena s videima, a na svim stranicama izbornik
  jobs.push(api("home_videos?select=*&order=slot.asc").then(late((rows) => {
    if (page === "home") renderVideos(rows);
    renderMenu(rows);
  })));
  if (page === "home") {
    jobs.push(api("wheel_images?select=url&order=sort.asc,created_at.asc").then(late(renderWheel)));
    jobs.push(api("page_content?select=data&key=eq.home").then(late((r) => renderHomeText(r[0] && r[0].data))));
  }
  if (page === "projects") {
    // pregled nacrta iz admina: projects.html?preview=ID.TOKEN
    const pv = (new URLSearchParams(location.search).get("preview") || "").match(/^([0-9a-f-]{36})\.([0-9a-f]{16,64})$/i);
    const previewP = pv ? fetch(base + "rpc/project_preview", { method: "POST", headers: { apikey: cfg.supabaseKey, "Content-Type": "application/json" },
        body: JSON.stringify({ p_id: pv[1], p_token: pv[2] }) }).then((r) => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null);
    jobs.push(Promise.all([catsP, api("projects?select=*&published=eq.true&order=sort.asc,created_at.desc"), previewP])
      .then(late(([c, p, draft]) => {
        if (draft && draft.id) {
          p = (p || []).filter((x) => x.id !== draft.id);
          p.unshift(draft);
          window.REDO_PREVIEW_ID = draft.id;
        }
        renderProjects(c, p);
        if (draft && draft.id) {
          const bar = el("div", { class: "preview-bar", role: "status" }, [el("b", { text: "Pregled nacrta" }), el("span", { text: " – ovaj projekt još ne vide posjetitelji.", "data-no-i18n": "" })]);
          bar.setAttribute("data-no-i18n", "");
          document.body.appendChild(bar);
        }
      })));
  }
  if (page === "about") jobs.push(api("page_content?select=data&key=eq.about").then(late((r) => renderAbout(r[0] && r[0].data))));
  if (page === "services") jobs.push(api("page_content?select=data&key=eq.services").then(late((r) => renderServices(r[0] && r[0].data))));

  const all = Promise.allSettled(jobs.map((j) => j.catch((e) => { console.warn("[Redo] sadržaj nije učitan:", e); })));
  Promise.race([all, new Promise((res) => setTimeout(res, TIMEOUT))]).then(startSite);
})();
