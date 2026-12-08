/* =========================================================
   AGENCY REDO – admin panel (Supabase)
   Projekti, kategorije, slike i videi naslovnice, About, Services
   i poruke s kontakt forme.
   ========================================================= */
(function () {
  "use strict";

  const cfg = window.REDO_CONFIG || {};
  const BUCKET = cfg.storageBucket || "media";
  // polazni sadržaj About/Services (isti kao u HTML-u) – koristi se dok u bazi nema ništa
  const DEFAULTS = {
    "about": {
      "hero": [
        "Based in Osijek, Croatia,",
        "Agency Redo is a team of people from",
        "marketing, production, software and PR",
        "combining all in one agency",
        "delivering results to over 20+ clients a month.",
        "",
        "Let's create something big, together!"
      ],
      "video_url": "",
      "intro": "Powered by an in-house collective of 5 talents, a trusted regional network of creatives,\nand a deep sense of co-creation, we deliver strategic clarity, cultural relevance,\nand craft excellence to those willing to make a difference.",
      "principles_title": "Our guiding principles",
      "principles": [
        {
          "title": "Authentic\ncommitment",
          "text": "We take on projects we believe in. Passion, purpose, and impact guide everything we do."
        },
        {
          "title": "Reliability &\ntransparency",
          "text": "We define objectives, scope, budget, and timing upfront. From the first presentation you see the full picture, creative and production together, ensuring serenity and trust throughout the whole process."
        },
        {
          "title": "Flexibility\n& agility",
          "text": "We plug in exactly where you need us, from full campaigns support (strategy to final delivery), to standalone creative, production or post-production."
        },
        {
          "title": "Tailor-made\nteams",
          "text": "We curate the right talents for their fit with your project’s DNA ensuring relevance and outstanding craft."
        },
        {
          "title": "Co-creation\nat every step",
          "text": "We shape every project together, from briefing to delivery. You collaborate directly with our experts at our studio, fostering collaboration, agility, and efficiency."
        },
        {
          "title": "Proximity",
          "text": "We are in the heart of Osijek so we can truly understand your world and your needs, delivering relevant work powered by our expertise, blending local insight with global experience."
        }
      ]
    },
    "services": {
      "sections": [
        {
          "title": "Our services",
          "columns": 3,
          "items": [
            {
              "title": "Web & app\ndevelopment",
              "lines": [
                "Websites & landing pages",
                "Web shops",
                "Mobile apps (iOS & Android)",
                "CMS & admin panels",
                "SEO optimization",
                "Maintenance & hosting"
              ]
            },
            {
            "title": "Branding\n& design",
            "lines": [
              "Logo & visual identity",
              "Brand guidelines",
              "Graphic design",
              "Packaging design",
              "Print & promotional materials",
              "UX/UI design"
            ]
          },
            {
              "title": "Photo/video\nproduction",
              "lines": [
                "Photos & videos",
                "2D/3D animation",
                "Video editing",
                "Color grading",
                "Sound design",
                "VFX & CGI"
              ]
            },
            {
              "title": "Social media\nmanagement",
              "lines": [
                "Communication & content strategy",
                "Content creation",
                "Community management",
                "Paid ads (Meta, TikTok, Google)",
                "Analytics & reporting"
              ]
            },
            {
              "title": "Marketing",
              "lines": [
                "Creative strategy & direction",
                "360° campaigns & comms plans",
                "Brand positioning",
                "Visual identity",
                "Brand activations"
              ]
            },
            {
              "title": "PR",
              "lines": [
                "Media relations",
                "Press releases",
                "Experiential events",
                "Partnerships & brand collaborations",
                "Crisis communication"
              ]
            }
          ]
        }
      ],
      "clients_title": "Our clients",
      "clients": [
        "VINUM ACADEMICUM",
        "UNIOS",
        "EN PRIMEUR 26'",
        "WINEOS",
        "FUTURRA",
        "PIVNICA BROKO",
        "MAMMA MIA LA PASTA",
        "THERA FIREPLACES",
        "DUBIOZA RENT A BAR",
        "BOOM BURGERS & BBQ",
        "ROOTOOS INC.",
        "OMEGA CONCEPT BAR",
        "LIROS RENT A BOAT",
        "KAMELEON SECURITY",
        "MIX AUTO",
        "KONCERT PRODUKCIJA",
        "SOBA 23",
        "PAINTBALL RANCH",
        "PARTY HOUSE RANCH D.O.O.",
        "MALI PODROOM",
        "RING ROOM",
        "GRAFOS",
        "INHOF D.O.O.",
        "TOMICA ĐUKIĆ"
      ]
    },
    "home": {
      "statement": [
        "Bringing together",
        "the best talents from each industry,",
        "we believe creativity is more",
        "than expression. It’s a force",
        "that has meaningful resonance."
      ],
      "cta_label": "About",
      "cta_link": "about.html"
    },
    "settings": {
      "phone": "+385 99 8459 320",
      "email": "os.agency.redo@gmail.com",
      "address": "Osijek",
      "instagram": "https://www.instagram.com/",
      "linkedin": "https://www.linkedin.com/",
      "copyright": "Agency Redo. All rights reserved.",
      "cookie_text": "We only store what the site needs to work – no tracking, no ads. “Accept” also lets YouTube and Vimeo videos load automatically.",
      "contact_title": "Let's create\nsomething big,\ntogether!",
      "projects_title": "Projects"
    }
  };

  /* ---------- pomoćne funkcije ---------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // h("div", { class: "x", text: "..", onclick: fn }, child1, child2...)
  function h(tag, props, ...children) {
    const n = document.createElement(tag);
    if (props) {
      for (const k in props) {
        const v = props[k];
        if (v == null || v === false) continue;
        if (k === "class") n.className = v;
        else if (k === "text") n.textContent = v;
        else if (k === "value") n.value = v;
        else if (k === "checked") n.checked = !!v;
        else if (k === "style") n.style.cssText = v;
        else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
        else n.setAttribute(k, v === true ? "" : v);
      }
    }
    children.flat().forEach((c) => {
      if (c == null || c === false) return;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return n;
  }

  const isVideo = (x) => /\.(mp4|webm|mov|m4v|ogv)(\?|$)/i.test(typeof x === "string" ? x : (x && x.name) || "") ||
    (x && x.type && x.type.startsWith("video/"));

  function mediaEl(url) {
    if (!url) return null;
    if (isVideo(url)) {
      const v = h("video", { src: url, muted: true, loop: true, autoplay: true, playsinline: true });
      v.muted = true;
      return v;
    }
    return h("img", { src: url, alt: "" });
  }

  function slugify(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "kategorija";
  }

  let toastTimer = null;
  let silent = false, silentErr = null;   // tijekom automatskog spremanja nema overlaya ni "spremljeno" poruka
  function toast(msg, isErr) {
    if (silent && isErr) silentErr = msg;
    if (silent && !isErr) return;
    const t = $("#toast");
    t.textContent = msg;
    t.classList.toggle("err", !!isErr);
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), isErr ? 5000 : 2500);
  }
  function busy(text) {
    if (silent) return { set() {}, done() {} };
    const b = h("div", { class: "busy", text: text || "Spremam…" });
    document.body.appendChild(b);
    return {
      set: (t) => { b.textContent = t; },
      done: () => b.remove()
    };
  }
  const errText = (e) => (e && (e.message || e.error_description || e.error)) || String(e);

  function filePicker(opts, onFiles) {
    const input = h("input", { type: "file", accept: opts.accept || "image/*,video/*", multiple: !!opts.multiple, disabled: !!opts.disabled });
    input.addEventListener("change", () => { if (input.files.length) onFiles(Array.from(input.files)); input.value = ""; });
    return h("span", { class: "btn btn-sm file-btn" + (opts.primary ? " btn-primary" : "") + (opts.disabled ? " is-disabled" : "") }, opts.label, input);
  }

  // YouTube / Shorts / Vimeo / MP4 link -> podaci za ugradnju
  function parseVideo(url) {
    url = String(url || "").trim();
    let m;
    if ((m = url.match(/youtube\.com\/shorts\/([\w-]{6,})/i))) return { provider: "youtube", id: m[1], kind: "short", url };
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|live\/|v\/)|youtu\.be\/)([\w-]{6,})/i))) return { provider: "youtube", id: m[1], kind: "video", url };
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i))) return { provider: "vimeo", id: m[1], kind: "video", url };
    if (/^https?:\/\/.+\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return { provider: "file", kind: "video", url };
    return null;
  }
  function embedSrc(v) {
    if (v.provider === "youtube") return `https://www.youtube-nocookie.com/embed/${v.id}?rel=0&modestbranding=1&playsinline=1`;
    if (v.provider === "vimeo") return `https://player.vimeo.com/video/${v.id}?dnt=1`;
    return v.url;
  }
  // učitaj stvarne dimenzije slike/videa (za prikaz i provjeru)
  function natural(url) {
    return new Promise((res) => {
      if (isVideo(url)) {
        const v = document.createElement("video");
        v.onloadedmetadata = () => res({ w: v.videoWidth, h: v.videoHeight });
        v.onerror = () => res(null);
        v.src = url;
      } else {
        const i = new Image();
        i.onload = () => res({ w: i.naturalWidth, h: i.naturalHeight });
        i.onerror = () => res(null);
        i.src = url;
      }
    });
  }

  /* ---------- bez podešenog Supabasea ---------- */
  if (!cfg.supabaseUrl || !cfg.supabaseKey || !window.supabase) {
    $("#no-config").hidden = false;
    return;
  }
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey);

  async function q(promise) {
    const { data, error } = await promise;
    if (error) throw error;
    return data;
  }

  /* ---------- spremište (Storage) ---------- */
  // velike fotografije (npr. 6000×4000 s fotoaparata) se prije učitavanja smanje
  // na najviše 2000 px i spreme kao WebP – stranica je puno brža (i bolja za Google).
  // GIF-ovi, videi i manje slike ostaju kakvi jesu.
  const MAX_SIDE = 2000;
  async function shrinkImage(file) {
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type || "")) return file;
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
      if (k === 1 && file.size < 900 * 1024) { bmp.close && bmp.close(); return file; }
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close && bmp.close();
      let blob = await new Promise((res) => c.toBlob(res, "image/webp", 0.82));
      // stariji Safari ne zna WebP – onda JPEG (osim za PNG s prozirnošću)
      if (blob && blob.type !== "image/webp") blob = /png/i.test(file.type) ? null : await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
      if (!blob || blob.size >= file.size) return file;
      const ext = blob.type === "image/webp" ? ".webp" : ".jpg";
      return new File([blob], file.name.replace(/\.[^.]+$/, "") + ext, { type: blob.type });
    } catch (e) { return file; }
  }

  async function upload(file, folder) {
    file = await shrinkImage(file);
    const safe = file.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]+/g, "-");
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`;
    const { error } = await sb.storage.from(BUCKET).upload(path, file, {
      cacheControl: "31536000", upsert: false, contentType: file.type || undefined
    });
    if (error) throw error;
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  function pathFromUrl(url) {
    const marker = `/object/public/${BUCKET}/`;
    const i = (url || "").indexOf(marker);
    return i < 0 ? null : decodeURIComponent(url.slice(i + marker.length).split("?")[0]);
  }
  async function removeFiles(urls) {
    const paths = (urls || []).map(pathFromUrl).filter(Boolean);
    if (paths.length) await sb.storage.from(BUCKET).remove(paths).catch(() => {});
  }

  /* =========================================================
     PRIJAVA
     ========================================================= */
  const loginEl = $("#login"), panelEl = $("#panel"), view = $("#view");

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const msg = $("#login-msg");
    msg.textContent = "";
    const btn = $("button", f);
    btn.disabled = true;
    const { data, error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value });
    btn.disabled = false;
    if (error) { msg.textContent = "Prijava nije uspjela: " + errText(error); return; }
    enter(data.session);
  });

  $("#logout").addEventListener("click", async () => {
    await sb.auth.signOut();
    location.reload();
  });

  async function enter(session) {
    const { data: ok, error } = await sb.rpc("is_admin");
    if (error || !ok) {
      $("#login-msg").textContent = "Ovaj račun nema admin prava (dodaj mail u tablicu admins).";
      await sb.auth.signOut();
      loginEl.hidden = false; panelEl.hidden = true;
      return;
    }
    loginEl.hidden = true;
    panelEl.hidden = false;
    $("#side-user").textContent = session.user.email;
    go(location.hash.slice(1) || "overview");
    startNotifs();
    setTimeout(() => autoTranslate().catch(() => {}), 4000);   // dovrši prijevode u pozadini
  }

  (async () => {
    const { data } = await sb.auth.getSession();
    if (data.session) enter(data.session);
    else loginEl.hidden = false;
  })();

  /* =========================================================
     NAVIGACIJA
     ========================================================= */
  const views = {};
  let current = "overview";
  // nespremljene promjene (About, Services, Postavke, tekst naslovnice)
  let unsaved = false;
  /* ---------- AUTOMATSKO SPREMANJE ----------
     Svaka stranica admina javi svoju funkciju spremanja (setAutosave);
     svaka promjena u poljima je pokrene ~1 s nakon zadnjeg tipkanja. */
  let autoFn = null, autoTimer = null, autoRunning = null;
  const autoState = h("span", { class: "auto-state", role: "status" });
  function setAuto(text, cls) { autoState.textContent = text; autoState.className = "auto-state" + (cls ? " " + cls : ""); }
  function setAutosave(fn) { autoFn = fn; setAuto("Sve se sprema automatski", "idle"); }
  function scheduleAuto() {
    if (!autoFn) return;
    setAuto("Promjene…", "busy");
    clearTimeout(autoTimer);
    autoTimer = setTimeout(runAuto, 900);
  }
  async function runAuto() {
    clearTimeout(autoTimer); autoTimer = null;
    if (!autoFn) return;
    if (autoRunning) { await autoRunning; }
    setAuto("Spremam…", "busy");
    silent = true; silentErr = null;
    autoRunning = (async () => { try { await autoFn(); } catch (e) { silentErr = errText(e); } })();
    await autoRunning;
    autoRunning = null; silent = false;
    if (silentErr) { setAuto("Nije spremljeno – " + silentErr, "err"); toast("Nije spremljeno: " + silentErr, true); }
    else { setAuto("Spremljeno " + new Date().toLocaleTimeString("hr-HR", { hour: "2-digit", minute: "2-digit" }), "ok"); unsaved = false; scheduleTranslate(); }
  }
  async function flushAuto() { if (autoTimer) await runAuto(); else if (autoRunning) await autoRunning; }
  // element koji ima svoje spremanje (npr. jedan red tablice) – ne pokreće spremanje cijele stranice
  function ownSave(el, fn, delay) {
    el.setAttribute("data-own-save", "");
    let t = null;
    const run = async () => {
      setAuto("Spremam…", "busy");
      silent = true; silentErr = null;
      try { await fn(); } catch (e) { silentErr = errText(e); }
      silent = false;
      if (silentErr) { setAuto("Nije spremljeno – " + silentErr, "err"); toast("Nije spremljeno: " + silentErr, true); }
      else { setAuto("Spremljeno " + new Date().toLocaleTimeString("hr-HR", { hour: "2-digit", minute: "2-digit" }), "ok"); scheduleTranslate(); }
    };
    const on = (e) => { if (e.target.type === "file") return; setAuto("Promjene…", "busy"); clearTimeout(t); t = setTimeout(run, delay || 900); };
    el.addEventListener("input", on);
    el.addEventListener("change", (e) => { if (e.target.tagName === "SELECT" || e.target.type === "checkbox") on(e); });
    return el;
  }
  const GUARDED = ["about", "services", "settings", "footer", "home"];
  const markUnsaved = () => { if (GUARDED.includes(current)) unsaved = true; scheduleAuto(); };
  const skipAuto = (e) => e.target.type === "file" || e.target.closest("[data-own-save], [data-noauto]");
  view.addEventListener("input", (e) => { if (!skipAuto(e)) markUnsaved(); });
  view.addEventListener("change", (e) => { if (!skipAuto(e) && (e.target.tagName === "SELECT" || e.target.type === "checkbox")) markUnsaved(); });
  window.addEventListener("beforeunload", (e) => { if (autoTimer || autoRunning) { e.preventDefault(); e.returnValue = ""; } });
  // mobitel: izbornik iza "burger" gumba
  const sideEl = document.querySelector(".side");
  const burger = document.getElementById("burger");
  const setMenu = (open) => { sideEl.classList.toggle("is-open", open); burger.setAttribute("aria-expanded", open ? "true" : "false"); document.body.classList.toggle("menu-open", open); };
  if (burger) burger.addEventListener("click", () => setMenu(!sideEl.classList.contains("is-open")));
  document.querySelectorAll("#side-nav button").forEach((b) => b.addEventListener("click", () => { setMenu(false); go(b.dataset.tab); }));

  // kratki opis ispod naslova + link na tu stranicu weba (samo izgled)
  const VIEW_INFO = {
    overview: ["Sve novo na jednom mjestu. Klikni pločicu ili stavku za detalje.", "../index.html"],
    home: ["Videi, slike u valu i tekst na početnoj stranici.", "../index.html"],
    projects: ["Projekti na stranici Projects. Klikni projekt za uređivanje ili dodaj novi.", "../projects.html"],
    categories: ["Kategorije projekata – kartice na stranici Projects i izbor usluge u kontakt formi.", "../projects.html"],
    about: ["Tekst, video i načela na stranici About.", "../about.html"],
    services: ["Usluge i klijenti na stranici Services.", "../services.html"],
    footer: ["Kontakt podaci i tekstovi u dnu svake stranice.", "../index.html"],
    settings: ["Gumbi, kontakt forma, cookie obavijest i opis stranica za Google.", "../contact.html"],
    translations: ["Hrvatska verzija tekstova – posjetitelj bira jezik gumbom HR / EN.", "../index.html"],
    messages: ["Poruke poslane preko kontakt forme.", ""],
    shares: ["Pošalji klijentu galeriju fotografija, video na pregled ili gotove radove. Za svako dijeljenje biraš smije li preuzimati, birati, komentirati i odobriti.", ""],
    files: ["Datoteke koje klijenti pošalju preko skrivene stranice /upload (spremaju se u Google Drive). Link šalješ samo kome želiš.", "../upload"],
    briefs: ["Briefovi koje klijenti ispune na stranici Brief projekta. Link za slanje kopiraš na Pregledu (Brze radnje).", "../brief.html"]
  };
  function addViewInfo(tab) {
    const info = VIEW_INFO[tab || current];
    const head = view.querySelector(".view-head");
    if (!info || !head) return;
    if (autoFn && !head.contains(autoState)) {
      let tools = head.querySelector(".tools");
      if (!tools) { tools = h("div", { class: "tools" }); head.appendChild(tools); }
      tools.prepend(autoState);
    }
    if (view.querySelector(".view-desc")) return;
    head.after(h("div", { class: "view-desc" },
      h("p", { text: info[0] }),
      info[1] ? h("a", { class: "view-link", href: info[1], target: "_blank", rel: "noopener", text: "Otvori na stranici ↗" }) : null));
  }
  // stranice koje se iscrtavaju ponovno (About, Services…) – opis i status ostaju
  new MutationObserver(() => { if (view.querySelector(".view-head")) addViewInfo(); }).observe(view, { childList: true });

  async function go(tab) {
    if (!views[tab]) tab = "overview";
    await flushAuto();           // prvo spremi ono što se još nije stiglo spremiti
    unsaved = false;
    autoFn = null;
    current = tab;
    document.body.dataset.tab = tab;
    history.replaceState(null, "", "#" + tab);
    document.querySelectorAll("#side-nav button").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === tab));
    view.textContent = "";
    view.appendChild(h("p", { class: "empty", text: "Učitavanje…" }));
    try {
      await views[tab]();
      addViewInfo(tab);
      if (["messages", "files", "shares"].includes(tab)) markSeen(tab);
      if (tab === "briefs") setTimeout(() => refreshNotifs(false), 1500);
    } catch (e) {
      console.error(e);
      view.textContent = "";
      view.appendChild(h("p", { class: "empty", text: "Greška: " + errText(e) }));
    }
  }
  const refresh = () => go(current);

  let categories = [];
  async function loadCategories() {
    categories = await q(sb.from("categories").select("*").order("sort").order("name"));
    return categories;
  }

  /* =========================================================
     PROJEKTI
     ========================================================= */
  const MAX_MAIN = 6, MAX_EXTRA = 4;
  let projectFilter = "";
  // postoji li stupac "tag" (dodatna oznaka pored godine) – nakon SQL-a update-prosinac.sql
  let hasTagCol = null;
  let hasContentCol = null;           // raspored + dodatni tekstovi projekta
  async function checkTagCol() {
    if (hasTagCol === null) { const { error } = await sb.from("projects").select("tag").limit(1); hasTagCol = !error; }
    if (hasContentCol === null) { const { error } = await sb.from("projects").select("content").limit(1); hasContentCol = !error; }
    return hasTagCol;
  }

  views.projects = async function () {
    await loadCategories();
    await checkTagCol();
    const projects = await q(sb.from("projects").select("*").order("sort").order("created_at", { ascending: false }));
    const list = projectFilter ? projects.filter((p) => p.category_id === projectFilter) : projects;
    const catName = (id) => (categories.find((c) => c.id === id) || {}).name || "Bez kategorije";

    const filter = h("select", { onchange: (e) => { projectFilter = e.target.value; refresh(); } },
      h("option", { value: "", text: "Sve kategorije" }),
      categories.map((c) => h("option", { value: c.id, text: c.name }))
    );
    filter.value = projectFilter;

    view.textContent = "";
    view.append(
      h("div", { class: "view-head" },
        h("h1", { text: "Projekti (" + projects.length + ")" }),
        h("div", { class: "tools" }, filter,
          h("button", { class: "btn btn-primary", text: "+ Novi projekt", onclick: () => projectEditor(null) }))
      ),
      list.length
        ? h("div", { class: "plist" }, list.map((p) =>
            h("div", { class: "pitem" + (p.published ? "" : " is-frozen"), "data-id": p.id, tabindex: "0", onclick: () => projectEditor(p),
              onkeydown: (e) => { if (e.key === "Enter") projectEditor(p); } },
              h("div", { class: "thumb", style: p.cover_url && !isVideo(p.cover_url) ? `background-image:url("${p.cover_url}")` : "" },
                p.cover_url && isVideo(p.cover_url) ? mediaEl(p.cover_url) : null,
                grip(),
                !p.published ? h("span", { class: "frozen-tag", text: "Zamrznut" }) : null),
              h("div", { class: "meta" },
                h("b", { text: p.title }),
                h("span", { text: [catName(p.category_id), p.client, p.year].filter(Boolean).join(", ") }),
                h("button", { class: "btn btn-sm " + (p.published ? "btn-freeze" : "btn-unfreeze"), type: "button",
                  text: p.published ? "Zamrzni" : "Odmrzni",
                  title: p.published ? "Sakrij sa stranice (ostaje u adminu)" : "Vrati na stranicu",
                  onclick: async (e) => {
                    e.stopPropagation();
                    try {
                      await q(sb.from("projects").update({ published: !p.published }).eq("id", p.id));
                      toast(p.published ? "Projekt je zamrznut – ne vidi se na stranici." : "Projekt je opet vidljiv na stranici.");
                      refresh();
                    } catch (err) { toast("Greška: " + errText(err), true); }
                  } }))
            )))
        : h("p", { class: "empty", text: "Još nema projekata. Klikni „+ Novi projekt”." })
    );
    if (list.length > 1) {
      view.querySelector(".view-head").after(h("p", { class: "hint drag-hint", text: "Povuci karticu (na mobitelu ručku ⠿) da promijeniš redoslijed projekata na stranici." }));
      sortable(view.querySelector(".plist"), ".pitem", async (order) => {
        // zadrži postojeće "mjesto" ostalih projekata: novi redoslijed dobiva iste brojeve
        const ids = order.map((el) => el.dataset.id);
        const slots = list.map((p) => Number(p.sort) || 0).sort((a, b) => a - b);
        const uniq = new Set(slots).size === slots.length ? slots : list.map((_, i) => (i + 1) * 10);
        try {
          await Promise.all(ids.map((id, i) => {
            const pr = list.find((x) => x.id === id);
            if (pr && Number(pr.sort) === uniq[i]) return null;
            if (pr) pr.sort = uniq[i];
            return q(sb.from("projects").update({ sort: uniq[i] }).eq("id", id));
          }));
          toast("Redoslijed spremljen.");
        } catch (e) { toast("Greška: " + errText(e), true); refresh(); }
      }, { grid: true });
    }
  };

  /* =========================================================
     IZREŽI SLIKU – povuci sliku, zumiraj, odaberi okvir
     ========================================================= */
  const canCrop = (url) => !!url && !isVideo(url) && !/\.gif(\?|$)/i.test(url);
  const CROP_PRESETS = [["Okvir naslovnice", 16 / 10], ["1:1", 1], ["4:5", 4 / 5], ["16:9", 16 / 9], ["9:16", 9 / 16], ["Original", 0]];
  function cropImage(url, startAspect) {
    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      const bg = h("div", { class: "crop-bg" });
      const stage = h("div", { class: "crop-stage" });
      const frame = h("div", { class: "crop-frame" });
      const zoom = h("input", { type: "range", min: "1", max: "4", step: "0.01", value: "1", "aria-label": "Zumiranje" });
      const presetBtns = h("div", { class: "crop-presets" });
      let aspect = startAspect || 0, fw = 0, fh = 0, fx = 0, fy = 0, minS = 1, sc = 1, ox = 0, oy = 0;
      const done = (v) => { bg.remove(); document.removeEventListener("keydown", onKey); resolve(v); };
      const onKey = (e) => { if (e.key === "Escape") done(null); };
      document.addEventListener("keydown", onKey);
      function clampPos() {
        const w = img.naturalWidth * sc, hh = img.naturalHeight * sc;
        ox = Math.min(0, Math.max(fw - w, ox));
        oy = Math.min(0, Math.max(fh - hh, oy));
      }
      function draw() {
        clampPos();
        img.style.width = img.naturalWidth * sc + "px";
        img.style.transform = `translate(${fx + ox}px, ${fy + oy}px)`;
        frame.style.cssText = `left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px`;
      }
      function layout(keepCenter) {
        const W = stage.clientWidth, H = stage.clientHeight, iw = img.naturalWidth, ih = img.naturalHeight;
        const a = aspect || iw / ih;
        const cx = keepCenter && fw ? (fw / 2 - ox) / sc : iw / 2, cy = keepCenter && fh ? (fh / 2 - oy) / sc : ih / 2;
        fw = Math.min(W - 40, (H - 40) * a); fh = fw / a;
        fx = (W - fw) / 2; fy = (H - fh) / 2;
        minS = Math.max(fw / iw, fh / ih);
        sc = minS * Number(zoom.value);
        ox = fw / 2 - cx * sc; oy = fh / 2 - cy * sc;
        draw();
      }
      function setZoom(z, px, py) {
        z = Math.min(4, Math.max(1, z));
        const cx = (px - ox) / sc, cy = (py - oy) / sc;
        zoom.value = String(z);
        sc = minS * z;
        ox = px - cx * sc; oy = py - cy * sc;
        draw();
      }
      zoom.addEventListener("input", () => setZoom(Number(zoom.value), fw / 2, fh / 2));
      // povlačenje (miš i prst) + dva prsta za zumiranje
      const pts = new Map();
      let last = null, pinch = null;
      stage.addEventListener("pointerdown", (e) => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; });
      stage.addEventListener("pointermove", (e) => {
        if (!pts.has(e.pointerId)) return;
        pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) {
          const [a, b] = Array.from(pts.values());
          const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (pinch) setZoom(pinch.z * d / pinch.d, fw / 2, fh / 2); else pinch = { d, z: Number(zoom.value) };
          return;
        }
        ox += e.clientX - last[0]; oy += e.clientY - last[1]; last = [e.clientX, e.clientY]; draw();
      });
      const up = (e) => { pts.delete(e.pointerId); pinch = null; if (pts.size === 1) last = Array.from(pts.values())[0]; };
      stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
      stage.addEventListener("wheel", (e) => {
        e.preventDefault();
        const r = stage.getBoundingClientRect();
        setZoom(Number(zoom.value) * (e.deltaY < 0 ? 1.08 : 1 / 1.08), e.clientX - r.left - fx, e.clientY - r.top - fy);
      }, { passive: false });
      CROP_PRESETS.forEach(([label, a]) => {
        const b = h("button", { class: "btn btn-sm" + (a === aspect ? " is-on" : ""), type: "button", text: label, onclick: () => {
          aspect = a; $$(".btn", presetBtns).forEach((x) => x.classList.toggle("is-on", x === b)); zoom.value = "1"; layout(false);
        } });
        presetBtns.appendChild(b);
      });
      async function apply() {
        const sx = -ox / sc, sy = -oy / sc, sw = fw / sc, sh = fh / sc;
        const k = Math.min(1, 2000 / Math.max(sw, sh));
        const c = document.createElement("canvas");
        c.width = Math.round(sw * k); c.height = Math.round(sh * k);
        try {
          c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
          let blob = await new Promise((r) => c.toBlob(r, "image/webp", 0.88));
          if (!blob || blob.type !== "image/webp") blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
          const ext = blob.type === "image/webp" ? ".webp" : ".jpg";
          done(new File([blob], "izrezano-" + Date.now() + ext, { type: blob.type }));
        } catch (e) {
          toast("Ova slika se ne može izrezati (preglednik ne dopušta). Učitaj je ponovno pa probaj.", true);
          done(null);
        }
      }
      stage.append(img, frame);
      bg.append(h("div", { class: "crop-box", role: "dialog", "aria-label": "Izreži sliku" },
        h("div", { class: "crop-head" }, h("h2", { text: "Izreži sliku" }), presetBtns),
        stage,
        h("div", { class: "crop-foot" },
          h("label", { class: "crop-zoom" }, "Zum", zoom),
          h("span", { class: "hint", text: "Povuci sliku da namjestiš kadar." }),
          h("div", { class: "crop-actions" },
            h("button", { class: "btn", type: "button", text: "Odustani", onclick: () => done(null) }),
            h("button", { class: "btn btn-primary", type: "button", text: "Spremi izrezano", onclick: apply })))));
      document.body.appendChild(bg);
      img.onload = () => layout(false);
      img.onerror = () => { toast("Slika se ne može učitati za rezanje.", true); done(null); };
      img.src = url + (url.includes("?") ? "&" : "?") + "crop=" + Date.now();
      window.addEventListener("resize", () => { if (bg.isConnected && img.naturalWidth) layout(true); });
    });
  }
  async function cropAndUpload(url, aspect) {
    const file = await cropImage(url, aspect);
    if (!file) return null;
    const b = busy("Spremam izrezanu sliku…");
    try { return await upload(file, "projects"); }
    catch (e) { toast("Greška: " + errText(e), true); return null; }
    finally { b.done(); }
  }

  function projectEditor(p) {
    if (!categories.length) { toast("Prvo dodaj barem jednu kategoriju.", true); return; }
    const st = Object.assign({
      title: "", category_id: projectFilter || categories[0].id, subtitle: "", year: String(new Date().getFullYear()),
      client: "", location: "", website_enabled: false, website_url: "", description: "", goal: "",
      cover_url: "", gallery: [], gallery_extra: [], videos: [], sort: 0, published: true, tag: "", content: null
    }, p ? clone(p) : {});
    if (st.tag == null) st.tag = "";
    // raspored stranice projekta + dodatni tekstovi
    const DEFAULT_ORDER = ["facts", "hero", "texts", "gallery", "videos", "gallery_extra"];
    st.content = st.content && typeof st.content === "object" ? st.content : {};
    st.content.texts = Array.isArray(st.content.texts) ? st.content.texts : [];
    st.content.order = Array.isArray(st.content.order) ? st.content.order.slice() : [];
    DEFAULT_ORDER.concat(st.content.texts.map((t) => "text:" + t.id)).forEach((k) => { if (!st.content.order.includes(k)) st.content.order.push(k); });
    st.content.order = st.content.order.filter((k) => DEFAULT_ORDER.includes(k) || st.content.texts.some((t) => "text:" + t.id === k));
    st.gallery = st.gallery || []; st.gallery_extra = st.gallery_extra || []; st.videos = st.videos || [];
    let id = p ? p.id : null;          // postoji li već u bazi
    const uploaded = [];               // novo učitano dok projekt još nije spremljen
    const pendingDelete = [];          // uklonjene datoteke – brišu se nakon spremanja
    let dirty = false, saving = false, timer = null;

    const bg = h("div", { class: "drawer-bg", onclick: () => close() });
    const drawer = h("div", { class: "drawer", role: "dialog", "aria-label": "Projekt" });
    const stateEl = h("span", { class: "save-state", text: id ? "Sve je spremljeno" : "Novi projekt – još nije spremljen" });
    document.body.append(bg, drawer);
    document.body.style.overflow = "hidden";

    function setState(t, cls) { stateEl.textContent = t; stateEl.className = "save-state" + (cls ? " " + cls : ""); }

    // ---------- automatsko spremanje ----------
    function changed() {
      dirty = true;
      if (!id && !st.title.trim()) { setState("Upiši naslov – projekt se onda sprema sam"); return; }
      setState("Spremam…", "busy");
      clearTimeout(timer);
      timer = setTimeout(save, 900);
    }
    function payload() {
      return {
        title: st.title.trim(), category_id: st.category_id || null, subtitle: st.subtitle.trim(), year: String(st.year || "").trim(),
        client: st.client.trim(), location: st.location.trim(),
        website_enabled: !!st.website_enabled, website_url: st.website_url.trim(),
        description: st.description, goal: st.goal,
        cover_url: st.cover_url, gallery: st.gallery, gallery_extra: st.gallery_extra,
        videos: st.videos.map((v) => ({ url: v.url, provider: v.provider, id: v.id || "", kind: v.kind })),
        sort: Number(st.sort) || 0, published: !!st.published,
        ...(hasTagCol ? { tag: String(st.tag || "").trim() } : {}),
        ...(hasContentCol ? { content: { order: st.content.order, texts: st.content.texts.map((t) => ({ id: t.id, title: t.title || "", body: t.body || "" })) } } : {})
      };
    }
    async function save() {
      clearTimeout(timer);
      if (!st.title.trim()) { setState("Upiši naziv projekta", "err"); if (!id) toast("Upiši naziv projekta.", true); return false; }
      if (saving) { timer = setTimeout(save, 400); return; }
      saving = true;
      setState("Spremam…", "busy");
      try {
        if (id) await q(sb.from("projects").update(payload()).eq("id", id));
        else {
          const row = await q(sb.from("projects").insert(payload()).select().single());
          id = row.id; uploaded.length = 0; delBtn.hidden = false;
          $(".drawer-head h1", drawer).textContent = "Uredi projekt";
        }
        const keep = new Set([st.cover_url].concat(st.gallery, st.gallery_extra));
        const del = pendingDelete.filter((u) => !keep.has(u));
        pendingDelete.length = 0;
        await removeFiles(del);
        dirty = false;
        setState("Spremljeno " + new Date().toLocaleTimeString("hr-HR", { hour: "2-digit", minute: "2-digit" }), "ok");
        scheduleTranslate();
        return true;
      } catch (e) {
        setState("Greška pri spremanju: " + errText(e), "err");
        return false;
      } finally { saving = false; }
    }
    async function close() {
      if (id && dirty) {
        const ok = await save();
        if (ok === false && !confirm("Promjene se nisu spremile. Zatvoriti svejedno?")) return;
      }
      if (!id && (dirty || uploaded.length)) {
        if (!confirm("Projekt nije spremljen. Zatvoriti bez spremanja?")) return;
        await removeFiles(uploaded);
      }
      clearTimeout(timer);
      bg.remove(); drawer.remove();
      document.body.style.overflow = "";
      refresh();
    }

    // ---------- polja ----------
    const field = (label, input, hint) => h("label", null, label, input, hint ? h("span", { class: "hint", text: hint }) : null);
    const bind = (key, el) => { el.addEventListener("input", () => { st[key] = el.value; changed(); }); return el; };
    const text = (key, ph, max) => bind(key, h("input", { type: "text", value: st[key] || "", placeholder: ph || "", maxlength: max || 200 }));
    const area = (key, rows, ph) => bind(key, h("textarea", { rows: rows || 4, value: st[key] || "", placeholder: ph || "" }));
    const toggle = (key, label, onChange) => {
      const c = h("input", { type: "checkbox", checked: !!st[key] });
      c.addEventListener("change", () => { st[key] = c.checked; changed(); if (onChange) onChange(); });
      return h("label", { class: "switch" }, c, h("span", { class: "track" }), label);
    };

    const catSel = h("select", null, categories.map((c) => h("option", { value: c.id, text: c.name })));
    catSel.value = st.category_id || "";
    catSel.addEventListener("change", () => { st.category_id = catSel.value; changed(); });

    // web link (prekidač)
    const urlWrap = h("div", { hidden: !st.website_enabled }, field("Adresa weba", bind("website_url", h("input", { type: "url", value: st.website_url, placeholder: "https://..." }))));
    const webToggle = toggle("website_enabled", "Projekt ima web stranicu (link)", () => { urlWrap.hidden = !st.website_enabled; });

    // ---------- naslovna slika ----------
    const coverBox = h("div");
    function renderCover() {
      coverBox.textContent = "";
      coverBox.append(
        h("div", { class: "media-preview" }, mediaEl(st.cover_url) || "Nema naslovne slike – prikazuje se na kartici u mreži i na vrhu projekta"),
        h("div", { class: "media-actions" },
          filePicker({ label: st.cover_url ? "Zamijeni naslovnu" : "Odaberi naslovnu", accept: "image/*,video/*" }, async ([f]) => {
            const b = busy("Učitavam naslovnu…");
            try {
              const url = await upload(f, "projects");
              if (!id) uploaded.push(url);
              if (st.cover_url) pendingDelete.push(st.cover_url);
              st.cover_url = url; renderCover(); changed();
            } catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
          }),
          canCrop(st.cover_url) ? h("button", { class: "btn btn-sm", type: "button", text: "Izreži / uokviri",
            onclick: async () => {
              const nu = await cropAndUpload(st.cover_url, 16 / 10);
              if (!nu) return;
              if (!id) uploaded.push(nu);
              pendingDelete.push(st.cover_url); st.cover_url = nu; renderCover(); changed();
            } }) : null,
          st.cover_url ? h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Ukloni",
            onclick: () => { pendingDelete.push(st.cover_url); st.cover_url = ""; renderCover(); changed(); } }) : null
        )
      );
    }

    // ---------- galerije (glavna 6 + dodatna 4) ----------
    function galleryBlock(key, max, title) {
      const box = h("div");
      function render() {
        const g = st[key];
        box.textContent = "";
        const odd = g.length % 2 === 1;
        const items = g.map((url, i) => {
          const dim = h("span", { class: "dim" });
          natural(url).then((d) => { if (d) dim.textContent = d.w + "×" + d.h; });
          return h("div", { class: "gitem" },
            mediaEl(url),
            h("span", { class: "num", text: String(i + 1) }), dim,
            h("div", { class: "gbtns" },
              h("button", { type: "button", title: "Lijevo", text: "←", onclick: () => { if (i > 0) { [g[i - 1], g[i]] = [g[i], g[i - 1]]; render(); changed(); } } }),
              h("button", { type: "button", title: "Desno", text: "→", onclick: () => { if (i < g.length - 1) { [g[i + 1], g[i]] = [g[i], g[i + 1]]; render(); changed(); } } }),
              canCrop(url) ? h("button", { type: "button", title: "Izreži", text: "✂", onclick: async () => {
                const nu = await cropAndUpload(url, 0);
                if (!nu) return;
                if (!id) uploaded.push(nu);
                pendingDelete.push(url); g[i] = nu; render(); changed();
              } }) : null,
              h("button", { type: "button", class: "del", title: "Ukloni", text: "×", onclick: () => { pendingDelete.push(url); g.splice(i, 1); render(); changed(); } })
            ));
        });
        for (let k = g.length; k < max; k++) items.push(h("div", { class: "slot-empty", text: "Mjesto " + (k + 1) }));
        box.append(
          h("div", { class: "section-title" },
            h("h3", { text: title }),
            h("span", { class: "count" + (odd ? " warn" : ""), text: `${g.length}/${max}` + (odd ? " – dodaj još jednu (mora biti paran broj)" : "") })),
          h("div", { class: "gallery" }, items),
          h("div", { class: "media-actions" },
            filePicker({ label: "+ Dodaj fotografije / GIF", accept: "image/*", multiple: true, disabled: g.length >= max }, async (files) => {
              const free = max - g.length;
              if (files.length > free) toast(`Stane još ${free} – dodajem prvih ${free}.`, true);
              const b = busy("Učitavam…");
              try {
                const list = files.slice(0, free);
                for (let n = 0; n < list.length; n++) {
                  b.set(`Učitavam ${n + 1}/${list.length}…`);
                  const url = await upload(list[n], "projects");
                  if (!id) uploaded.push(url);
                  g.push(url);
                }
                render(); changed();
              } catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
            }),
            h("span", { class: "hint", text: "Slike se na stranici prikazuju u svom stvarnom formatu (npr. 1080×1350, 1920×1080, 1080×1920, 1080×1080), po dvije u redu. GIF-ovi rade." })
          )
        );
      }
      render();
      return box;
    }

    // ---------- videi (zalijepi link) ----------
    const vBox = h("div");
    const vMsg = h("p", { class: "paste-msg" });
    const vInput = h("input", { type: "url", placeholder: "Zalijepi YouTube, YouTube Shorts ili Vimeo link…" });
    function addVideo(raw) {
      const links = String(raw || "").split(/\s+/).filter(Boolean);
      let added = 0;
      links.forEach((l) => {
        const v = parseVideo(l);
        if (!v) return;
        if (st.videos.some((x) => (x.id && x.id === v.id) || x.url === v.url)) return;
        st.videos.push(v); added++;
      });
      if (added) {
        vInput.value = "";
        vMsg.textContent = added === 1 ? "Video dodan ✓" : `Dodano videa: ${added} ✓`;
        vMsg.className = "paste-msg ok";
        renderVideos(); changed();
      } else if (links.length) {
        vMsg.textContent = "To nije YouTube, Shorts ili Vimeo link (ili je već dodan).";
        vMsg.className = "paste-msg err";
      }
    }
    vInput.addEventListener("paste", () => setTimeout(() => addVideo(vInput.value), 0));
    vInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addVideo(vInput.value); } });
    function renderVideos() {
      vBox.textContent = "";
      const vs = st.videos;
      vBox.append(
        h("div", { class: "section-title" }, h("h3", { text: "Videi (YouTube / Shorts / Vimeo)" }), h("span", { class: "count", text: String(vs.length) })),
        h("div", { class: "paste-row" },
          h("label", null, "Link videa", vInput),
          h("button", { class: "btn btn-sm", type: "button", text: "Dodaj", onclick: () => addVideo(vInput.value) })),
        vMsg,
        vs.length ? h("div", { class: "vlist" }, vs.map((v, i) =>
          h("div", { class: "vitem" + (v.kind === "short" ? " is-short" : "") },
            h("div", { class: "frame" }, v.provider === "file"
              ? h("video", { src: v.url, controls: true, playsinline: true, preload: "metadata" })
              : h("iframe", { src: embedSrc(v), title: "Video", loading: "lazy", allow: "encrypted-media; picture-in-picture; fullscreen", allowfullscreen: true })),
            h("div", { class: "vinfo" },
              h("b", { text: v.provider === "youtube" ? (v.kind === "short" ? "YouTube Shorts" : "YouTube") : v.provider === "vimeo" ? "Vimeo" : "Video" }),
              h("span", { text: v.kind === "short" ? "9:16" : "16:9" })),
            h("div", { class: "gbtns" },
              h("button", { type: "button", title: "Lijevo", text: "←", onclick: () => { if (i > 0) { [vs[i - 1], vs[i]] = [vs[i], vs[i - 1]]; renderVideos(); changed(); } } }),
              h("button", { type: "button", title: "Desno", text: "→", onclick: () => { if (i < vs.length - 1) { [vs[i + 1], vs[i]] = [vs[i], vs[i + 1]]; renderVideos(); changed(); } } }),
              h("button", { type: "button", class: "del", title: "Ukloni", text: "×", onclick: () => { vs.splice(i, 1); renderVideos(); changed(); } })
            )
          ))) : h("p", { class: "hint", text: "Samo zalijepi link – video se odmah doda i spremi. Shorts se prikazuju uspravno (9:16), ostali 16:9." })
      );
    }

    // ---------- raspored stranice projekta + dodatni tekstovi ----------
    const LAYOUT_LABELS = {
      facts: "Podaci – klijent, lokacija, godina, web", hero: "Naslovna slika", texts: "Opis i cilj",
      gallery: "Fotografije", videos: "Videi", gallery_extra: "Dodatne fotografije"
    };
    const layoutBox = h("div", { class: "layout-list" });
    let dragFrom = null;
    function moveBlock(from, to) {
      const o = st.content.order;
      if (to < 0 || to >= o.length || from === to) return;
      const [k] = o.splice(from, 1);
      o.splice(to, 0, k);
      renderLayout(); changed();
    }
    function renderLayout() {
      layoutBox.textContent = "";
      st.content.order.forEach((k, i) => {
        const isText = k.startsWith("text:");
        const t = isText ? st.content.texts.find((x) => "text:" + x.id === k) : null;
        const body = isText
          ? h("div", { class: "stack", style: "gap:10px;flex:1;min-width:0" },
              h("span", { class: "layout-kind", text: "Tekst" }),
              (() => { const i1 = h("input", { type: "text", value: t.title || "", placeholder: "Naslov (neobavezno), npr. Rezultat" }); i1.addEventListener("input", () => { t.title = i1.value; changed(); }); return i1; })(),
              (() => { const i2 = h("textarea", { rows: 3, value: t.body || "", placeholder: "Tekst…" }); i2.addEventListener("input", () => { t.body = i2.value; changed(); }); return i2; })())
          : h("span", { class: "layout-name", text: LAYOUT_LABELS[k] || k });
        const grip = h("span", { class: "layout-grip", title: "Povuci", "aria-hidden": "true", text: "⠿" });
        const row = h("div", { class: "layout-row" + (isText ? " is-text" : "") },
          grip,
          body,
          h("div", { class: "layout-btns" },
            h("button", { class: "btn btn-sm", type: "button", title: "Gore", text: "↑", disabled: i === 0, onclick: () => moveBlock(i, i - 1) }),
            h("button", { class: "btn btn-sm", type: "button", title: "Dolje", text: "↓", disabled: i === st.content.order.length - 1, onclick: () => moveBlock(i, i + 1) }),
            isText ? h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Ukloni", onclick: () => {
              if (!confirm("Ukloniti ovaj tekst?")) return;
              st.content.texts = st.content.texts.filter((x) => x !== t);
              st.content.order.splice(i, 1);
              renderLayout(); changed();
            } }) : null));
        // povlači se za ručku ⠿ (tako se u poljima normalno označava tekst)
        grip.addEventListener("pointerdown", () => { row.draggable = true; });
        row.addEventListener("dragstart", (e) => {
          dragFrom = i; row.classList.add("is-drag"); e.dataTransfer.effectAllowed = "move";
          try { e.dataTransfer.setData("text/plain", String(i)); } catch (err) {}
        });
        row.addEventListener("dragend", () => { row.draggable = false; row.classList.remove("is-drag"); dragFrom = null; $$(".layout-row", layoutBox).forEach((r) => r.classList.remove("is-over")); });
        row.addEventListener("dragover", (e) => { if (dragFrom === null) return; e.preventDefault(); row.classList.add("is-over"); });
        row.addEventListener("dragleave", () => row.classList.remove("is-over"));
        row.addEventListener("drop", (e) => { e.preventDefault(); if (dragFrom !== null) moveBlock(dragFrom, i); });
        layoutBox.appendChild(row);
      });
    }
    const layoutSection = hasContentCol
      ? h("div", { class: "box", style: "margin:0" },
          h("div", { class: "section-title" }, h("h2", { text: "Raspored stranice projekta" }),
            h("button", { class: "btn btn-sm btn-primary", type: "button", text: "+ Dodaj tekst", onclick: () => {
              const t = { id: Date.now().toString(36), title: "", body: "" };
              st.content.texts.push(t);
              const at = st.content.order.indexOf("texts");
              st.content.order.splice(at >= 0 ? at + 1 : st.content.order.length, 0, "text:" + t.id);
              renderLayout(); changed();
              const inp = layoutBox.querySelector('.layout-row.is-text:nth-child(' + (st.content.order.indexOf("text:" + t.id) + 1) + ') input');
              if (inp) inp.focus();
            } })),
          h("p", { class: "hint", style: "margin:-6px 0 14px", text: "Ovim redom se dijelovi prikazuju kad se projekt otvori (naslov je uvijek na vrhu). Povuci red mišem ili koristi strelice." }),
          layoutBox)
      : h("div", { class: "box", style: "margin:0" }, h("h2", { text: "Raspored stranice projekta" }),
          h("p", { class: "hint", text: "Za raspored i dodatne tekstove jednom pokreni supabase/update-projekti.sql u Supabase SQL Editoru." }));

    const catSlug = () => (categories.find((c) => c.id === st.category_id) || {}).slug || "";
    const viewLink = h("a", { class: "btn btn-sm", target: "_blank", rel: "noopener", text: "Pogledaj na stranici ↗" });
    viewLink.addEventListener("click", () => { viewLink.href = "../projects.html#" + catSlug(); });
    const delBtn = h("button", { class: "btn btn-danger", type: "button", text: "Obriši projekt", hidden: !id, onclick: del });
    // zamrzni = projekt se ne vidi na stranici, ali ostaje u adminu
    const freezeLabel = h("span");
    const freezeInput = h("input", { type: "checkbox", checked: !!st.published });
    const setFreezeLabel = () => { freezeLabel.textContent = st.published ? "Vidljiv na stranici" : "Zamrznut (skriven)"; };
    freezeInput.addEventListener("change", () => { st.published = freezeInput.checked; setFreezeLabel(); changed(); });
    setFreezeLabel();
    const freezeToggle = h("label", { class: "switch", title: "Isključi da zamrzneš projekt" }, freezeInput, h("span", { class: "track" }), freezeLabel);

    drawer.append(
      h("div", { class: "drawer-head" },
        h("h1", { text: p ? "Uredi projekt" : "Novi projekt" }),
        h("div", { class: "drawer-head-tools" },
          freezeToggle,
          h("button", { class: "btn btn-sm", type: "button", text: "Zatvori", onclick: close }))),
      h("div", { class: "drawer-body" },
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Osnovno" }),
          field("Naslov projekta *", text("title", "npr. Mumm Lounge", 160)),
          h("div", { class: "row" },
            field("Kategorija", catSel),
            field("Vrsta (prikazuje se ispod naslova)", text("subtitle", "npr. Ads, Fashion, Interview", 60)),
            field("Godina", text("year", "2026", 10)),
            hasTagCol
              ? field("Dodatna oznaka (pored godine)", text("tag", "npr. U tijeku, Nagrada, Web shop…", 60))
              : h("p", { class: "hint", style: "margin:0", text: "Za dodatnu oznaku pored godine pokreni supabase/update-prosinac.sql." })),
          h("div", { class: "row" },
            field("Klijent (firma)", text("client", "npr. G.H. Mumm", 120)),
            field("Lokacija projekta", text("location", "npr. Osijek, Hrvatska", 120))),
          webToggle, urlWrap
        ),
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Opis" }),
          field("Kratki opis projekta", area("description", 4, "Što je napravljeno, za koga…")),
          field("Cilj i zadatak", area("goal", 4, "Koji je bio cilj i zadatak projekta…"))
        ),
        h("div", { class: "box", style: "margin:0" }, h("h2", { text: "Naslovna slika" }), coverBox),
        h("div", { class: "box", style: "margin:0" }, galleryBlock("gallery", MAX_MAIN, "Fotografije (do 6)")),
        h("div", { class: "box", style: "margin:0" }, vBox),
        h("div", { class: "box", style: "margin:0" }, galleryBlock("gallery_extra", MAX_EXTRA, "Dodatne fotografije (do 4)")),
        layoutSection,
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Redoslijed u mreži projekata" }),
          field("Broj (manji = prije)", bind("sort", h("input", { type: "number", value: st.sort, style: "max-width:160px" })))
        )
      ),
      h("div", { class: "drawer-foot" },
        stateEl,
        h("div", { class: "tools", style: "display:flex;gap:10px;flex-wrap:wrap" },
          delBtn, viewLink,
          h("button", { class: "btn btn-primary", type: "button", text: "Gotovo", onclick: close }))
      )
    );
    renderCover();
    renderVideos();
    if (hasContentCol) renderLayout();

    async function del() {
      if (!id || !confirm(`Obrisati projekt „${st.title}”? Ovo se ne može poništiti.`)) return;
      const b = busy("Brišem…");
      try {
        clearTimeout(timer);
        await q(sb.from("projects").delete().eq("id", id));
        await removeFiles([st.cover_url].concat(st.gallery, st.gallery_extra, pendingDelete));
        bg.remove(); drawer.remove();
        document.body.style.overflow = "";
        toast("Projekt obrisan.");
        refresh();
      } catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
    }
  }

  /* =========================================================
     KATEGORIJE
     ========================================================= */
  views.categories = async function () {
    await loadCategories();
    const rows = categories.map((c) => {
      const name = h("input", { type: "text", value: c.name });
      const slug = h("input", { type: "text", value: c.slug });
      const sort = h("input", { type: "number", value: c.sort, style: "max-width:80px" });
      return ownSave(h("tr", { "data-id": c.id, "data-sortin": "" },
        h("td", { class: "td-grip" }, grip()), h("td", null, name), h("td", null, slug), h("td", null, sort),
        h("td", null,
          h("button", { class: "btn btn-sm btn-danger", text: "Obriši", onclick: async () => {
            if (!confirm(`Obrisati kategoriju „${c.name}”? Njeni projekti ostaju u adminu, ali bez kategorije se ne prikazuju na stranici.`)) return;
            try { await q(sb.from("categories").delete().eq("id", c.id)); toast("Kategorija obrisana."); refresh(); }
            catch (e) { toast("Greška: " + errText(e), true); }
          } })
        )
      ), async () => {
        if (!name.value.trim()) throw new Error("naziv ne smije biti prazan");
        await q(sb.from("categories").update({ name: name.value.trim(), slug: slugify(slug.value || name.value), sort: Number(sort.value) || 0 }).eq("id", c.id));
      }, 1200);
    });
    const nName = h("input", { type: "text", placeholder: "npr. Social media" });
    const nSort = h("input", { type: "number", value: categories.length + 1, style: "max-width:80px" });

    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Kategorije" }), h("div", { class: "tools" }, autoState)),
      h("div", { class: "box" },
        h("p", { class: "hint", style: "margin:0 0 18px", text: "Kategorije su sekcije na stranici Projects i stavke u izborniku. Slug je dio adrese (npr. projects.html#cinema)." }),
        h("div", { class: "table-wrap" }, h("table", { class: "table" },
          h("thead", null, h("tr", null, h("th"), h("th", { text: "Naziv" }), h("th", { text: "Slug" }), h("th", { text: "Redoslijed" }), h("th"))),
          h("tbody", { class: "cat-body" }, rows)
        ))
      ),
      h("div", { class: "box" },
        h("h2", { text: "Nova kategorija" }),
        h("div", { class: "row" }, h("label", null, "Naziv", nName), h("label", null, "Redoslijed", nSort)),
        h("button", { class: "btn btn-primary", text: "+ Dodaj kategoriju", onclick: async () => {
          if (!nName.value.trim()) { toast("Upiši naziv.", true); return; }
          try {
            await q(sb.from("categories").insert({ name: nName.value.trim(), slug: slugify(nName.value), sort: Number(nSort.value) || 0 }));
            toast("Kategorija dodana."); refresh();
          } catch (e) { toast("Greška: " + errText(e), true); }
        } })
      )
    );
    sortable(view.querySelector(".cat-body"), "tr", async (order) => {
      try {
        await Promise.all(order.map((tr, k) => {
          const inp = tr.querySelector('input[type="number"]'); if (inp) inp.value = k + 1;
          return q(sb.from("categories").update({ sort: k + 1 }).eq("id", tr.dataset.id));
        }));
        toast("Redoslijed kategorija spremljen.");
      } catch (e) { toast("Greška: " + errText(e), true); refresh(); }
    }, { ghost: (tr) => h("div", { class: "sort-ghost-row", text: (tr.querySelector("input") || {}).value || "" }) });
  };

  /* =========================================================
     NASLOVNICA – videi + slike luka
     ========================================================= */

  views.home = async function () {
    await loadCategories();
    const vids = await q(sb.from("home_videos").select("*").order("slot"));
    const wheel = await q(sb.from("wheel_images").select("*").order("sort").order("created_at"));

    view.textContent = "";
    view.append(h("div", { class: "view-head" }, h("h1", { text: "Naslovnica" })));

    /* ---- tekst na naslovnici ---- */
    const home = await loadPage("home");
    const stmt = { v: (home.statement || []).join("\n") };
    const ctaLink = h("select", null,
      [["about.html", "About"], ["services.html", "Services"], ["projects.html", "Projects"], ["contact.html", "Contact"]]
        .map(([v, t]) => h("option", { value: v, text: t })));
    ctaLink.value = home.cta_link || "about.html";
    view.append(h("div", { class: "box stack" },
      h("h2", { text: "Tekst ispod luka slika" }),
      h("label", null, "Redovi teksta (svaki u novom retku)", txtArea(stmt, "v", 6)),
      h("div", { class: "row" },
        h("label", null, "Natpis linka (prazno = bez linka)", txtInput(home, "cta_label")),
        h("label", null, "Link vodi na", ctaLink))
    ));
    setAutosave(async () => {
      const data = { statement: stmt.v.split("\n").map((l) => l.trim()).filter(Boolean), cta_label: (home.cta_label || "").trim(), cta_link: ctaLink.value };
      await savePage("home", data);
    });

    /* ---- videi: uključi/isključi, dodaj nove, redoslijed, računalo + mobitel ---- */
    // stupci video_url_mobile i enabled postoje nakon SQL-a (supabase/update-prosinac.sql)
    const hasMobileCol = !vids.length || vids.some((x) => "video_url_mobile" in x);
    const hasEnabledCol = !vids.length || vids.some((x) => "enabled" in x);
    const rows = vids.slice().sort((a, b) => a.slot - b.slot);
    if (!rows.find((r) => r.slot === 0)) rows.unshift({ slot: 0, title: "", category_slug: "", video_url: "", video_url_mobile: "", enabled: true });
    const vbox = h("div", { class: "videos videos-list" });
    const rowData = (v, patch) => {
      const row = { slot: v.slot, video_url: v.video_url || "", title: (v.title || "").trim(), category_slug: v.category_slug || "" };
      if (hasMobileCol) row.video_url_mobile = v.video_url_mobile || "";
      if (hasEnabledCol) row.enabled = v.enabled !== false;
      return Object.assign(row, patch || {});
    };
    // zamjena mjesta dva videa (mijenja se sadržaj, broj mjesta ostaje)
    async function swap(a, b) {
      const A = rowData(a), B = rowData(b);
      await q(sb.from("home_videos").upsert([Object.assign({}, B, { slot: a.slot }), Object.assign({}, A, { slot: b.slot })]));
    }
    const others = rows.filter((r) => r.slot > 0);
    rows.forEach((v) => {
      const isIntro = v.slot === 0;
      const on = v.enabled !== false;
      const title = h("input", { type: "text", value: v.title || "", placeholder: "npr. PRODUCTION" });
      const cat = h("select", null, h("option", { value: "", text: "— svi projekti —" }), categories.map((c) => h("option", { value: c.slug, text: c.name })));
      cat.value = v.category_slug || "";
      const saveRow = async (patch) => {
        await q(sb.from("home_videos").upsert(rowData(Object.assign(v, { title: title.value.trim(), category_slug: cat.value }), patch)));
        unsaved = false;
      };

      const mediaSlot = (field, label, emptyText) => {
        const url = v[field];
        return h("div", { class: "stack", style: "gap:8px" },
          h("span", { class: "hint", style: "margin:0;font-weight:600;color:var(--text)", text: label }),
          h("div", { class: "media-preview" }, mediaEl(url) || emptyText),
          h("div", { class: "media-actions" },
            filePicker({ label: url ? "Zamijeni" : "Učitaj video", accept: "video/*" }, async ([f]) => {
              const bz = busy("Učitavam video… (veliki videi traju duže)");
              try {
                const nu = await upload(f, "videos");
                await saveRow({ [field]: nu });
                if (url) await removeFiles([url]);
                toast("Video spremljen."); refresh();
              } catch (e) { toast("Greška: " + errText(e), true); } finally { bz.done(); }
            }),
            url ? h("button", { class: "btn btn-sm btn-danger", text: "Ukloni", onclick: async () => {
              if (!confirm("Ukloniti ovaj video?")) return;
              try { await saveRow({ [field]: "" }); await removeFiles([url]); toast("Video uklonjen."); refresh(); }
              catch (e) { toast("Greška: " + errText(e), true); }
            } }) : null
          )
        );
      };

      // prekidač uključeno / isključeno
      const sw = h("input", { type: "checkbox" });
      sw.checked = on;
      sw.disabled = !hasEnabledCol;
      sw.addEventListener("change", async () => {
        try {
          await saveRow({ enabled: sw.checked });
          toast(sw.checked ? "Uključeno – prikazuje se na stranici." : "Isključeno – ne prikazuje se na stranici ni u izborniku.");
          refresh();
        } catch (e) { sw.checked = !sw.checked; toast("Greška: " + errText(e), true); }
      });
      const idx = others.indexOf(v);
      const headTitle = h("h2", { text: isIntro ? "Uvodni video" : (v.title || "Novi video") });
      const tools = h("div", { class: "video-tools" },
        h("label", { class: "switch" }, sw, h("span", { class: "track" }), on ? "Uključeno" : "Isključeno"));
      if (!isIntro) {
        tools.append(
          h("button", { class: "btn btn-sm", type: "button", text: "↑", title: "Ranije", disabled: idx <= 0, onclick: async () => {
            try { await swap(v, others[idx - 1]); refresh(); } catch (e) { toast("Greška: " + errText(e), true); } } }),
          h("button", { class: "btn btn-sm", type: "button", text: "↓", title: "Kasnije", disabled: idx >= others.length - 1, onclick: async () => {
            try { await swap(v, others[idx + 1]); refresh(); } catch (e) { toast("Greška: " + errText(e), true); } } }),
          h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Obriši", onclick: async () => {
            if (!confirm("Obrisati „" + (v.title || "video") + "” s naslovnice i iz izbornika?")) return;
            try {
              await q(sb.from("home_videos").delete().eq("slot", v.slot));
              const files = [v.video_url, v.video_url_mobile].filter(Boolean);
              if (files.length) await removeFiles(files);
              toast("Obrisano."); refresh();
            } catch (e) { toast("Greška: " + errText(e), true); }
          } })
        );
      }
      vbox.appendChild(h("div", { class: "box" + (on ? "" : " is-off"), style: "margin:0" },
        h("div", { class: "video-head" }, headTitle, tools),
        !hasEnabledCol ? h("p", { class: "hint", style: "margin:0 0 12px", text: "Za uključivanje/isključivanje pokreni supabase/update-prosinac.sql u Supabase SQL Editoru." }) : null,
        h("div", { class: "video-pair" },
          mediaSlot("video_url", "Računalo (vodoravni, npr. 1920×1080)", v.slot <= 3 ? "Koristi se video iz index.html" : "Nema videa"),
          hasMobileCol
            ? mediaSlot("video_url_mobile", "Mobitel (uspravni, npr. 1080×1920)", "Nema – na mobitelu se prikazuje video za računalo")
            : h("p", { class: "hint", style: "margin:0", text: "Za poseban video za mobitel pokreni supabase/update-prosinac.sql." })
        ),
        !isIntro ? ownSave(h("div", { class: "row", style: "margin-top:18px" },
          h("label", null, "Naslov na videu (isti je i u izborniku)", title),
          h("label", null, "Gumb „Discover all the projects” vodi na", cat)
        ), async () => { await saveRow({}); headTitle.textContent = title.value.trim() || "Novi video"; }) : null
      ));
    });
    const addBtn = h("button", { class: "btn btn-primary", type: "button", text: "+ Dodaj video", onclick: async () => {
      const slot = Math.max(0, ...rows.map((r) => r.slot)) + 1;
      try {
        await q(sb.from("home_videos").upsert(rowData({ slot, title: "NOVI VIDEO", category_slug: "", video_url: "", video_url_mobile: "", enabled: true })));
        toast("Dodan novi video – upiši naslov i učitaj video."); refresh();
      } catch (e) { toast("Greška: " + errText(e), true); }
    } });
    view.append(h("div", { class: "box" }, h("h2", { text: "Videi na naslovnici" }),
      h("p", { class: "hint", style: "margin:-6px 0 18px", text: "Svaki video možeš uključiti ili isključiti. Uključeni videi s naslovom automatski se pojave i u izborniku, istim redom. Svi videi (i novi) imaju isti prijelaz. Preporuka: MP4 (H.264), do ~50 MB; za mobitel možeš staviti uspravnu verziju." }),
      vbox,
      h("div", { style: "margin-top:18px" }, addBtn)));

    /* ---- slike luka ---- */
    const items = wheel.slice();
    const grid = h("div", { class: "gallery" });
    async function persistOrder() {
      const changed = items.map((it, i) => ({ it, i })).filter(({ it, i }) => it.sort !== i);
      for (const { it, i } of changed) {
        await q(sb.from("wheel_images").update({ sort: i }).eq("id", it.id));
        it.sort = i;
      }
    }
    function renderGrid() {
      grid.textContent = "";
      if (!items.length) { grid.appendChild(h("p", { class: "hint", text: "Nema slika u adminu – stranica koristi slike iz index.html." })); return; }
      items.forEach((it, i) => {
        grid.appendChild(h("div", { class: "gitem", style: isVideo(it.url) ? "" : `background-image:url("${it.url}")` },
          isVideo(it.url) ? mediaEl(it.url) : null,
          h("span", { class: "num", text: String(i + 1) }),
          h("div", { class: "gbtns" },
            h("button", { type: "button", title: "Lijevo", text: "←", onclick: async () => {
              if (i === 0) return; [items[i - 1], items[i]] = [items[i], items[i - 1]]; renderGrid();
              try { await persistOrder(); } catch (e) { toast("Greška: " + errText(e), true); }
            } }),
            h("button", { type: "button", title: "Desno", text: "→", onclick: async () => {
              if (i === items.length - 1) return; [items[i + 1], items[i]] = [items[i], items[i + 1]]; renderGrid();
              try { await persistOrder(); } catch (e) { toast("Greška: " + errText(e), true); }
            } }),
            (() => {
              const inp = h("input", { type: "file", accept: "image/*", style: "display:none" });
              inp.addEventListener("change", async () => {
                const f = inp.files[0]; if (!f) return;
                const b = busy("Mijenjam sliku…");
                try {
                  const url = await upload(f, "wheel");
                  await q(sb.from("wheel_images").update({ url }).eq("id", it.id));
                  await removeFiles([it.url]);
                  it.url = url; renderGrid(); toast("Slika zamijenjena.");
                } catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
              });
              return h("button", { type: "button", title: "Zamijeni", text: "⟳", onclick: () => inp.click() }, inp);
            })(),
            h("button", { type: "button", class: "del", title: "Obriši", text: "×", onclick: async () => {
              if (!confirm("Obrisati ovu sliku?")) return;
              try {
                await q(sb.from("wheel_images").delete().eq("id", it.id));
                await removeFiles([it.url]);
                items.splice(i, 1); renderGrid(); toast("Slika obrisana.");
              } catch (e) { toast("Greška: " + errText(e), true); }
            } })
          )
        ));
      });
    }
    renderGrid();

    view.append(h("div", { class: "box" },
      h("div", { class: "view-head", style: "margin-bottom:12px" },
        h("h2", { text: "Slike u luku (" + items.length + ")" }),
        h("div", { class: "tools" },
          filePicker({ label: "+ Dodaj slike", accept: "image/*", multiple: true, primary: true }, async (files) => {
            const b = busy("Učitavam…");
            try {
              let start = items.length;
              for (let i = 0; i < files.length; i++) {
                b.set(`Učitavam ${i + 1}/${files.length}…`);
                const url = await upload(files[i], "wheel");
                const row = await q(sb.from("wheel_images").insert({ url, sort: start + i }).select().single());
                items.push(row);
              }
              toast("Slike dodane."); refresh();
            } catch (e) { toast("Greška: " + errText(e), true); refresh(); } finally { b.done(); }
          }),
          items.length ? h("button", { class: "btn btn-sm btn-danger", text: "Obriši sve", onclick: async () => {
            if (!confirm("Obrisati SVE slike iz luka? Stranica će opet koristiti slike iz index.html.")) return;
            const b = busy("Brišem…");
            try {
              await q(sb.from("wheel_images").delete().in("id", items.map((x) => x.id)));
              await removeFiles(items.map((x) => x.url));
              toast("Sve slike obrisane."); refresh();
            } catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
          } }) : null
        )
      ),
      h("p", { class: "hint", style: "margin:0 0 16px", text: "Čim ovdje postoji barem jedna slika, luk na naslovnici prikazuje samo slike iz admina (redom kako su ovdje). Slike zadržavaju svoje dimenzije." }),
      grid
    ));
  };

  /* =========================================================
     POMOĆNIK ZA LISTE KOJE SE PONAVLJAJU (About / Services)
     ========================================================= */
  function repList(arr, label, renderItem, makeNew, rerender) {
    return h("div", { class: "stack" },
      arr.map((item, i) => h("div", { class: "rep" },
        h("div", { class: "rep-head" },
          h("span", { text: `${label} ${i + 1}` }),
          h("div", { class: "rep-btns" },
            h("button", { class: "btn btn-sm", type: "button", text: "↑", title: "Gore", onclick: () => { if (i > 0) { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; markUnsaved(); rerender(); } } }),
            h("button", { class: "btn btn-sm", type: "button", text: "↓", title: "Dolje", onclick: () => { if (i < arr.length - 1) { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; markUnsaved(); rerender(); } } }),
            h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Ukloni", onclick: () => { if (confirm("Ukloniti?")) { arr.splice(i, 1); markUnsaved(); rerender(); } } })
          )
        ),
        renderItem(item, i)
      )),
      h("button", { class: "btn btn-sm", type: "button", style: "align-self:flex-start", text: "+ Dodaj", onclick: () => { arr.push(makeNew()); markUnsaved(); rerender(); } })
    );
  }
  const txtInput = (obj, key, ph) => { const i = h("input", { type: "text", value: obj[key] || "", placeholder: ph || "" }); i.addEventListener("input", () => { obj[key] = i.value; }); return i; };
  const txtArea = (obj, key, rows, ph) => { const t = h("textarea", { rows: rows || 3, value: obj[key] || "", placeholder: ph || "" }); t.addEventListener("input", () => { obj[key] = t.value; }); return t; };

  async function loadPage(key) {
    const rows = await q(sb.from("page_content").select("data").eq("key", key));
    return rows[0] && rows[0].data && Object.keys(rows[0].data).length ? rows[0].data : clone(DEFAULTS[key] || {});
  }
  async function savePage(key, data) {
    await q(sb.from("page_content").upsert({ key, data, updated_at: new Date().toISOString() }));
    if (key !== "translations") unsaved = false;
  }

  /* =========================================================
     ABOUT
     ========================================================= */
  views.about = async function () {
    const st = await loadPage("about");
    st.hero = st.hero || []; st.principles = st.principles || [];
    const toDelete = [];
    const heroObj = { v: st.hero.join("\n") };

    function render() {
      view.textContent = "";
      const principlesHead = h("h2", { text: st.principles_title || "Principi" });
      const principlesInput = txtInput(st, "principles_title", "Our guiding principles");
      principlesInput.addEventListener("input", () => { principlesHead.textContent = principlesInput.value || "Principi"; });
      const videoBox = h("div", null,
        h("div", { class: "media-preview" }, mediaEl(st.video_url) || "Nema videa (prikazuje se blok)"),
        h("div", { class: "media-actions" },
          filePicker({ label: st.video_url ? "Zamijeni video" : "Učitaj video", accept: "video/*,image/*" }, async ([f]) => {
            const b = busy("Učitavam…");
            try { const url = await upload(f, "about"); if (st.video_url) toDelete.push(st.video_url); st.video_url = url; markUnsaved(); render(); toast("Video učitan – klikni „Spremi About”."); }
            catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
          }),
          st.video_url ? h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Ukloni", onclick: () => { toDelete.push(st.video_url); st.video_url = ""; markUnsaved(); render(); } }) : null
        )
      );
      view.append(
        h("div", { class: "view-head" }, h("h1", { text: "About" }),
          h("div", { class: "tools" })),
        h("div", { class: "box stack" },
          h("h2", { text: "Veliki naslov" }),
          h("label", null, "Redovi naslova (svaki red u novom retku, prazan red = razmak)", txtArea(heroObj, "v", 8))
        ),
        h("div", { class: "box" }, h("h2", { text: "Video" }), videoBox),
        h("div", { class: "box stack" },
          h("h2", { text: "Uvodni tekst" }),
          h("label", null, "Tekst (novi red = prijelom retka)", txtArea(st, "intro", 4))
        ),
        h("div", { class: "box stack" },
          principlesHead,
          h("label", null, "Naslov sekcije (vidi se na stranici – npr. „Our guiding principles”, možeš napisati bilo što)", principlesInput),
          repList(st.principles, "Stavka", (p) => h("div", { class: "stack" },
            h("label", null, "Naslov (novi red = prijelom)", txtArea(p, "title", 2)),
            h("label", null, "Tekst", txtArea(p, "text", 3))
          ), () => ({ title: "", text: "" }), render)
        ),
        null
      );
    }
    async function save() {
      st.hero = heroObj.v.split("\n").map((l) => l.trim());
      while (st.hero.length && !st.hero[st.hero.length - 1]) st.hero.pop();
      const b = busy();
      try {
        await savePage("about", st);
        await removeFiles(toDelete.filter((u) => u !== st.video_url));
        toDelete.length = 0;
        toast("About spremljen.");
      } catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
    }
    setAutosave(save);
    render();
  };

  /* =========================================================
     SERVICES
     ========================================================= */
  views.services = async function () {
    const st = await loadPage("services");
    st.sections = st.sections || []; st.clients = st.clients || [];
    st.sections.forEach((s) => { (s.items || []).forEach((it) => { it._lines = (it.lines || []).join("\n"); }); });
    const clientsObj = { v: st.clients.join("\n") };

    function render() {
      view.textContent = "";
      view.append(
        h("div", { class: "view-head" }, h("h1", { text: "Services" }),
          h("div", { class: "tools" })),
        h("div", { class: "box stack" },
          h("h2", { text: "Sekcije usluga" }),
          h("p", { class: "hint", style: "margin:-8px 0 0", text: "Lista klijenata prikazuje se nakon prve sekcije." }),
          repList(st.sections, "Sekcija", (s) => {
            s.items = s.items || [];
            const cols = h("select", null, h("option", { value: "3", text: "3 stupca" }), h("option", { value: "2", text: "2 stupca" }));
            cols.value = String(s.columns || 3);
            cols.addEventListener("change", () => { s.columns = Number(cols.value); });
            return h("div", { class: "stack" },
              h("div", { class: "row", style: "margin:0" }, h("label", null, "Naslov sekcije", txtInput(s, "title")), h("label", null, "Raspored", cols)),
              repList(s.items, "Usluga", (it) => h("div", { class: "stack" },
                h("label", null, "Naslov (novi red = prijelom)", txtArea(it, "title", 2)),
                h("label", null, "Stavke (svaka u svom retku, bez +)", txtArea(it, "_lines", 6))
              ), () => ({ title: "", _lines: "" }), render)
            );
          }, () => ({ title: "Nova sekcija", columns: 3, items: [] }), render)
        ),
        h("div", { class: "box stack" },
          h("h2", { text: "Klijenti" }),
          h("label", null, "Naslov", txtInput(st, "clients_title")),
          h("label", null, "Klijenti (svaki u svom retku)", txtArea(clientsObj, "v", 10))
        ),
        null
      );
    }
    async function save() {
      const data = {
        clients_title: st.clients_title || "Our clients",
        clients: clientsObj.v.split("\n").map((l) => l.trim()).filter(Boolean),
        sections: st.sections.map((s) => ({
          title: s.title || "",
          columns: Number(s.columns) === 2 ? 2 : 3,
          items: (s.items || []).map((it) => ({
            title: it.title || "",
            lines: String(it._lines || "").split("\n").map((l) => l.replace(/^\s*\+\s*/, "").trim()).filter(Boolean)
          }))
        }))
      };
      const b = busy();
      try { await savePage("services", data); toast("Services spremljen."); }
      catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
    }
    setAutosave(save);
    render();
  };

  /* =========================================================
     POSTAVKE – kontakt podaci, footer, cookie, naslovi
     ========================================================= */
  /* =========================================================
     TEKSTOVI STRANICE – sve što nije u drugim tabovima
     (ključ = data-t="…" u HTML-u; prazno polje = ostaje tekst iz HTML-a)
     ========================================================= */
  const TEXTS = {
    footer: [
      ["f_contact", "Naslov stupca s kontaktom", "Contact"],
      ["f_location", "Naslov stupca s lokacijom", "Location"],
      ["f_pages", "Naslov stupca sa stranicama", "Pages"],
      ["f_follow", "Naslov stupca s ikonicama", "Follow"],
      ["terms", "Link dolje desno (tekst)", "Terms & Conditions"],
      ["terms_url", "Link dolje desno (adresa)", "#terms"]
    ],
    nav: [
      ["nav_about", "Link na About (footer, izbornik, donja traka)", "About"],
      ["nav_services", "Link na Services", "Services"],
      ["nav_contact", "Link na Contact", "Contact"],
      ["nav_brief", "Link na Brief (footer)", "Project brief"],
      ["menu_open", "Gumb izbornika", "MENU"],
      ["menu_close", "Gumb za zatvaranje izbornika", "CLOSE"],
      ["cta_projects", "Gumb na videima naslovnice", "Discover all the projects"]
    ],
    contact: [
      ["c_email", "Oznaka „Email” (lijevo)", "Email"],
      ["c_phone", "Oznaka „Phone” (lijevo)", "Phone"],
      ["c_location", "Oznaka „Location” (lijevo)", "Location"],
      ["cf_name", "Polje: ime i prezime", "Full name"],
      ["cf_email", "Polje: email", "Email"],
      ["cf_phone", "Polje: mobitel", "Phone"],
      ["cf_service", "Polje: usluga", "Service you're interested in"],
      ["cf_message", "Polje: poruka", "Message"],
      ["cf_optional", "Oznaka „neobavezno”", "(optional)"],
      ["cf_send", "Gumb za slanje", "Send"]
    ],
    start: [
      ["sp_kicker", "Mali naslov iznad", "Have a project in mind?"],
      ["sp_title", "Veliki naslov", "Let's start a project"],
      ["sp_text", "Tekst ispod", "Fill in a short brief – just a few clicks, about 2 minutes."],
      ["sp_cta", "Gumb", "Fill in the brief"]
    ],
    legal: [
      ["pp_legal", "Voditelj obrade (puni naziv obrta/tvrtke, adresa, OIB)", "Agency Redo, Osijek, Republika Hrvatska"],
      ["privacy_link", "Link „Politika privatnosti”", "Privacy policy"]
    ],
    cookie: [
      ["cookie_accept", "Gumb „prihvati”", "Accept"],
      ["cookie_decline", "Gumb „samo nužno”", "Only necessary"]
    ]
  };
  const SEO_PAGES = [["home", "Naslovnica"], ["about", "About"], ["services", "Services"], ["projects", "Projects"], ["contact", "Contact"], ["brief", "Brief"]];

  // dio postavki: učita svježe, promijeni samo svoja polja, spremi (da se tabovi ne prepisuju)
  async function saveSettingsPart(topKeys, textKeys, st, withSeo) {
    const fresh = await loadPage("settings");
    topKeys.forEach((k) => { fresh[k] = st[k]; });
    fresh.texts = Object.assign({}, fresh.texts || {});
    textKeys.forEach((k) => { fresh.texts[k] = (st.texts || {})[k] || ""; });
    if (withSeo) fresh.seo = st.seo || {};
    await savePage("settings", fresh);
  }
  function settingsForm(st) {
    st.texts = st.texts || {};
    const F = (label, key, hint, rows) => h("label", null, label,
      rows ? txtArea(st, key, rows) : txtInput(st, key),
      hint ? h("span", { class: "hint", text: hint }) : null);
    const T = ([key, label, def]) => h("label", null, label, txtInput(st.texts, key, def));
    const textBox = (title, list, hint) => h("div", { class: "box stack" }, h("h2", { text: title }),
      hint ? h("p", { class: "hint", style: "margin:-8px 0 0", text: hint }) : null,
      h("div", { class: "grid-2" }, list.map(T)));
    return { F, T, textBox };
  }

  /* ---------- FOOTER ---------- */
  views.footer = async function () {
    const st = await loadPage("settings");
    const { F, textBox } = settingsForm(st);
    const TOP = ["phone", "email", "address", "instagram", "linkedin", "copyright"];
    const TXT = TEXTS.footer.map((x) => x[0]).concat(["nav_about", "nav_services", "nav_contact", "nav_brief"]);
    async function save() {
      const b = busy();
      try { await saveSettingsPart(TOP, TXT, st); toast("Footer spremljen."); }
      catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
    }
    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Footer" }),
        h("div", { class: "tools" })),
      h("div", { class: "box stack" },
        h("h2", { text: "Kontakt podaci" }),
        h("p", { class: "hint", style: "margin:-8px 0 0", text: "Prikazuju se u footeru na svim stranicama i na stranici Contact." }),
        h("div", { class: "row" }, F("Broj mobitela", "phone", "Prazno = sakrij"), F("Email", "email")),
        F("Lokacija", "address", "npr. Osijek (novi red = prijelom retka)", 2),
        F("Instagram link", "instagram", "Cijeli link, npr. https://www.instagram.com/agency.redo – prazno = sakrij ikonicu"),
        F("LinkedIn link", "linkedin", "Cijeli link, npr. https://www.linkedin.com/company/agency-redo – prazno = sakrij ikonicu"),
        F("Tekst dolje lijevo (iza © godine)", "copyright")
      ),
      textBox("Naslovi i linkovi u footeru", TEXTS.footer.concat(TEXTS.nav.slice(0, 4)),
        "Prazno = ostaje zadani tekst (sivo u polju). Piši na engleskom – hrvatski prijevod upiši u tabu Prijevodi."),
      null
    );
    setAutosave(save);
  };

  /* ---------- POSTAVKE (ostali tekstovi + SEO) ---------- */
  views.settings = async function () {
    const st = await loadPage("settings");
    st.seo = st.seo || {};
    const { F, textBox } = settingsForm(st);
    const TOP = ["contact_title", "projects_title", "cookie_text"];
    const TXT = TEXTS.nav.slice(4).map((x) => x[0]).concat(TEXTS.contact.map((x) => x[0]), TEXTS.start.map((x) => x[0]), TEXTS.legal.map((x) => x[0]), TEXTS.cookie.map((x) => x[0]));
    async function save() {
      const b = busy();
      try { await saveSettingsPart(TOP, TXT, st, true); toast("Postavke spremljene."); }
      catch (e) { toast("Greška: " + errText(e), true); } finally { b.done(); }
    }
    const seoBox = h("div", { class: "box stack" }, h("h2", { text: "SEO – kako stranica izgleda na Googleu" }),
      h("p", { class: "hint", style: "margin:-8px 0 0", text: "Prazno = ostaje zadani naslov i opis. Naslov do ~60 znakova, opis do ~155 znakova, s ključnim riječima (npr. „Osijek”, „izrada web stranica”)." }),
      SEO_PAGES.map(([pg, name]) => {
        st.seo[pg] = st.seo[pg] || {};
        return h("div", { class: "rep" },
          h("strong", { text: name }),
          h("label", null, "Naslov (title)", txtInput(st.seo[pg], "title")),
          h("label", null, "Opis (description)", txtArea(st.seo[pg], "description", 2)));
      }));
    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Postavke" }),
        h("div", { class: "tools" })),
      h("p", { class: "hint", style: "margin:-10px 0 20px", text: "Kontakt podaci, Instagram, LinkedIn i tekstovi footera su u tabu Footer." }),
      siteModeBox(st),
      h("div", { class: "box stack" },
        h("h2", { text: "Naslovi" }),
        F("Naslov na stranici Contact", "contact_title", "Novi red = prijelom", 3),
        F("Naslov stranice Projects", "projects_title"),
        F("Cookie obavijest", "cookie_text", null, 2)
      ),
      textBox("Izbornik i gumbi", TEXTS.nav.slice(4), "Prazno = ostaje zadani tekst. Prijevod na drugi jezik napravi se sam (ispraviti ga možeš u tabu Prijevodi)."),
      textBox("Kontakt forma", TEXTS.contact),
      textBox("Naslovnica – „Započni projekt” (na dnu)", TEXTS.start),
      textBox("Cookie gumbi", TEXTS.cookie),
      textBox("Politika privatnosti", TEXTS.legal),
      seoBox,
      null
    );
    setAutosave(save);
  };

  /* =========================================================
     PRIJEVODI – AUTOMATSKI
     Svaki tekst sa stranice se sam prevede: engleski → hrvatski,
     a ono što napišeš na hrvatskom → engleski. Ovdje samo ispravljaš.
     ========================================================= */
  const TR_SKIP_KEY = /(url|link|slug|^id$|email|phone|instagram|linkedin|created|sort|year|video|cover|gallery|website|columns|^clients?$|^seo$|_url$|^order$|^client$|site_mode|maintenance_|api_key)/i;
  const I18N = () => window.REDO_I18N || { DICT: {}, normLines: (x) => String(x).trim() };

  // skupi sve tekstove sa stranice (grupirano po mjestu gdje se pojavljuju)
  async function gatherTexts() {
    const I = I18N(), norm = I.normLines;
    const [trRow, pages, cats, projects, vids] = await Promise.all([
      q(sb.from("page_content").select("data").eq("key", "translations")),
      q(sb.from("page_content").select("key,data")),
      q(sb.from("categories").select("name").order("sort")),
      q(sb.from("projects").select("*").order("sort")),
      q(sb.from("home_videos").select("title").order("slot"))
    ]);
    const data = (trRow[0] && trRow[0].data) || {};
    const groups = [], seen = new Set();
    // nazivi projekata i klijenata se NIKAD ne prevode
    const protect = new Set();
    const keep = (v) => { if (typeof v === "string" && v.trim()) protect.add(norm(v).toLowerCase()); };
    projects.forEach((p) => { keep(p.title); keep(p.client); });
    (((pages.find((r) => r.key === "services") || {}).data || {}).clients || []).forEach(keep);
    ((DEFAULTS.services && DEFAULTS.services.clients) || []).forEach(keep);
    protect.forEach((k) => seen.add(k));
    const group = (name) => { const g = { name, items: [] }; groups.push(g); return g; };
    const add = (g, str) => {
      if (typeof str !== "string") return;
      const t = norm(str);
      if (!t || !/[A-Za-zČĆŽŠĐčćžšđ]/.test(t) || /^https?:\/\//i.test(t) || /^\S+@\S+$/.test(t)) return;
      const k = t.toLowerCase();
      if (seen.has(k)) return;
      seen.add(k); g.items.push(t);
    };
    const walk = (g, v, key) => {
      if (key && TR_SKIP_KEY.test(key)) return;
      if (typeof v === "string") add(g, v);
      else if (Array.isArray(v)) v.forEach((x) => walk(g, x));
      else if (v && typeof v === "object") Object.keys(v).forEach((k) => walk(g, v[k], k));
    };
    const pageData = (key) => { const r = pages.find((p) => p.key === key); return r && r.data && Object.keys(r.data).length ? r.data : DEFAULTS[key]; };
    [["home", "Naslovnica"], ["about", "About"], ["services", "Services"], ["settings", "Footer i postavke"]].forEach(([k, n]) => walk(group(n), pageData(k)));
    const gc = group("Kategorije i videi na naslovnici");
    cats.forEach((c) => add(gc, c.name));
    vids.forEach((v) => add(gc, v.title));
    projects.forEach((p) => {
      const g = group("Projekt: " + (p.title || "bez naslova"));
      ["subtitle", "location", "description", "goal", "tag"].forEach((k) => add(g, p[k]));   // naziv projekta se NE prevodi
      ((p.content && p.content.texts) || []).forEach((t) => { add(g, t.title); add(g, t.body); });
    });
    const gs = group("Ostali tekstovi (izbornik, footer, forma…)");
    Object.keys(I.DICT).forEach((k) => add(gs, k));
    return { groups, data, protect };
  }

  // Google Prevoditelj (besplatno, bez ključa); rezerva: MyMemory
  async function translateText(text, tl) {
    try {
      const r = await fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&dt=t&tl=" + tl + "&q=" + encodeURIComponent(text));
      if (!r.ok) throw new Error(r.status);
      const j = await r.json();
      return { text: (j[0] || []).map((x) => x[0]).join(""), src: j[2] || "" };
    } catch (e) {
      const sl = tl === "hr" ? "en" : "hr";
      const r = await fetch("https://api.mymemory.translated.net/get?langpair=" + sl + "|" + tl + "&q=" + encodeURIComponent(text));
      const j = await r.json();
      return { text: (j.responseData && j.responseData.translatedText) || "", src: sl };
    }
  }
  const keepCase = (src, out) => (/[A-ZČĆŽŠĐ]/.test(src) && src === src.toUpperCase() ? out.toUpperCase() : out);

  let trTimer = null, trRunning = null;
  function scheduleTranslate() { clearTimeout(trTimer); trTimer = setTimeout(() => autoTranslate(), 2500); }
  // prevede sve što još nije prevedeno; vraća broj novih prijevoda
  // makni prijevode naziva projekata / klijenata i linkove upisane kao prijevod
  // kratki hrvatski tekstovi (npr. „O nama”) Google zna krivo prepoznati – tretiraj ih kao hrvatske
  const looksCroatian = (t) => /[čćžšđ]/i.test(t) || /(^|[^\p{L}])(o nama|nama|je|za|smo|su|početna|radovi|usluge|kontakt|projekti|naše|naši|vaše|vaši|koji|koja|kako|što|sve|sa sjedištem)([^\p{L}]|$)/iu.test(t);
  function stripProtected(protect, ...objs) {
    const isLink = (v) => /^(https?:\/\/)?(www\.)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(String(v || "").trim());
    let n = 0;
    objs.forEach((o, idx) => Object.keys(o).forEach((k) => {
      if ((protect && protect.has(I18N().normLines(k).toLowerCase())) || (isLink(o[k]) && !isLink(k)) || (idx === 0 && looksCroatian(k))) { delete o[k]; n++; }
    }));
    return n;
  }
  async function autoTranslate(onProgress) {
    if (trRunning) return trRunning;
    trRunning = (async () => {
      const I = I18N(), norm = I.normLines;
      const builtIn = new Set(Object.keys(I.DICT).map((k) => norm(k).toLowerCase()));
      const { groups, data, protect } = await gatherTexts();
      const pairs = Object.assign({}, data.pairs), pairsEn = Object.assign({}, data.pairs_en);
      const stripped = stripProtected(protect, pairs, pairsEn);
      const checked = new Set(data.checked || []);
      const todo = [];
      groups.forEach((g) => g.items.forEach((t) => {
        if (builtIn.has(t.toLowerCase()) || pairs[t] || pairsEn[t] || checked.has(t)) return;
        todo.push(t);
      }));
      let done = 0, added = 0;
      const worker = async () => {
        while (todo.length) {
          const t = todo.shift();
          try {
            const hr = looksCroatian(t) ? { src: "hr", text: "" } : await translateText(t, "hr");
            if (hr.src === "hr" || hr.src.startsWith("bs") || hr.src.startsWith("sr")) {
              const en = await translateText(t, "en");
              if (en.text && norm(en.text) !== t) { pairsEn[t] = keepCase(t, norm(en.text)); added++; }
            } else if (hr.text && norm(hr.text) !== t) { pairs[t] = keepCase(t, norm(hr.text)); added++; }
            checked.add(t);
          } catch (e) { /* bez interneta – pokušat će opet kasnije */ }
          done++;
          if (onProgress) onProgress(done, done + todo.length);
        }
      };
      await Promise.all([worker(), worker(), worker()]);
      if (added || stripped || checked.size !== (data.checked || []).length) {
        // spoji s najnovijim (da se ne prepišu ručni ispravci)
        const freshRow = await q(sb.from("page_content").select("data").eq("key", "translations"));
        const fresh = (freshRow[0] && freshRow[0].data) || {};
        const out = Object.assign({}, fresh, {
          pairs: Object.assign({}, pairs, fresh.pairs),
          pairs_en: Object.assign({}, pairsEn, fresh.pairs_en),
          checked: Array.from(checked)
        });
        stripProtected(protect, out.pairs, out.pairs_en);
        await q(sb.from("page_content").upsert({ key: "translations", data: out, updated_at: new Date().toISOString() }));
      }
      return added;
    })();
    try { return await trRunning; } finally { trRunning = null; }
  }

  views.translations = async function () {
    const I = I18N(), norm = I.normLines;
    const builtIn = new Map(Object.keys(I.DICT).map((k) => [norm(k).toLowerCase(), I.DICT[k]]));
    const { groups, data, protect } = await gatherTexts();
    const pairs = Object.assign({}, data.pairs), pairsEn = Object.assign({}, data.pairs_en);
    // nazivi projekata/klijenata i greškom upisani linkovi (npr. "Website" → "krug.gfos.hr") – makni
    const strayLinks = stripProtected(protect, pairs, pairsEn);

    // ---------- ručni ispravci – spremaju se sami ----------
    let timer = null;
    const status = h("span", { class: "auto-state idle", text: "Sve se sprema automatski" });
    const cleanObj = (o) => { const out = {}; Object.keys(o).forEach((k) => { if (o[k] && o[k].trim()) out[k] = o[k]; }); return out; };
    async function save() {
      clearTimeout(timer);
      status.textContent = "Spremam…"; status.className = "auto-state busy";
      try {
        const freshRow = await q(sb.from("page_content").select("data").eq("key", "translations"));
        const fresh = (freshRow[0] && freshRow[0].data) || {};
        await savePage("translations", Object.assign({}, fresh, { pairs: cleanObj(pairs), pairs_en: cleanObj(pairsEn) }));
        status.textContent = "Spremljeno"; status.className = "auto-state ok";
      } catch (e) { status.textContent = "Nije spremljeno"; status.className = "auto-state err"; toast("Greška: " + errText(e), true); }
    }
    if (strayLinks) { save(); toast("Uklonjeni prijevodi naziva projekata/klijenata i pogrešni linkovi."); }
    const changed = () => { status.textContent = "Promjene…"; status.className = "auto-state busy"; clearTimeout(timer); timer = setTimeout(save, 1000); };

    // ---------- prikaz ----------
    const search = h("input", { type: "text", placeholder: "Traži tekst…", "data-noauto": "" });
    const list = h("div");
    const runBtn = h("button", { class: "btn btn-primary", type: "button", text: "Prevedi sve novo", onclick: async () => {
      runBtn.disabled = true;
      try {
        const n = await autoTranslate((d, t) => { runBtn.textContent = `Prevodim ${d}/${t}…`; });
        toast(n ? `Prevedeno novih tekstova: ${n}.` : "Sve je već prevedeno.");
        refresh();
      } catch (e) { toast("Greška: " + errText(e), true); }
      finally { runBtn.disabled = false; runBtn.textContent = "Prevedi sve novo"; }
    } });

    function row(src) {
      const def = builtIn.get(src.toLowerCase()) || "";
      const rows = Math.max(1, Math.min(8, src.split("\n").length + (src.length > 90 ? 1 : 0)));
      const isHrSrc = !!pairsEn[src];
      const target = isHrSrc ? pairsEn : pairs;
      const t = h("textarea", { rows, value: target[src] || "", placeholder: def || (isHrSrc ? "Engleski prijevod…" : "Hrvatski prijevod…"), style: "min-height:0", "data-noauto": "" });
      t.addEventListener("input", () => { target[src] = t.value; changed(); });
      return h("div", { class: "tr-row" },
        h("div", { class: "tr-src" }, h("span", { class: "tr-lang", text: isHrSrc ? "HR" : "EN" }), h("span", { text: src })),
        h("label", null, h("span", { class: "tr-lang to", text: isHrSrc ? "EN" : "HR" }), t));
    }
    function render() {
      const qy = search.value.trim().toLowerCase();
      list.textContent = "";
      let total = 0;
      groups.forEach((g) => {
        const items = g.items.filter((s) => !qy || s.toLowerCase().includes(qy) || (pairs[s] || "").toLowerCase().includes(qy) || (pairsEn[s] || "").toLowerCase().includes(qy));
        if (!items.length) return;
        total += items.length;
        list.appendChild(h("details", { class: "tr-group", open: !!qy },
          h("summary", null, h("span", { text: g.name }), h("span", { class: "tr-count", text: String(items.length) })),
          h("div", { class: "tr-rows" }, items.map(row))));
      });
      if (!total) list.appendChild(h("p", { class: "empty", text: "Nema rezultata." }));
    }
    search.addEventListener("input", render);

    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Prijevodi" }), h("div", { class: "tools" }, status, runBtn)),
      h("div", { class: "box stack" },
        h("p", { class: "hint", style: "margin:0;font-size:14.5px" },
          "Ne moraš ništa prevoditi ručno: čim nešto spremiš, tekst se sam prevede (engleski → hrvatski, a ono što napišeš na hrvatskom → engleski). " +
          "Ovdje samo ispraviš prijevod ako ti se ne sviđa – otvori grupu i promijeni tekst."),
        h("label", null, "Traži", search)
      ),
      list
    );
    render();
  };

  /* =========================================================
     PORUKE S KONTAKT FORME
     ========================================================= */
  views.messages = async function () {
    const msgs = await q(sb.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(500));
    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Poruke (" + msgs.length + ")" })),
      msgs.length ? h("div", null, msgs.map((m) => h("div", { class: "msg" },
        h("div", { class: "msg-top" },
          h("b", { text: m.name }),
          h("span", { text: new Date(m.created_at).toLocaleString("hr-HR") })),
        h("p", { class: "msg-info" },
          h("a", { href: "mailto:" + m.email, text: m.email }),
          m.phone ? " · " : "", m.phone ? h("a", { href: "tel:" + m.phone.replace(/\s+/g, ""), text: m.phone }) : null,
          " · ", m.service),
        m.message ? h("p", { text: m.message }) : null,
        h("div", { class: "media-actions" },
          h("a", { class: "btn btn-sm", href: "mailto:" + m.email + "?subject=" + encodeURIComponent("Re: " + (m.service || "upit")), text: "Odgovori" }),
          h("button", { class: "btn btn-sm btn-danger", text: "Obriši", onclick: async () => {
            if (!confirm("Obrisati poruku?")) return;
            try { await q(sb.from("contact_messages").delete().eq("id", m.id)); toast("Poruka obrisana."); refresh(); }
            catch (e) { toast("Greška: " + errText(e), true); }
          } })
        )
      ))) : h("p", { class: "empty", text: "Još nema poruka." })
    );
  };
  /* =========================================================
     DATOTEKE (/upload → Google Drive)
     ========================================================= */
  const fileSize = (b) => !b ? "0 KB" : b >= 1073741824 ? (b / 1073741824).toFixed(2) + " GB" : b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
  const fileKind = (t) => /^video\//.test(t) ? "Video" : /^image\//.test(t) ? "Slika" : /^audio\//.test(t) ? "Glazba" : /pdf|document|word|text|sheet|presentation/.test(t) ? "Dokument" : /zip|rar|7z|compressed/.test(t) ? "Arhiva" : "Datoteka";
  async function driveApi(url, body) {
    const { data } = await sb.auth.getSession();
    const r = await fetch(url, { method: "POST", body: JSON.stringify(Object.assign({ token: data.session && data.session.access_token }, body)) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error === "unauthorized" ? "Nisi prijavljen kao admin (osvježi stranicu)." : j.error || "greška");
    return j;
  }
  views.files = async function () {
    const st = await loadPage("settings");
    const pageUrl = location.origin + "/upload";
    const urlIn = h("input", { type: "url", value: st.upload_url || "", placeholder: "https://script.google.com/macros/s/…/exec" });
    const listBox = h("div", { class: "stack" });
    const copyBtn = h("button", { class: "btn btn-sm", type: "button", text: "Kopiraj link", onclick: async () => {
      try { await navigator.clipboard.writeText(pageUrl); toast("Link kopiran: " + pageUrl); } catch (e) { toast(pageUrl); }
    } });
    const saveUrl = async () => {
      const v = urlIn.value.trim();
      if (v && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(v)) { toast("To ne izgleda kao Apps Script URL (mora završavati na /exec).", true); return; }
      st.upload_url = v;
      try { await saveSettingsPart(["upload_url"], [], st); toast("Spremljeno."); load(); } catch (e) { toast("Greška: " + errText(e), true); }
    };
    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Datoteke" })),
      h("div", { class: "box stack" },
        h("p", { class: "hint", style: "margin:0" }, "Stranica za slanje: ", h("b", { text: pageUrl }), " – nije nigdje na webu, šalješ je samo klijentima."),
        h("div", { class: "media-actions" }, copyBtn, h("a", { class: "btn btn-sm", href: "../upload", target: "_blank", text: "Otvori stranicu" })),
        h("label", null, "Google Drive veza (Apps Script URL)", urlIn,
          h("span", { class: "hint", text: "Jednom postaviš prema uputama u google-apps-script/upload.gs. Isti URL koristi i stranica /upload." })),
        h("div", null, h("button", { class: "btn btn-sm btn-primary", type: "button", text: "Spremi vezu", onclick: saveUrl }))
      ),
      listBox
    );

    async function load() {
      listBox.textContent = "";
      if (!st.upload_url) { listBox.append(h("p", { class: "empty", text: "Još nije povezano s Google Driveom. Zalijepi Apps Script URL iznad." })); return; }
      listBox.append(h("p", { class: "empty", text: "Učitavam datoteke…" }));
      let res;
      try { res = await driveApi(st.upload_url, { action: "list" }); }
      catch (e) { listBox.textContent = ""; listBox.append(h("p", { class: "empty", text: "Ne mogu učitati: " + errText(e) })); return; }
      listBox.textContent = "";
      const all = res.folders.reduce((a, f) => a + f.files.length, 0);
      const bytes = res.folders.reduce((a, f) => a + f.files.reduce((x, y) => x + y.size, 0), 0);
      listBox.append(h("div", { class: "files-top" },
        h("span", { text: res.folders.length + " slanja · " + all + " datoteka · " + fileSize(bytes) }),
        h("a", { class: "btn btn-sm", href: res.rootUrl, target: "_blank", rel: "noopener", text: "Otvori mapu u Google Driveu" }),
        h("button", { class: "btn btn-sm", type: "button", text: "Osvježi", onclick: load })));
      if (!res.folders.length) { listBox.append(h("p", { class: "empty", text: "Još nitko nije poslao datoteke." })); return; }
      res.folders.forEach((d) => {
        const del = async (kind, id, label, btn) => {
          if (!confirm("Obrisati " + label + "?\nIde u smeće Google Drivea (30 dana se može vratiti).")) return;
          btn.disabled = true;
          try { await driveApi(st.upload_url, { action: "trash", kind, id }); toast("Obrisano."); load(); }
          catch (e) { btn.disabled = false; toast("Greška: " + errText(e), true); }
        };
        const rows = d.files.map((f) => h("div", { class: "file-row" },
          h("span", { class: "file-kind k-" + fileKind(f.type).toLowerCase(), text: fileKind(f.type) }),
          h("a", { class: "file-name", href: f.url, target: "_blank", rel: "noopener", text: f.name, title: "Otvori u Google Driveu" }),
          h("span", { class: "file-size", text: fileSize(f.size) }),
          h("span", { class: "file-actions" },
            h("a", { class: "btn btn-sm", href: "https://drive.google.com/uc?export=download&id=" + encodeURIComponent(f.id), target: "_blank", rel: "noopener", text: "Preuzmi" }),
            h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Obriši", onclick: (e) => del("file", f.id, "„" + f.name + "”", e.currentTarget) }))
        ));
        const size = d.files.reduce((a, f) => a + f.size, 0);
        const card = h("details", { class: "msg files-card", open: false },
          h("summary", null,
            h("div", { class: "msg-top" }, h("b", { text: d.name }), h("span", { text: d.files.length + " datoteka · " + fileSize(size) }))),
          h("div", { class: "files-body" }, rows.length ? rows : h("p", { class: "empty", text: "Prazno." })),
          h("div", { class: "media-actions" },
            h("a", { class: "btn btn-sm btn-primary", href: d.url, target: "_blank", rel: "noopener", text: "Preuzmi sve (otvori u Driveu)" }),
            d.id ? h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Obriši cijelo slanje", onclick: (e) => del("folder", d.id, "cijelo slanje „" + d.name + "” (" + d.files.length + " datoteka)", e.currentTarget) }) : null));
        listBox.append(card);
      });
      const first = listBox.querySelector(".files-card"); if (first) first.open = true;
    }
    load();
  };

  /* =========================================================
     ZA KLIJENTE – dijeljenje (galerija + review + preuzimanje)
     Klijent dobije link /s/<kod>. Datoteke idu u Google Drive.
     ========================================================= */
  const SHARE_OPTS = [
    ["download", "Može preuzeti datoteke", "Gumb „Preuzmi” uz svaku datoteku i „Preuzmi sve”."],
    ["select", "Može birati (srce)", "Za fotografije: klijent označi koje želi. Ti vidiš popis odabranih."],
    ["comment", "Može komentirati", "Na videu se komentar veže uz točno vrijeme (npr. 0:42)."],
    ["approve", "Može odobriti", "Gumb „Odobravam” na dnu stranice."]
  ];
  const shareUrl = (s) => location.origin + "/s/" + s.slug;
  const newSlug = () => {
    const a = "abcdefghjkmnpqrstuvwxyz23456789"; let s = "";
    const r = crypto.getRandomValues(new Uint8Array(10));
    r.forEach((x) => { s += a[x % a.length]; });
    return s;
  };
  const mmss = (t) => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  const driveThumb = (id) => "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w400";

  // slanje jedne datoteke u Drive (izravno, u dijelovima) → vraća Drive ID
  async function driveUploadFile(url, file, folderName, folderId, onProg) {
    const init = await driveApi(url, { action: "share_init", folder: folderName, folderId, name: file.name, type: file.type || "application/octet-stream", size: file.size, origin: location.origin });
    const CH = 32 * 1024 * 1024; let start = 0, fileId = null;
    while (start < file.size) {
      const end = Math.min(file.size, start + CH);
      let tries = 0, res;
      for (;;) {
        try {
          res = await new Promise((ok, fail) => {
            const x = new XMLHttpRequest();
            x.open("PUT", init.url);
            x.setRequestHeader("Content-Range", `bytes ${start}-${end - 1}/${file.size}`);
            x.upload.onprogress = (e) => { if (e.lengthComputable) onProg((start + e.loaded) / file.size); };
            x.onload = () => {
              if (x.status === 308) { const r = x.getResponseHeader("Range"); ok({ next: r ? Number(r.split("-")[1]) + 1 : end }); }
              else if (x.status >= 200 && x.status < 300) { let j = {}; try { j = JSON.parse(x.responseText); } catch (e) {} ok({ done: true, id: j.id }); }
              else fail(new Error("Drive " + x.status));
            };
            x.onerror = () => fail(new Error("Veza je prekinuta"));
            x.send(file.slice(start, end));
          });
          break;
        } catch (e) { if (++tries >= 4) throw e; await new Promise((r) => setTimeout(r, 2000 * tries)); }
      }
      if (res.done) { fileId = res.id; break; }
      start = res.next;
    }
    if (!fileId) throw new Error("Drive nije vratio ID datoteke");
    const pub = await driveApi(url, { action: "share_publish", id: fileId });
    return { folderId: init.folderId, id: fileId, name: pub.name || file.name, mime: pub.mime || file.type, size: pub.size || file.size };
  }

  views.shares = async function () {
    const st = await loadPage("settings");
    let shares, items, fb;
    try {
      [shares, items, fb] = await Promise.all([
        q(sb.from("shares").select("*").order("created_at", { ascending: false })),
        q(sb.from("share_items").select("id,share_id")),
        q(sb.from("share_feedback").select("share_id,kind,resolved"))
      ]);
    } catch (e) {
      view.textContent = "";
      view.append(h("div", { class: "view-head" }, h("h1", { text: "Za klijente" })),
        h("p", { class: "empty", text: "Tablice još ne postoje. U Supabaseu (SQL Editor → New query) pokreni supabase/update-dijeljenje.sql pa osvježi." }));
      return;
    }
    const keyIn = h("input", { type: "text", value: st.drive_api_key || "", placeholder: "AIza…" });
    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Za klijente" })),
      h("div", { class: "files-top" },
        h("span", { text: shares.length + " dijeljenja" }),
        h("button", { class: "btn btn-primary", type: "button", text: "+ Novo dijeljenje", onclick: async () => {
          const exp = new Date(Date.now() + 30 * 864e5); exp.setHours(23, 59, 59, 0);
          const row = { slug: newSlug(), title: "Novo dijeljenje", expires_at: exp.toISOString(), options: { download: true, select: false, comment: true, approve: false } };
          try { const r = await q(sb.from("shares").insert(row).select().single()); shareEditor(r, st); } catch (e) { toast("Greška: " + errText(e), true); }
        } })),
      shares.length ? h("div", { class: "stack" }, shares.map((s) => {
        const nItems = items.filter((i) => i.share_id === s.id).length;
        const f = fb.filter((x) => x.share_id === s.id);
        const nNew = f.filter((x) => x.kind === "comment" && !x.resolved).length;
        const nSel = f.filter((x) => x.kind === "select").length;
        const expired = s.expires_at && new Date(s.expires_at) < new Date();
        const chips = SHARE_OPTS.filter(([k]) => s.options && s.options[k]).map(([k]) => ({ download: "Preuzimanje", select: "Odabir", comment: "Komentari", approve: "Odobravanje" })[k]);
        return h("div", { class: "msg share-row" + (nNew ? " is-new" : "") },
          h("div", { class: "msg-top" },
            h("b", { text: (s.client ? s.client + " – " : "") + (s.title || "Bez naslova") }),
            h("span", { text: new Date(s.created_at).toLocaleDateString("hr-HR") })),
          h("p", { class: "msg-info" },
            !s.enabled || expired ? h("span", { class: "pill pill-off", text: expired ? "Istekao" : "Isključen" }) : h("span", { class: "pill pill-on", text: "Aktivan" }),
            s.approved_at ? h("span", { class: "pill pill-ok", text: "Odobreno ✓" }) : null,
            nNew ? h("span", { class: "pill pill-new", text: nNew + " novih komentara" }) : null,
            nSel ? h("span", { class: "pill", text: nSel + " odabrano" }) : null,
            nItems + " datoteka · " + (chips.join(", ") || "samo pregled")),
          h("div", { class: "media-actions" },
            h("button", { class: "btn btn-sm btn-primary", type: "button", text: "Uredi i povratne info", onclick: () => shareEditor(s, st) }),
            h("button", { class: "btn btn-sm", type: "button", text: "Kopiraj link", onclick: () => copyText(shareUrl(s)) }),
            h("a", { class: "btn btn-sm", href: "../s/" + s.slug, target: "_blank", text: "Otvori" })));
      })) : h("p", { class: "empty", text: "Još nema dijeljenja. Klikni „+ Novo dijeljenje”, dodaj datoteke i pošalji klijentu link." }),
      h("details", { class: "box", style: "margin-top:24px" },
        h("summary", { text: "Postavke reprodukcije videa (Google API ključ)" }),
        h("div", { class: "stack", style: "margin-top:12px" },
          h("p", { class: "hint", style: "margin:0", text: "Bez ključa se video prikazuje Googleovim playerom i komentari nemaju vrijeme. S ključem video ide kroz naš player i komentar se veže uz sekundu. Upute: google-apps-script/upload.gs (dno datoteke)." }),
          h("label", null, "Google Drive API ključ", keyIn),
          h("div", null, h("button", { class: "btn btn-sm btn-primary", type: "button", text: "Spremi ključ", onclick: async () => {
            const v = keyIn.value.trim();
            if (v && !/^[\w-]{20,60}$/.test(v)) { toast("Ključ ne izgleda ispravno.", true); return; }
            st.drive_api_key = v;
            try { await saveSettingsPart(["drive_api_key"], [], st); toast("Spremljeno."); } catch (e) { toast("Greška: " + errText(e), true); }
          } })))
      )
    );
  };
  async function copyText(t) { try { await navigator.clipboard.writeText(t); toast("Kopirano: " + t); } catch (e) { prompt("Kopiraj:", t); } }

  async function shareEditor(s, settings) {
    const bg = h("div", { class: "drawer-bg" });
    const drawer = h("div", { class: "drawer", role: "dialog", "aria-label": "Dijeljenje" });
    document.body.append(bg, drawer);
    document.body.style.overflow = "hidden";
    const close = () => { bg.remove(); drawer.remove(); document.body.style.overflow = ""; refresh(); };
    bg.addEventListener("click", close);
    const st = Object.assign({}, s, { options: Object.assign({}, s.options) });
    let items = [], fb = [];
    const stateEl = h("span", { class: "auto-state" });
    let timer = null;
    const save = async () => {
      stateEl.textContent = "Spremam…"; stateEl.className = "auto-state";
      try {
        await q(sb.from("shares").update({ title: st.title, client: st.client, message: st.message, options: st.options, pin: st.pin || "", expires_at: st.expires_at || null, enabled: st.enabled !== false, drive_folder: st.drive_folder || "" }).eq("id", st.id));
        stateEl.textContent = "Spremljeno"; stateEl.className = "auto-state ok";
      } catch (e) { stateEl.textContent = "Nije spremljeno"; stateEl.className = "auto-state err"; toast("Greška: " + errText(e), true); }
    };
    const changed = () => { clearTimeout(timer); stateEl.textContent = "…"; timer = setTimeout(save, 700); };
    const field = (label, input, hint) => h("label", null, label, input, hint ? h("span", { class: "hint", text: hint }) : null);
    const inp = (key, ph, max, type) => { const el = h("input", { type: type || "text", value: st[key] || "", placeholder: ph || "", maxlength: max || 160 }); el.addEventListener("input", () => { st[key] = el.value; changed(); }); return el; };
    const sw = (on, label, set) => { const c = h("input", { type: "checkbox", checked: on }); c.addEventListener("change", () => { set(c.checked); changed(); }); return h("label", { class: "switch" }, c, h("span", { class: "track" }), label); };
    const msg = h("textarea", { rows: 3, maxlength: 4000, placeholder: "npr. Bok Ana, evo prve verzije videa. Javi što misliš!" }); msg.value = st.message || "";
    msg.addEventListener("input", () => { st.message = msg.value; changed(); });
    const exp = h("input", { type: "date", value: st.expires_at ? String(st.expires_at).slice(0, 10) : "" });
    exp.addEventListener("change", () => { st.expires_at = exp.value ? exp.value + "T23:59:59" : null; changed(); });

    const itemsBox = h("div", { class: "share-items" });
    const fbBox = h("div", { class: "stack" });
    const fileIn = h("input", { type: "file", multiple: true, style: "display:none" });
    const drop = h("div", { class: "share-drop", onclick: () => fileIn.click() }, h("b", { text: "Povuci datoteke ovdje" }), h("span", { text: "ili klikni – fotografije, videi, glazba, dokumenti" }));
    const upList = h("div", { class: "stack" });

    async function loadData() {
      [items, fb] = await Promise.all([
        q(sb.from("share_items").select("*").eq("share_id", st.id).order("sort").order("created_at")),
        q(sb.from("share_feedback").select("*").eq("share_id", st.id).order("created_at"))
      ]);
      renderItems(); renderFb();
    }
    function renderItems() {
      itemsBox.textContent = "";
      if (!items.length) { itemsBox.append(h("p", { class: "hint", text: "Još nema datoteka." })); return; }
      items.forEach((it, i) => {
        const isMedia = /^(image|video)\//.test(it.mime);
        itemsBox.append(h("div", { class: "share-item", "data-id": it.id },
          grip(),
          isMedia ? h("img", { src: driveThumb(it.drive_id), alt: "", loading: "lazy", onerror: (e) => { e.target.replaceWith(h("span", { class: "share-item-ph", text: "…" })); } }) : h("span", { class: "share-item-ph", text: (it.name.split(".").pop() || "").toUpperCase().slice(0, 4) }),
          h("span", { class: "share-item-name", text: it.name }),
          h("span", { class: "file-size", text: fileSize(it.size) }),
          h("span", { class: "file-actions" },
            h("button", { class: "btn btn-sm", type: "button", text: "↑", title: "Gore", disabled: i === 0, onclick: () => move(i, -1) }),
            h("button", { class: "btn btn-sm", type: "button", text: "↓", title: "Dolje", disabled: i === items.length - 1, onclick: () => move(i, 1) }),
            h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Makni", onclick: async (e) => {
              if (!confirm("Maknuti „" + it.name + "” iz dijeljenja? Datoteka ide u smeće Google Drivea.")) return;
              e.currentTarget.disabled = true;
              try {
                await q(sb.from("share_items").delete().eq("id", it.id));
                if (settings.upload_url) driveApi(settings.upload_url, { action: "trash", kind: "file", id: it.drive_id }).catch(() => {});
                await loadData();
              } catch (err) { toast("Greška: " + errText(err), true); }
            } }))));
      });
    }
    async function move(i, d) {
      const a = items[i], b = items[i + d]; if (!b) return;
      items[i] = b; items[i + d] = a; renderItems();
      try { await Promise.all(items.map((x, k) => q(sb.from("share_items").update({ sort: k }).eq("id", x.id)))); } catch (e) { toast("Greška: " + errText(e), true); }
    }
    async function addFiles(list) {
      if (!settings.upload_url) { toast("Prvo poveži Google Drive (admin → Datoteke).", true); return; }
      const files = Array.from(list || []);
      let sort = items.length;
      for (const f of files) {
        const bar = h("i"), lab = h("span", { text: "0%" });
        const row = h("div", { class: "share-up" }, h("span", { class: "share-item-name", text: f.name }), lab, h("div", { class: "share-up-bar" }, bar));
        upList.append(row);
        try {
          const r = await driveUploadFile(settings.upload_url, f, st.slug + " – " + (st.title || "dijeljenje"), st.drive_folder || "", (p) => { bar.style.width = (p * 100).toFixed(1) + "%"; lab.textContent = Math.round(p * 100) + "%"; });
          if (r.folderId && r.folderId !== st.drive_folder) { st.drive_folder = r.folderId; await save(); }
          await q(sb.from("share_items").insert({ share_id: st.id, drive_id: r.id, name: r.name, mime: r.mime || "", size: r.size || 0, sort: sort++ }));
          row.remove();
          await loadData();
        } catch (e) { lab.textContent = "Greška: " + errText(e); row.classList.add("is-err"); }
      }
    }
    sortable(itemsBox, ".share-item", async (order) => {
      const ids = order.map((el) => el.dataset.id);
      items = ids.map((id) => items.find((x) => x.id === id)).filter(Boolean);
      try { await Promise.all(items.map((x, k) => q(sb.from("share_items").update({ sort: k }).eq("id", x.id)))); toast("Redoslijed spremljen."); }
      catch (e) { toast("Greška: " + errText(e), true); }
      renderItems();
    }, { scroller: () => drawer });
    fileIn.addEventListener("change", () => { addFiles(fileIn.files); fileIn.value = ""; });
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
    drop.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));

    function renderFb() {
      fbBox.textContent = "";
      const name = (id) => (items.find((i) => i.id === id) || {}).name || "(općenito)";
      const ap = fb.filter((f) => f.kind === "approve");
      if (st.approved_at || ap.length) {
        const last = ap[ap.length - 1] || {};
        fbBox.append(h("div", { class: "share-ok" },
          h("b", { text: "Odobreno ✓ " }), (st.approved_by || last.author || "") + " · " + new Date(st.approved_at || last.created_at).toLocaleString("hr-HR"),
          last.body ? h("p", { text: "„" + last.body + "”" }) : null,
          h("button", { class: "btn btn-sm", type: "button", text: "Poništi odobrenje", onclick: async () => {
            if (!confirm("Poništiti odobrenje? Klijent će opet vidjeti gumb „Odobravam”.")) return;
            st.approved_at = null; st.approved_by = "";
            try { await q(sb.from("shares").update({ approved_at: null, approved_by: "" }).eq("id", st.id)); renderFb(); } catch (e) { toast("Greška: " + errText(e), true); }
          } })));
      }
      const sel = fb.filter((f) => f.kind === "select");
      if (sel.length) {
        const names = sel.map((f) => name(f.item_id));
        fbBox.append(h("div", null,
          h("div", { class: "section-title" }, h("h3", { text: "Odabrano (" + sel.length + ")" }),
            h("button", { class: "btn btn-sm", type: "button", text: "Kopiraj nazive", title: "Za pretragu u Lightroomu/Bridgeu", onclick: () => copyText(names.join(", ")) })),
          h("p", { class: "share-sel", text: names.join(", ") })));
      }
      const com = fb.filter((f) => f.kind === "comment");
      if (com.length) {
        const groups = {};
        com.forEach((c) => { (groups[c.item_id || ""] = groups[c.item_id || ""] || []).push(c); });
        fbBox.append(h("h3", { text: "Komentari (" + com.length + ")" }));
        Object.keys(groups).forEach((gid) => {
          const list = groups[gid].sort((a, b) => (a.time_sec ?? -1) - (b.time_sec ?? -1));
          fbBox.append(h("div", { class: "share-cgroup" }, h("p", { class: "share-cfile", text: name(gid || null) }),
            list.map((c) => h("div", { class: "share-c" + (c.resolved ? " is-done" : "") },
              c.time_sec != null ? h("span", { class: "share-ct", text: mmss(c.time_sec) }) : h("span"),
              h("div", null, h("p", { text: c.body }), h("span", { class: "hint", text: (c.author || "") + " · " + new Date(c.created_at).toLocaleString("hr-HR") })),
              h("span", { class: "file-actions" },
                h("button", { class: "btn btn-sm" + (c.resolved ? "" : " btn-primary"), type: "button", text: c.resolved ? "Vrati" : "Riješeno ✓", onclick: async () => {
                  try { await q(sb.from("share_feedback").update({ resolved: !c.resolved }).eq("id", c.id)); c.resolved = !c.resolved; renderFb(); } catch (e) { toast("Greška: " + errText(e), true); }
                } }),
                h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Obriši", onclick: async () => {
                  if (!confirm("Obrisati komentar?")) return;
                  try { await q(sb.from("share_feedback").delete().eq("id", c.id)); fb = fb.filter((x) => x.id !== c.id); renderFb(); } catch (e) { toast("Greška: " + errText(e), true); }
                } }))))));
        });
      }
      if (!fbBox.children.length) fbBox.append(h("p", { class: "hint", text: "Još nema povratnih informacija od klijenta." }));
    }

    async function del() {
      if (!confirm("Obrisati cijelo dijeljenje „" + (st.title || "") + "”? Link prestaje raditi, a datoteke idu u smeće Google Drivea.")) return;
      try {
        if (st.drive_folder && settings.upload_url) await driveApi(settings.upload_url, { action: "trash", kind: "folder", id: st.drive_folder }).catch(() => {});
        await q(sb.from("shares").delete().eq("id", st.id));
        toast("Obrisano."); close();
      } catch (e) { toast("Greška: " + errText(e), true); }
    }

    const linkIn = h("input", { type: "text", value: shareUrl(st), readonly: true, onclick: (e) => e.target.select() });
    drawer.append(
      h("div", { class: "drawer-head" },
        h("h1", { text: "Dijeljenje s klijentom" }),
        h("div", { class: "drawer-head-tools" },
          sw(st.enabled !== false, "Link aktivan", (v) => { st.enabled = v; }),
          h("button", { class: "btn btn-sm", type: "button", text: "Zatvori", onclick: close }))),
      h("div", { class: "drawer-body" },
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Link za klijenta" }),
          h("div", { class: "share-link" }, linkIn,
            h("button", { class: "btn btn-sm btn-primary", type: "button", text: "Kopiraj", onclick: () => copyText(shareUrl(st)) }),
            h("a", { class: "btn btn-sm", href: "../s/" + st.slug, target: "_blank", text: "Otvori" }))),
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Povratne informacije" }), fbBox),
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Osnovno" }),
          h("div", { class: "row" },
            field("Naslov (vidi ga klijent)", inp("title", "npr. Promo video – verzija 1")),
            field("Klijent", inp("client", "npr. Mamma Mia La Pasta"))),
          field("Poruka za klijenta", msg, "Prikazuje se ispod naslova.")),
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Što klijent može" }),
          h("div", { class: "share-opts" }, SHARE_OPTS.map(([k, label, hint]) => h("div", null,
            sw(!!st.options[k], label, (v) => { st.options[k] = v; }),
            h("p", { class: "hint", style: "margin:4px 0 0 54px", text: hint })))),
          h("div", { class: "row" },
            field("Kod za otvaranje (neobavezno)", inp("pin", "npr. 2468", 40), "Ako upišeš, klijent mora unijeti kod."),
            field("Link vrijedi do", exp, "Zadano 30 dana. Nakon isteka link prestaje raditi, a 30 dana kasnije sve se automatski briše (politika privatnosti)."))),
        h("div", { class: "box stack", style: "margin:0" },
          h("h2", { text: "Datoteke" }),
          drop, fileIn, upList, itemsBox)
      ),
      h("div", { class: "drawer-foot" },
        stateEl,
        h("div", { style: "display:flex;gap:10px;flex-wrap:wrap" },
          h("button", { class: "btn btn-danger", type: "button", text: "Obriši dijeljenje", onclick: del }),
          h("button", { class: "btn btn-primary", type: "button", text: "Gotovo", onclick: async () => { clearTimeout(timer); await save(); close(); } })))
    );
    try { await loadData(); } catch (e) { toast("Greška: " + errText(e), true); }
  }

  /* =========================================================
     POVUCI I ISPUSTI (redoslijed) – miš: cijela kartica,
     mobitel/tablet: ručka ⠿ (da se stranica i dalje može skrolati)
     ========================================================= */
  function grip(title) {
    return h("span", { class: "grip", title: title || "Povuci za promjenu redoslijeda", "aria-hidden": "true", text: "⠿" });
  }
  function sortable(container, itemSel, onEnd, opts) {
    opts = opts || {};
    container.classList.add("is-sortable");
    container.addEventListener("pointerdown", (e) => {
      const item = e.target.closest(itemSel);
      if (!item || !container.contains(item) || e.button !== 0) return;
      const onGrip = !!e.target.closest(".grip");
      if (e.pointerType !== "mouse" && !onGrip) return;
      if (!onGrip && e.target.closest("button, a, input, select, textarea, label, video, iframe")) return;
      const sx = e.clientX, sy = e.clientY, pid = e.pointerId;
      let dragging = false, ghost = null, offX = 0, offY = 0, startOrder = null;
      if (onGrip) e.preventDefault();
      const begin = (ev) => {
        dragging = true;
        startOrder = Array.from(container.querySelectorAll(itemSel));
        const r = item.getBoundingClientRect();
        offX = ev.clientX - r.left; offY = ev.clientY - r.top;
        ghost = opts.ghost ? opts.ghost(item) : item.cloneNode(true);
        ghost.classList.add("sort-ghost");
        ghost.style.width = r.width + "px";
        if (!opts.ghost) ghost.style.height = r.height + "px";
        document.body.appendChild(ghost);
        item.classList.add("is-dragging");
        document.body.classList.add("is-sorting");
      };
      const move = (ev) => {
        if (ev.pointerId !== pid) return;
        if (!dragging) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return; begin(ev); }
        ev.preventDefault();
        ghost.style.transform = `translate(${ev.clientX - offX}px, ${ev.clientY - offY}px) rotate(1.2deg)`;
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const over = under && under.closest(itemSel);
        if (over && over !== item && container.contains(over)) {
          const r = over.getBoundingClientRect();
          const after = opts.grid ? (ev.clientY > r.bottom - 6 || (ev.clientX > r.left + r.width / 2 && ev.clientY > r.top)) : ev.clientY > r.top + r.height / 2;
          over.parentNode.insertBefore(item, after ? over.nextSibling : over);
        }
        const sc = opts.scroller ? opts.scroller() : null;
        const edge = 70, top = sc ? sc.getBoundingClientRect().top : 0, bottom = sc ? sc.getBoundingClientRect().bottom : innerHeight;
        const dy = ev.clientY < top + edge ? -14 : ev.clientY > bottom - edge ? 14 : 0;
        if (dy) (sc || window).scrollBy(0, dy);
      };
      const end = (ev) => {
        if (ev.pointerId !== pid) return;
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        if (!dragging) return;
        ghost.remove();
        item.classList.remove("is-dragging");
        document.body.classList.remove("is-sorting");
        // klik nakon povlačenja ne smije otvoriti karticu
        const stop = (ce) => { ce.stopPropagation(); ce.preventDefault(); };
        container.addEventListener("click", stop, { capture: true, once: true });
        setTimeout(() => container.removeEventListener("click", stop, { capture: true }), 60);
        const order = Array.from(container.querySelectorAll(itemSel));
        if (order.some((x, i) => x !== startOrder[i])) onEnd(order);
      };
      window.addEventListener("pointermove", move, { passive: false });
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    });
  }

  /* =========================================================
     STRANICA ONLINE / UNDER CONSTRUCTION
     ========================================================= */
  const MODE_TXT = { live: "Online", maintenance: "U izradi", off: "Isključena" };
  function siteMode(st) { return ["live", "maintenance", "off"].includes(st.site_mode) ? st.site_mode : "live"; }
  function paintModePill(mode) {
    const p = $("#site-pill");
    if (!p) return;
    p.className = "site-pill is-" + mode;
    p.textContent = "Stranica: " + MODE_TXT[mode];
    p.hidden = false;
  }
  function siteModeBox(st) {
    const mode = siteMode(st);
    const on = h("input", { type: "checkbox", checked: mode !== "off" });
    const uc = h("input", { type: "checkbox", checked: mode === "maintenance", disabled: mode === "off" });
    const state = h("p", { class: "mode-state is-" + mode });
    const paint = (m) => {
      state.className = "mode-state is-" + m;
      state.textContent = m === "live" ? "Stranica je online i svi je vide." : m === "maintenance"
        ? "Posjetitelji vide stranicu „U izradi – uskoro se vraćamo”." : "Stranica je isključena – posjetitelji vide samo kratku poruku.";
      uc.disabled = m === "off";
      paintModePill(m);
    };
    const save = async () => {
      const m = !on.checked ? "off" : uc.checked ? "maintenance" : "live";
      if (m !== "live" && !confirm(m === "off" ? "Isključiti stranicu za sve posjetitelje?" : "Prikazati posjetiteljima stranicu „U izradi”?")) {
        on.checked = siteMode(st) !== "off"; uc.checked = siteMode(st) === "maintenance"; return;
      }
      st.site_mode = m; paint(m);
      try { await saveSettingsPart(["site_mode"], [], st); toast(m === "live" ? "Stranica je opet online." : m === "maintenance" ? "Uključen način „U izradi”." : "Stranica je isključena."); }
      catch (e) { toast("Greška: " + errText(e), true); }
    };
    on.addEventListener("change", () => { if (!on.checked) uc.checked = false; save(); });
    uc.addEventListener("change", save);
    const msgHr = h("textarea", { rows: 2, placeholder: "U izradi smo. Uskoro se vraćamo s novom stranicom." }); msgHr.value = st.maintenance_hr || "";
    const msgEn = h("textarea", { rows: 2, placeholder: "We're working on something new. Be back soon." }); msgEn.value = st.maintenance_en || "";
    const saveMsg = async () => {
      st.maintenance_hr = msgHr.value.trim(); st.maintenance_en = msgEn.value.trim();
      try { await saveSettingsPart(["maintenance_hr", "maintenance_en"], [], st); toast("Poruka spremljena."); } catch (e) { toast("Greška: " + errText(e), true); }
    };
    msgHr.addEventListener("change", saveMsg); msgEn.addEventListener("change", saveMsg);
    paint(mode);
    return h("div", { class: "box mode-box", "data-noauto": "" },
      h("div", { class: "section-title" }, h("h2", { text: "Stanje stranice" }),
        h("a", { class: "btn btn-sm", href: "../index.html?preview=1", target: "_blank", rel: "noopener", text: "Pogledaj kao admin ↗", title: "Ti vidiš pravu stranicu i kad je isključena" })),
      h("div", { class: "mode-switches" },
        h("label", { class: "switch" }, on, h("span", { class: "track" }), "Stranica online"),
        h("label", { class: "switch" }, uc, h("span", { class: "track" }), "Under construction (U izradi)")),
      state,
      h("details", { class: "mode-more" }, h("summary", { text: "Poruka na stranici „U izradi”" }),
        h("div", { class: "row", style: "margin-top:12px" },
          h("label", null, "Hrvatski", msgHr), h("label", null, "Engleski", msgEn)),
        h("p", { class: "hint", text: "Prazno = zadani tekst. Linkovi za klijente (/s/…), /upload i politika privatnosti rade i kad je stranica isključena ili u izradi." })));
  }

  /* =========================================================
     OBAVIJESTI – zvono (novi briefovi, poruke, datoteke, klijenti)
     ========================================================= */
  const SEEN_KEY = "redo-admin-seen";
  const lsGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const weekAgo = () => new Date(Date.now() - 7 * 864e5).toISOString();
  const since = (tab) => lsGet(SEEN_KEY, {})[tab] || weekAgo();
  function markSeen(tab) { const s = lsGet(SEEN_KEY, {}); s[tab] = new Date().toISOString(); lsSet(SEEN_KEY, s); notifs = notifs.filter((n) => n.tab !== tab || tab === "briefs"); paintBell(); }
  const plural = (n, one, few, many) => { const d = n % 10, dd = n % 100; return n + " " + (d === 1 && dd !== 11 ? one : d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? few : many); };
  const ago = (iso) => {
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 60) return "upravo"; if (s < 3600) return "prije " + Math.floor(s / 60) + " min";
    if (s < 86400) return "prije " + Math.floor(s / 3600) + " h";
    if (s < 7 * 86400) return "prije " + plural(Math.floor(s / 86400), "dan", "dana", "dana");
    return new Date(iso).toLocaleDateString("hr-HR");
  };
  let notifs = [], notifSettings = null, filesCache = { t: 0, list: [] };
  async function fetchNotifs() {
    const out = [];
    const safe = async (p) => { try { return await p; } catch (e) { return []; } };
    const [br, ms, fb, sh] = await Promise.all([
      safe(q(sb.from("briefs").select("id,name,company,services,created_at").eq("read", false).order("created_at", { ascending: false }).limit(30))),
      safe(q(sb.from("contact_messages").select("id,name,service,created_at").gt("created_at", since("messages")).order("created_at", { ascending: false }).limit(30))),
      safe(q(sb.from("share_feedback").select("share_id,kind,author,body,created_at,resolved").gt("created_at", since("shares")).in("kind", ["comment", "approve"]).order("created_at", { ascending: false }).limit(40))),
      safe(q(sb.from("shares").select("id,title,client")))
    ]);
    br.forEach((b) => out.push({ tab: "briefs", kind: "brief", title: "Novi brief: " + (b.company || b.name || "klijent"), sub: b.services || "", time: b.created_at }));
    ms.forEach((m) => out.push({ tab: "messages", kind: "msg", title: "Nova poruka: " + (m.name || ""), sub: m.service || "", time: m.created_at }));
    const shareName = (id) => { const s = sh.find((x) => x.id === id) || {}; return s.client || s.title || "dijeljenje"; };
    fb.filter((f) => f.kind === "approve" || !f.resolved).forEach((f) => out.push({
      tab: "shares", kind: f.kind === "approve" ? "ok" : "comment",
      title: f.kind === "approve" ? "Odobreno: " + shareName(f.share_id) : "Komentar (" + shareName(f.share_id) + ")",
      sub: (f.author ? f.author + ": " : "") + (f.body || "").slice(0, 80), time: f.created_at }));
    // datoteke s /upload (Google Drive) – najviše jednom u 5 minuta
    try {
      if (!notifSettings) notifSettings = await loadPage("settings");
      if (notifSettings.upload_url) {
        if (Date.now() - filesCache.t > 5 * 60e3) {
          const res = await driveApi(notifSettings.upload_url, { action: "list" });
          filesCache = { t: Date.now(), list: res.folders || [] };
        }
        filesCache.list.filter((d) => d.created && d.created > since("files")).forEach((d) =>
          out.push({ tab: "files", kind: "file", title: "Nove datoteke: " + d.name.replace(/^\d{4}-\d\d-\d\d \d\d\.\d\d – /, ""), sub: plural(d.files.length, "datoteka", "datoteke", "datoteka"), time: d.created }));
      }
    } catch (e) { /* Drive nije dostupan – preskoči */ }
    out.sort((a, b) => (b.time || "").localeCompare(a.time || ""));
    return out;
  }
  const bell = $("#bell"), bellN = $("#bell-n"), notifPanel = $("#notif-panel");
  function paintBell() {
    const n = notifs.length;
    bellN.textContent = n > 99 ? "99+" : String(n);
    bellN.hidden = !n;
    bell.classList.toggle("has-new", !!n);
    bell.setAttribute("aria-label", n ? "Obavijesti – " + n + " novo" : "Obavijesti");
    document.title = (n ? "(" + n + ") " : "") + "Admin - Agency Redo";
    if (!notifPanel.hidden) renderNotifPanel();
  }
  const N_ICON = { brief: "✦", msg: "✉", file: "⇪", comment: "💬", ok: "✓" };
  function renderNotifPanel() {
    notifPanel.textContent = "";
    notifPanel.append(h("div", { class: "np-head" }, h("b", { text: "Obavijesti" }),
      notifs.length ? h("button", { class: "link", type: "button", text: "Označi sve kao viđeno", onclick: () => {
        ["messages", "files", "shares"].forEach((t) => { const s = lsGet(SEEN_KEY, {}); s[t] = new Date().toISOString(); lsSet(SEEN_KEY, s); });
        notifs = notifs.filter((x) => x.tab === "briefs"); paintBell();
      } }) : null));
    if (!notifs.length) { notifPanel.append(h("p", { class: "np-empty", text: "Sve je pregledano. Nema novih obavijesti." })); return; }
    notifPanel.append(h("div", { class: "np-list" }, notifs.slice(0, 40).map((n) =>
      h("button", { class: "np-item k-" + n.kind, type: "button", onclick: () => { toggleNotif(false); go(n.tab); } },
        h("span", { class: "np-ic", text: N_ICON[n.kind] || "•" }),
        h("span", { class: "np-txt" }, h("b", { text: n.title }), n.sub ? h("span", { text: n.sub }) : null),
        h("span", { class: "np-time", text: n.time ? ago(n.time) : "" })))));
  }
  function toggleNotif(open) {
    notifPanel.hidden = !open;
    bell.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) renderNotifPanel();
  }
  bell.addEventListener("click", (e) => { e.stopPropagation(); toggleNotif(notifPanel.hidden); });
  document.addEventListener("click", (e) => { if (!notifPanel.hidden && !notifPanel.contains(e.target)) toggleNotif(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !notifPanel.hidden) toggleNotif(false); });
  async function refreshNotifs(announce) {
    try { notifs = await fetchNotifs(); } catch (e) { return; }
    paintBell();
    if (announce && notifs.length) {
      const c = (t) => notifs.filter((n) => n.tab === t).length;
      const parts = [];
      if (c("briefs")) parts.push(plural(c("briefs"), "novi brief", "nova briefa", "novih briefova"));
      if (c("messages")) parts.push(plural(c("messages"), "nova poruka", "nove poruke", "novih poruka"));
      if (c("files")) parts.push(plural(c("files"), "novo slanje datoteka", "nova slanja datoteka", "novih slanja datoteka"));
      if (c("shares")) parts.push(plural(c("shares"), "novi odgovor klijenta", "nova odgovora klijenata", "novih odgovora klijenata"));
      toast("Imaš " + parts.join(", ").replace(/, ([^,]*)$/, " i $1") + ". Klikni zvono 🔔");
    }
  }
  let notifTimer = null;
  function startNotifs() {
    refreshNotifs(true);
    clearInterval(notifTimer);
    notifTimer = setInterval(() => { if (!document.hidden) refreshNotifs(false); }, 60e3);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) refreshNotifs(false); });
    loadPage("settings").then((st) => paintModePill(siteMode(st))).catch(() => {});
    const pill = $("#site-pill"); if (pill) pill.onclick = () => go("overview");
  }

  /* =========================================================
     PREGLED (početna admina)
     ========================================================= */
  views.overview = async function () {
    const st = await loadPage("settings");
    notifSettings = st;
    const safe = async (p) => { try { return await p; } catch (e) { return []; } };
    const [projects, briefs, msgs, fb, shares] = await Promise.all([
      safe(q(sb.from("projects").select("id,title,published,created_at").order("created_at", { ascending: false }))),
      safe(q(sb.from("briefs").select("id,name,company,read,created_at").order("created_at", { ascending: false }).limit(10))),
      safe(q(sb.from("contact_messages").select("id,name,created_at").order("created_at", { ascending: false }).limit(10))),
      safe(q(sb.from("share_feedback").select("share_id,kind,author,body,created_at,resolved").neq("kind", "select").order("created_at", { ascending: false }).limit(10))),
      safe(q(sb.from("shares").select("id,title,client,approved_at,enabled,expires_at")))
    ]);
    const hour = new Date().getHours();
    const hello = hour < 11 ? "Dobro jutro" : hour < 18 ? "Dobar dan" : "Dobra večer";
    const count = (t) => notifs.filter((n) => n.tab === t).length;
    const tile = (tab, label, big, sub, isNew) => h("button", { class: "tile" + (isNew ? " is-new" : ""), type: "button", onclick: () => go(tab) },
      h("span", { class: "tile-label", text: label }), h("span", { class: "tile-big", text: String(big) }),
      h("span", { class: "tile-sub", text: sub }), h("span", { class: "tile-go", "aria-hidden": "true", text: "→" }));
    const frozen = projects.filter((p) => !p.published).length;
    const unread = briefs.filter((b) => !b.read).length;
    const activeShares = shares.filter((s) => s.enabled !== false && (!s.expires_at || new Date(s.expires_at) > new Date())).length;
    const shareName = (id) => { const s = shares.find((x) => x.id === id) || {}; return s.client || s.title || "dijeljenje"; };
    const feed = []
      .concat(briefs.map((b) => ({ tab: "briefs", k: "brief", t: "Brief – " + (b.company || b.name), time: b.created_at })))
      .concat(msgs.map((m) => ({ tab: "messages", k: "msg", t: "Poruka – " + m.name, time: m.created_at })))
      .concat(fb.map((f) => ({ tab: "shares", k: f.kind === "approve" ? "ok" : "comment", t: (f.kind === "approve" ? "Odobreno – " : "Komentar – ") + shareName(f.share_id) + (f.author ? " (" + f.author + ")" : ""), time: f.created_at })))
      .concat(projects.slice(0, 6).map((p) => ({ tab: "projects", k: "proj", t: "Projekt dodan – " + p.title, time: p.created_at })))
      .concat(filesCache.list.slice(0, 6).map((d) => ({ tab: "files", k: "file", t: "Datoteke – " + d.name.replace(/^\d{4}-\d\d-\d\d \d\d\.\d\d – /, ""), time: d.created })))
      .filter((x) => x.time).sort((a, b) => b.time.localeCompare(a.time)).slice(0, 12);
    const copy = async (url, what) => { try { await navigator.clipboard.writeText(url); toast("Kopiran link " + what + ": " + url); } catch (e) { prompt("Kopiraj:", url); } };

    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: hello }),
        h("div", { class: "tools" }, h("span", { class: "hint", text: new Date().toLocaleDateString("hr-HR", { weekday: "long", day: "numeric", month: "long" }) }))),
      h("div", { class: "tiles" },
        tile("briefs", "Briefovi", unread, unread ? "nepročitano" : "sve pročitano", unread > 0),
        tile("messages", "Poruke", count("messages"), count("messages") ? "novo od zadnjeg pregleda" : "nema novih", count("messages") > 0),
        tile("files", "Datoteke", count("files"), count("files") ? "novih slanja" : "nema novih", count("files") > 0),
        tile("shares", "Za klijente", count("shares"), count("shares") ? "novih odgovora" : plural(activeShares, "aktivan link", "aktivna linka", "aktivnih linkova"), count("shares") > 0),
        tile("projects", "Projekti", projects.length, frozen ? plural(frozen, "zamrznut", "zamrznuta", "zamrznutih") : "svi vidljivi", false)),
      h("div", { class: "ov-grid" },
        h("div", { class: "box" },
          h("div", { class: "section-title" }, h("h2", { text: "Zadnja ažuriranja" }), h("button", { class: "btn btn-sm", type: "button", text: "Osvježi", onclick: () => { filesCache.t = 0; refreshNotifs(false).then(refresh); } })),
          feed.length ? h("div", { class: "feed" }, feed.map((f) => h("button", { class: "feed-item k-" + f.k, type: "button", onclick: () => go(f.tab) },
            h("span", { class: "np-ic", text: ({ brief: "✦", msg: "✉", file: "⇪", comment: "💬", ok: "✓", proj: "▦" })[f.k] }),
            h("span", { class: "feed-t", text: f.t }), h("span", { class: "np-time", text: ago(f.time) }))))
            : h("p", { class: "hint", text: "Još nema aktivnosti." })),
        h("div", { class: "stack" },
          siteModeBox(st),
          h("div", { class: "box" },
            h("h2", { text: "Brze radnje" }),
            h("div", { class: "quick" },
              h("button", { class: "btn btn-primary", type: "button", text: "+ Novi projekt", onclick: async () => { await go("projects"); projectEditor(null); } }),
              h("button", { class: "btn", type: "button", text: "+ Dijeljenje s klijentom", onclick: () => go("shares") }),
              h("button", { class: "btn", type: "button", text: "Kopiraj link za brief", onclick: () => copy(location.origin + "/brief.html", "za brief") }),
              h("button", { class: "btn", type: "button", text: "Kopiraj link za slanje datoteka", onclick: () => copy(location.origin + "/upload", "za slanje datoteka") }))))
      )
    );
  };

  /* =========================================================
     BRIEFOVI (brief.html) – pregled + PDF
     ========================================================= */
  function loadScript(src) {
    return new Promise((ok, fail) => {
      if (document.querySelector('script[src="' + src + '"]')) return ok();
      const sc = document.createElement("script");
      sc.src = src; sc.onload = ok; sc.onerror = () => fail(new Error("Ne mogu učitati " + src));
      document.head.appendChild(sc);
    });
  }
  const fmtA = (a) => (Array.isArray(a) ? a.join(", ") : String(a || ""));
  const briefItems = (b) => (b.data && Array.isArray(b.data.items) ? b.data.items : []);
  const briefFile = (b) => "brief-" + String(b.company || b.name || "klijent").toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") +
    "-" + new Date(b.created_at).toISOString().slice(0, 10) + ".pdf";

  // izgled PDF-a: crno-bijelo, kao stranica
  function briefSheet(b) {
    const wrap = h("div", { class: "brief-pdf" });
    wrap.style.cssText = "width:794px;box-sizing:border-box;padding:46px 60px;background:#fff;color:#000;font:13px/1.45 Helvetica,Arial,sans-serif";
    const head = h("div");
    head.style.cssText = "display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #000;padding-bottom:14px;margin-bottom:22px";
    const left = h("div");
    const t1 = h("div", { text: "PROJECT BRIEF" }); t1.style.cssText = "font-size:11px;letter-spacing:.14em;color:#777;margin-bottom:6px";
    const t2 = h("div", { text: b.company || b.name || "" }); t2.style.cssText = "font-size:28px;font-weight:700;line-height:1.05";
    left.append(t1, t2);
    const right = h("div"); right.style.cssText = "text-align:right;font-size:11px;color:#555;line-height:1.5";
    right.append(h("div", { text: "Agency Redo" }), h("div", { text: new Date(b.created_at).toLocaleString("hr-HR") }));
    head.append(left, right);
    wrap.append(head);
    let sec = null;
    briefItems(b).forEach((it) => {
      if (it.section !== sec) {
        sec = it.section;
        const sh = h("div", { text: sec.toUpperCase() });
        sh.style.cssText = "font-size:11px;letter-spacing:.14em;font-weight:700;margin:22px 0 8px;padding-top:10px;border-top:1px solid #ddd";
        wrap.append(sh);
      }
      const row = h("div"); row.style.cssText = "display:flex;gap:18px;padding:6px 0;page-break-inside:avoid";
      const q = h("div", { text: it.q }); q.style.cssText = "flex:0 0 210px;color:#666;font-size:12px";
      const a = h("div", { text: fmtA(it.a) }); a.style.cssText = "flex:1;white-space:pre-wrap;word-break:break-word";
      row.append(q, a); wrap.append(row);
    });
    return wrap;
  }
  async function downloadBriefPdf(b, btn) {
    const old = btn.textContent; btn.disabled = true; btn.textContent = "Pripremam PDF…";
    try {
      await loadScript("https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js");
      const sheet = briefSheet(b);
      const holder = h("div"); holder.style.cssText = "position:absolute;left:0;top:0;width:794px;background:#fff;z-index:-9999;pointer-events:none";
      holder.append(sheet); document.body.append(holder);
      await window.html2pdf().set({
        margin: [8, 0, 10, 0], filename: briefFile(b),
        image: { type: "jpeg", quality: 0.95 },
        html2canvas: { scale: 2, backgroundColor: "#ffffff", scrollX: 0, scrollY: 0 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] }
      }).from(sheet).save();
      holder.remove();
    } catch (e) { toast("PDF nije uspio: " + errText(e), true); }
    btn.disabled = false; btn.textContent = old;
  }

  views.briefs = async function () {
    let rows;
    try { rows = await q(sb.from("briefs").select("*").order("created_at", { ascending: false }).limit(500)); }
    catch (e) {
      view.textContent = "";
      view.append(h("div", { class: "view-head" }, h("h1", { text: "Briefovi" })),
        h("p", { class: "empty", text: "Tablica „briefs” još ne postoji. U Supabaseu (SQL Editor → New query) pokreni datoteku supabase/update-brief.sql pa osvježi ovu stranicu." }));
      return;
    }
    const unread = rows.filter((b) => !b.read).length;
    view.textContent = "";
    view.append(
      h("div", { class: "view-head" }, h("h1", { text: "Briefovi (" + rows.length + ")" + (unread ? " · " + unread + " novo" : "") })),
      rows.length ? h("div", null, rows.map((b) => {
        const body = h("div", { class: "brief-body" });
        let sec = null;
        briefItems(b).forEach((it) => {
          if (it.section !== sec) { sec = it.section; body.append(h("p", { class: "brief-sec", text: sec })); }
          body.append(h("div", { class: "brief-row" }, h("span", { text: it.q }), h("p", { text: fmtA(it.a) })));
        });
        const card = h("details", { class: "msg brief-card" + (b.read ? "" : " is-new") },
          h("summary", null,
            h("div", { class: "msg-top" },
              h("b", { text: (b.company ? b.company + " – " : "") + (b.name || "") }),
              h("span", { text: new Date(b.created_at).toLocaleString("hr-HR") })),
            h("p", { class: "msg-info" }, h("span", { class: "brief-dot", text: b.read ? "" : "Novo" }), b.email || "", b.services ? " · " + b.services : "")),
          body,
          h("div", { class: "media-actions" },
            h("button", { class: "btn btn-sm btn-primary", type: "button", text: "Preuzmi PDF", onclick: (e) => downloadBriefPdf(b, e.currentTarget) }),
            b.email ? h("a", { class: "btn btn-sm", href: "mailto:" + b.email + "?subject=" + encodeURIComponent("Re: vaš brief – Agency Redo"), text: "Odgovori" }) : null,
            h("button", { class: "btn btn-sm", type: "button", text: b.read ? "Označi kao novo" : "Označi kao pročitano", onclick: async () => {
              try { await q(sb.from("briefs").update({ read: !b.read }).eq("id", b.id)); refresh(); } catch (e) { toast("Greška: " + errText(e), true); }
            } }),
            h("button", { class: "btn btn-sm btn-danger", type: "button", text: "Obriši", onclick: async () => {
              if (!confirm("Obrisati brief? Ovo se ne može poništiti.")) return;
              try { await q(sb.from("briefs").delete().eq("id", b.id)); toast("Brief obrisan."); refresh(); }
              catch (e) { toast("Greška: " + errText(e), true); }
            } })
          )
        );
        card.addEventListener("toggle", async () => {
          if (card.open && !b.read) {
            b.read = true; card.classList.remove("is-new"); const dot = card.querySelector(".brief-dot"); if (dot) dot.textContent = "";
            try { await q(sb.from("briefs").update({ read: true }).eq("id", b.id)); } catch (e) {}
          }
        }, { once: false });
        return card;
      })) : h("p", { class: "empty", text: "Još nema briefova. Pošalji klijentu link na brief.html." })
    );
  };
})();
