/* =========================================================
   AGENCY REDO – DIJELJENJE S KLIJENTOM  (/s/<kod>)
   Galerija + pregled videa s komentarima + odabir + preuzimanje
   + odobravanje. Što klijent smije – biraš u adminu (Za klijente).
   Datoteke su u Google Driveu (mapa "Dijeljenja"), klijent to ne vidi.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("share");
  if (!root) return;

  const $ = (s, c) => (c || document).querySelector(s);
  const cfg = window.REDO_CONFIG || {};
  const base = (cfg.supabaseUrl || "").replace(/\/+$/, "");
  const T = (s) => (window.REDO_I18N && window.REDO_I18N.lang === "hr" && window.REDO_I18N.tr(s)) || s;
  const slug = (location.pathname.match(/\/s\/([a-z0-9-]{6,60})/i) || [])[1] || new URLSearchParams(location.search).get("s") || "";
  const PIN_KEY = "redo-share-pin-" + slug, NAME_KEY = "redo-share-name";
  const ls = { get: (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  let S = null, pin = ls.get(PIN_KEY), apiKey = "", filter = "all", cur = -1;
  const state = $("#share-state");
  const say = (m) => { state.hidden = !m; state.textContent = m ? T(m) : ""; };

  /* ---------- Supabase ---------- */
  async function rpc(fn, args) {
    const r = await fetch(base + "/rest/v1/rpc/" + fn, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: cfg.supabaseKey },
      body: JSON.stringify(args)
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && j.message) || "error");
    return j;
  }
  async function loadKey() {
    try {
      const r = await fetch(base + "/rest/v1/page_content?select=data&key=eq.settings", { headers: { apikey: cfg.supabaseKey } });
      const rows = await r.json();
      const k = rows && rows[0] && rows[0].data && rows[0].data.drive_api_key;
      if (typeof k === "string" && /^[\w-]{20,60}$/.test(k)) apiKey = k;
    } catch (e) {}
  }

  /* ---------- Drive adrese (javne datoteke) ---------- */
  const kind = (m) => /^image\//.test(m) ? "image" : /^video\//.test(m) ? "video" : /^audio\//.test(m) ? "audio" : "file";
  const thumb = (id, w) => "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w" + (w || 900);
  const stream = (id) => "https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(id) + "?alt=media&key=" + apiKey;
  const preview = (id) => "https://drive.google.com/file/d/" + encodeURIComponent(id) + "/preview";
  const download = (id) => "https://drive.usercontent.google.com/download?id=" + encodeURIComponent(id) + "&export=download&confirm=t";
  const size = (b) => !b ? "" : b >= 1073741824 ? (b / 1073741824).toFixed(1) + " GB" : b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";
  const mmss = (t) => { t = Math.max(0, Math.floor(t || 0)); const m = Math.floor(t / 60), s = t % 60; return m + ":" + String(s).padStart(2, "0"); };
  const isHr = () => window.REDO_I18N && window.REDO_I18N.lang === "hr";
  // hrvatska množina: 1 datoteka, 2–4 datoteke, 5+ datoteka
  const plural = (n, en1, enN, hr1, hr2, hr5) => {
    if (!isHr()) return n + " " + (n === 1 ? en1 : enN);
    const d = n % 10, dd = n % 100;
    return n + " " + (d === 1 && dd !== 11 ? hr1 : d >= 2 && d <= 4 && (dd < 12 || dd > 14) ? hr2 : hr5);
  };
  const opt = (k) => !!(S && S.options && S.options[k]);

  /* ---------- učitavanje ---------- */
  async function load() {
    if (!slug || !base) { say("This link doesn't exist or has expired."); return; }
    try {
      S = await rpc("share_get", { p_slug: slug, p_pin: pin });
    } catch (e) {
      if (/pin/.test(e.message)) { showPin(!!pin); return; }
      say("This link doesn't exist or has expired."); return;
    }
    if (!S || !Array.isArray(S.items)) { S = null; say("This link doesn't exist or has expired."); return; }
    if (pin) ls.set(PIN_KEY, pin);
    $("#share-pin").hidden = true;
    say("");
    $("#sv-text").placeholder = T("Write a comment…");
    $("#sd-name").placeholder = T("Name");
    $("#sd-note").placeholder = T("Note (optional)");
    render();
  }
  function showPin(wrong) {
    say("");
    $("#share-pin").hidden = false;
    $("#share-pin-err").textContent = wrong ? T("Wrong code. Try again.") : "";
    $("#share-pin-in").focus();
  }
  $("#share-pin").addEventListener("submit", (e) => { e.preventDefault(); pin = $("#share-pin-in").value.trim(); load(); });

  /* ---------- odabir i komentari ---------- */
  const selected = () => new Set(S.feedback.filter((f) => f.kind === "select").map((f) => f.item_id));
  const commentsOf = (id) => S.feedback.filter((f) => f.kind === "comment" && f.item_id === id);

  function render() {
    document.title = (S.title || "Agency Redo") + " – Agency Redo";
    $("#share-body").hidden = false;
    $("#share-client").textContent = S.client || "";
    $("#share-client").hidden = !S.client;
    $("#share-title").textContent = S.title || "";
    $("#share-msg").textContent = S.message || "";
    $("#share-msg").hidden = !S.message;
    const meta = [plural(S.items.length, "file", "files", "datoteka", "datoteke", "datoteka")];
    if (S.expires_at) meta.push(T("available until") + " " + new Date(S.expires_at).toLocaleDateString("hr-HR"));
    $("#share-meta").textContent = meta.join(" · ");

    const acts = $("#share-actions"); acts.textContent = "";
    if (opt("download") && S.folder) {
      const a = document.createElement("a");
      a.className = "share-btn"; a.target = "_blank"; a.rel = "noopener";
      a.href = "https://drive.google.com/drive/folders/" + encodeURIComponent(S.folder);
      a.textContent = T("Download all");
      acts.appendChild(a);
    }
    $("#share-tabs").hidden = !opt("select");
    grid();
    approveBar();
  }

  function grid() {
    const g = $("#share-grid"); g.textContent = "";
    const sel = selected();
    $("#cnt-all").textContent = S.items.length;
    $("#cnt-sel").textContent = sel.size;
    const list = S.items.filter((it) => filter === "all" || sel.has(it.id));
    if (!list.length) {
      const p = document.createElement("p"); p.className = "share-empty";
      p.textContent = T(filter === "sel" ? "Nothing selected yet – tap the heart on the photos you like." : "No files yet.");
      g.appendChild(p); return;
    }
    list.forEach((it) => {
      const k = kind(it.mime);
      const tile = document.createElement("figure");
      tile.className = "st st-" + k;
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "st-open"; btn.setAttribute("aria-label", it.name);
      if (k === "image" || k === "video") {
        const img = document.createElement("img");
        img.loading = "lazy"; img.alt = ""; img.src = thumb(it.drive_id, 900);
        img.onerror = () => { img.remove(); btn.classList.add("no-thumb"); };
        btn.appendChild(img);
        if (k === "video") { const pl = document.createElement("span"); pl.className = "st-play"; btn.appendChild(pl); }
      } else {
        btn.classList.add("no-thumb");
      }
      const cap = document.createElement("figcaption");
      const nm = document.createElement("span"); nm.className = "st-name"; nm.textContent = it.name; nm.setAttribute("data-no-i18n", "");
      cap.appendChild(nm);
      const n = commentsOf(it.id).length;
      if (n) { const c = document.createElement("span"); c.className = "st-cnt"; c.textContent = plural(n, "comment", "comments", "komentar", "komentara", "komentara"); cap.appendChild(c); }
      if (btn.classList.contains("no-thumb")) { const t = document.createElement("span"); t.className = "st-type"; t.textContent = (it.name.split(".").pop() || "").toUpperCase().slice(0, 5); btn.appendChild(t); }
      btn.addEventListener("click", () => openViewer(S.items.indexOf(it)));
      tile.append(btn, cap);
      if (opt("select")) tile.appendChild(heart(it, sel.has(it.id), "st-heart"));
      g.appendChild(tile);
    });
  }
  document.querySelectorAll("#share-tabs button").forEach((b) => b.addEventListener("click", () => {
    filter = b.dataset.f;
    document.querySelectorAll("#share-tabs button").forEach((x) => x.classList.toggle("is-on", x === b));
    grid();
  }));

  function heart(it, on, cls) {
    const b = document.createElement("button");
    b.type = "button"; b.className = cls + (on ? " is-on" : "");
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", T("Select"));
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>';
    b.addEventListener("click", async (e) => {
      e.stopPropagation();
      const author = await needName();
      if (author == null) return;
      const next = !b.classList.contains("is-on");
      b.classList.toggle("is-on", next);
      try {
        await rpc("share_select", { p_slug: slug, p_pin: pin, p_item: it.id, p_on: next, p_author: author });
        S.feedback = S.feedback.filter((f) => !(f.kind === "select" && f.item_id === it.id));
        if (next) S.feedback.push({ kind: "select", item_id: it.id, author });
        grid();
        if (cur >= 0) sideButtons();
      } catch (err) { b.classList.toggle("is-on", !next); alert(T("Something went wrong. Please try again.")); }
    });
    return b;
  }

  /* ---------- ime (jednom) ---------- */
  function dialog(title, text, withNote, okLabel) {
    return new Promise((resolve) => {
      const d = $("#sd"), f = $("#sd-form"), nm = $("#sd-name"), note = $("#sd-note");
      $("#sd-h").textContent = T(title); $("#sd-p").textContent = T(text);
      $("#sd-ok").textContent = T(okLabel || "Continue");
      nm.value = ls.get(NAME_KEY); note.hidden = !withNote; note.value = "";
      d.hidden = false; setTimeout(() => (nm.value ? (withNote ? note : nm) : nm).focus(), 30);
      const done = (v) => { d.hidden = true; f.onsubmit = null; $("#sd-cancel").onclick = null; resolve(v); };
      f.onsubmit = (e) => { e.preventDefault(); const v = nm.value.trim(); if (!v) return; ls.set(NAME_KEY, v); done({ name: v, note: note.value.trim() }); };
      $("#sd-cancel").onclick = () => done(null);
    });
  }
  async function needName() {
    const n = ls.get(NAME_KEY);
    if (n) return n;
    const r = await dialog("Your name", "So we know who left the feedback.");
    return r ? r.name : null;
  }

  /* ---------- preglednik ---------- */
  const sv = $("#sv"), stage = $("#sv-stage");
  let media = null;
  function openViewer(i) {
    cur = i;
    sv.hidden = false;
    document.body.style.overflow = "hidden";
    show();
  }
  function closeViewer() {
    if (media && media.pause) media.pause();
    stage.textContent = ""; media = null;
    sv.hidden = true; cur = -1;
    document.body.style.overflow = "";
    grid();
  }
  function show() {
    const it = S.items[cur]; if (!it) return;
    const k = kind(it.mime);
    if (media && media.pause) media.pause();
    stage.textContent = ""; media = null;
    if (k === "image") {
      const img = document.createElement("img");
      img.alt = it.name; img.src = thumb(it.drive_id, 2400);
      stage.appendChild(img);
    } else if ((k === "video" || k === "audio") && apiKey) {
      media = document.createElement(k);
      media.controls = true; media.playsInline = true; media.preload = "metadata";
      if (k === "video") media.poster = thumb(it.drive_id, 1600);
      media.src = stream(it.drive_id);
      media.addEventListener("timeupdate", () => { $("#sv-time-v").textContent = mmss(media.currentTime); });
      media.addEventListener("error", () => { // ako ključ ne radi → Googleov preglednik
        const fr = frame(it); stage.textContent = ""; stage.appendChild(fr); media = null; $("#sv-time-wrap").hidden = true;
      });
      stage.appendChild(media);
    } else {
      stage.appendChild(frame(it));
    }
    $("#sv-count").textContent = (cur + 1) + " / " + S.items.length;
    $("#sv-name").textContent = it.name;
    $("#sv-prev").hidden = S.items.length < 2;
    $("#sv-next").hidden = S.items.length < 2;
    sideButtons();
    $("#sv-comments").hidden = !opt("comment") && !commentsOf(it.id).length;
    $("#sv-form").hidden = !opt("comment");
    $("#sv-time-wrap").hidden = !media;
    comments();
  }
  function frame(it) {
    const fr = document.createElement("iframe");
    fr.src = preview(it.drive_id); fr.allow = "autoplay; fullscreen"; fr.title = it.name;
    return fr;
  }
  function sideButtons() {
    const it = S.items[cur], box = $("#sv-btns"); box.textContent = "";
    if (opt("select")) {
      const hb = heart(it, selected().has(it.id), "share-btn sv-heart");
      hb.append(document.createTextNode(" " + T(selected().has(it.id) ? "Selected" : "Select")));
      box.appendChild(hb);
    }
    if (opt("download")) {
      const a = document.createElement("a");
      a.className = "share-btn"; a.href = download(it.drive_id); a.rel = "noopener";
      a.textContent = T("Download") + (it.size ? " · " + size(it.size) : "");
      box.appendChild(a);
    }
  }
  function comments() {
    const it = S.items[cur], ul = $("#sv-list"); ul.textContent = "";
    const list = commentsOf(it.id).slice().sort((a, b) => (a.time_sec ?? -1) - (b.time_sec ?? -1));
    if (!list.length) { const li = document.createElement("li"); li.className = "sv-none"; li.textContent = T("No comments yet."); ul.appendChild(li); }
    list.forEach((c) => {
      const li = document.createElement("li");
      if (c.time_sec != null) {
        const t = document.createElement("button"); t.type = "button"; t.className = "sv-t"; t.textContent = mmss(c.time_sec);
        t.addEventListener("click", () => { if (media) { media.currentTime = Number(c.time_sec); media.play().catch(() => {}); } });
        li.appendChild(t);
      }
      const b = document.createElement("span"); b.className = "sv-b"; b.textContent = c.body; b.setAttribute("data-no-i18n", "");
      const a = document.createElement("span"); a.className = "sv-a"; a.textContent = (c.author || "") + (c.created_at ? " · " + new Date(c.created_at).toLocaleDateString("hr-HR") : ""); a.setAttribute("data-no-i18n", "");
      li.append(b, a); ul.appendChild(li);
    });
  }
  $("#sv-text").addEventListener("focus", () => { if (media && !media.paused) media.pause(); });
  $("#sv-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const it = S.items[cur], txt = $("#sv-text").value.trim();
    if (!txt) return;
    const author = await needName(); if (author == null) return;
    const t = media && $("#sv-time").checked ? Math.round(media.currentTime * 10) / 10 : null;
    const btn = $("#sv-form button"); btn.disabled = true;
    try {
      const id = await rpc("share_comment", { p_slug: slug, p_pin: pin, p_item: it.id, p_time: t, p_body: txt, p_author: author });
      S.feedback.push({ id, kind: "comment", item_id: it.id, time_sec: t, body: txt, author, created_at: new Date().toISOString() });
      $("#sv-text").value = ""; comments();
    } catch (err) { alert(T("Something went wrong. Please try again.")); }
    btn.disabled = false;
  });
  $("#sv-close").addEventListener("click", closeViewer);
  $("#sv-prev").addEventListener("click", () => { cur = (cur - 1 + S.items.length) % S.items.length; show(); });
  $("#sv-next").addEventListener("click", () => { cur = (cur + 1) % S.items.length; show(); });
  document.addEventListener("keydown", (e) => {
    if (sv.hidden || !$("#sd").hidden) return;
    if (/TEXTAREA|INPUT/.test(document.activeElement.tagName)) { if (e.key === "Escape") document.activeElement.blur(); return; }
    if (e.key === "Escape") closeViewer();
    if (e.key === "ArrowLeft") $("#sv-prev").click();
    if (e.key === "ArrowRight") $("#sv-next").click();
  });
  // povlačenje prstom na mobitelu
  let tx = null;
  stage.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (tx == null || media) return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 60) (dx > 0 ? $("#sv-prev") : $("#sv-next")).click();
  });

  /* ---------- odobravanje ---------- */
  function approveBar() {
    const bar = $("#share-approve");
    if (!opt("approve")) { bar.hidden = true; return; }
    bar.hidden = false;
    const btn = $("#approve-btn");
    if (S.approved_at) {
      bar.classList.add("is-done");
      $("#approve-text").textContent = T("Approved") + " · " + (S.approved_by || "") + " · " + new Date(S.approved_at).toLocaleDateString("hr-HR");
      btn.hidden = true;
    } else {
      $("#approve-text").textContent = T("Happy with everything?");
      btn.textContent = T("Approve");
    }
  }
  $("#approve-btn").addEventListener("click", async () => {
    const r = await dialog("Approve", "Confirm that everything is good to go. You can add a note.", true, "Approve");
    if (!r) return;
    try {
      S.approved_at = await rpc("share_approve", { p_slug: slug, p_pin: pin, p_author: r.name, p_note: r.note });
      S.approved_by = r.name;
      approveBar();
    } catch (e) { alert(T("Something went wrong. Please try again.")); }
  });

  // prijevod se primijeni kasnije – osvježi dinamičke tekstove
  setTimeout(() => {
    $("#sv-text").placeholder = T("Write a comment…"); $("#sd-name").placeholder = T("Name"); $("#sd-note").placeholder = T("Note (optional)");
    if (S) render();
  }, 1300);
  Promise.all([loadKey()]).then(load);
})();
