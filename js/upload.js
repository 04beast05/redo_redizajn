/* =========================================================
   AGENCY REDO – SLANJE DATOTEKA (upload.html → /upload)
   Stranica nije nigdje povezana na webu – link šalješ klijentu.
   Datoteke idu u tvoju Google Drive mapu preko Google Apps Scripta
   (vidi google-apps-script/upload.gs i upute u njemu).
   ========================================================= */

// URL Google Apps Scripta postavljaš u adminu → Datoteke (sprema se u Supabase).
// Ako želiš, možeš ga upisati i ovdje – onda ima prednost.
const UPLOAD_URL_FIXED = "";

(function () {
  "use strict";
  const form = document.getElementById("upload-form");
  if (!form) return;

  const $ = (s, c) => (c || document).querySelector(s);
  const input = $("#u-files"), drop = $("#drop"), list = $("#up-list");
  const statusEl = $("#upload-status"), totalEl = $("#up-total");
  const sendBtn = $("#upload-send"), label = $("#upload-label");
  const MAX = 5 * 1024 * 1024 * 1024; // 5 GB po datoteci
  const MAX_FILES = 50;
  const CHUNK = 4 * 1024 * 1024; // za rezervni način slanja (preko skripte)
  let files = [];
  let UPLOAD_URL = UPLOAD_URL_FIXED;
  const cfg = window.REDO_CONFIG || {};
  const urlReady = UPLOAD_URL ? Promise.resolve() : (async () => {
    try {
      if (!cfg.supabaseUrl || !cfg.supabaseKey) return;
      const r = await fetch(cfg.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/page_content?select=data&key=eq.settings", { headers: { apikey: cfg.supabaseKey } });
      const rows = await r.json();
      const u = rows && rows[0] && rows[0].data && rows[0].data.upload_url;
      if (typeof u === "string" && /^https:\/\/script\.google\.com\//.test(u)) UPLOAD_URL = u;
    } catch (e) {}
  })();
  let busy = false;
  let viaProxy = false; // ako preglednik ne smije slati izravno, šalje u dijelovima preko skripte

  const T = (s) => (window.REDO_I18N && window.REDO_I18N.lang === "hr" && window.REDO_I18N.tr(s)) || s;
  const setStatus = (m, type) => { statusEl.textContent = m ? T(m) : ""; statusEl.dataset.type = type || ""; };
  const setLabel = (t) => { t = T(t); label.dataset.text = t; label.textContent = t; };
  const size = (b) => b >= 1073741824 ? (b / 1073741824).toFixed(2) + " GB" : b >= 1048576 ? (b / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB";

  /* ---------- odabir datoteka ---------- */
  function add(fl) {
    if (busy) return;
    Array.from(fl || []).forEach((f) => {
      if (files.length >= MAX_FILES) return;
      if (files.some((x) => x.file.name === f.name && x.file.size === f.size)) return;
      files.push({ file: f, state: f.size > MAX ? "big" : f.size === 0 ? "empty" : "ready", pct: 0 });
    });
    render();
  }
  function render() {
    list.textContent = "";
    files.forEach((it, i) => {
      const li = document.createElement("li");
      li.className = "up-item is-" + it.state;
      const name = document.createElement("span"); name.className = "up-name"; name.textContent = it.file.name;
      const meta = document.createElement("span"); meta.className = "up-meta";
      meta.textContent = it.state === "big" ? T("Too large (max 5 GB)") : it.state === "empty" ? T("Empty file") :
        it.state === "done" ? T("Sent") : it.state === "error" ? T("Not sent") :
        it.state === "sending" ? it.pct + "%" : size(it.file.size);
      const bar = document.createElement("i"); bar.className = "up-bar"; bar.style.width = (it.state === "done" ? 100 : it.pct) + "%";
      li.append(name, meta, bar);
      if (!busy && it.state !== "done") {
        const x = document.createElement("button");
        x.type = "button"; x.className = "up-x"; x.setAttribute("aria-label", T("Remove")); x.textContent = "×";
        x.addEventListener("click", () => { files.splice(i, 1); render(); });
        li.appendChild(x);
      }
      it.li = li; it.meta = meta; it.bar = bar;
      list.appendChild(li);
    });
    const ok = files.filter((f) => f.state === "ready" || f.state === "error");
    totalEl.textContent = ok.length ? ok.length + " · " + size(ok.reduce((a, f) => a + f.file.size, 0)) : "";
  }
  function progress(it, pct) {
    it.pct = Math.min(99, Math.round(pct));
    it.meta.textContent = it.pct + "%";
    it.bar.style.width = it.pct + "%";
  }

  form.elements["name"].addEventListener("input", () => {
    $(".field", form).classList.remove("is-error");
    if (!busy) setStatus("");
  });
  input.addEventListener("change", () => { add(input.files); input.value = ""; });
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
  drop.addEventListener("drop", (e) => add(e.dataTransfer && e.dataTransfer.files));
  // da slučajno ispuštena datoteka izvan polja ne otvori novu stranicu
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => e.preventDefault());

  /* ---------- komunikacija sa skriptom ---------- */
  async function api(body) {
    const r = await fetch(UPLOAD_URL, { method: "POST", body: JSON.stringify(body) }); // text/plain → bez CORS predupita
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || "error");
    return j;
  }

  // izravno slanje u Drive u velikim dijelovima (brzo; ako pukne veza, ponovi samo taj dio)
  const DCHUNK = 32 * 1024 * 1024; // višekratnik od 256 KB
  function putPart(url, blob, range, onProg) {
    return new Promise((resolve, reject) => {
      const x = new XMLHttpRequest();
      x.open("PUT", url);
      x.setRequestHeader("Content-Range", range);
      x.upload.onprogress = (e) => { if (e.lengthComputable) onProg(e.loaded); };
      x.onload = () => {
        if (x.status === 308) {
          const r = x.getResponseHeader("Range"); // npr. "bytes=0-33554431"
          resolve({ done: false, next: r ? Number(r.split("-")[1]) + 1 : null });
        } else if (x.status >= 200 && x.status < 300) resolve({ done: true });
        else reject(new Error("HTTP " + x.status));
      };
      x.onerror = () => reject(Object.assign(new Error("network"), { net: true }));
      x.send(blob);
    });
  }
  async function putDirect(url, it) {
    const f = it.file, total = f.size;
    let start = 0, first = true;
    while (start < total) {
      const end = Math.min(total, start + DCHUNK);
      let tries = 0, res;
      for (;;) {
        try {
          res = await putPart(url, f.slice(start, end), `bytes ${start}-${end - 1}/${total}`, (l) => progress(it, ((start + l) / total) * 100));
          break;
        } catch (e) {
          // prvi dio odmah pukne = preglednik ne smije izravno → rezervni način
          if (first && e.net && tries === 0) throw Object.assign(e, { cors: true });
          if (++tries >= 4) throw e;
          await new Promise((r) => setTimeout(r, 2000 * tries));
        }
      }
      first = false;
      if (res.done) return;
      start = res.next != null ? res.next : end;
    }
  }
  // rezervni način: dijelovi od 4 MB preko skripte
  const toB64 = (blob) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] || "");
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
  async function putProxy(url, it) {
    const f = it.file;
    for (let start = 0; start < f.size; start += CHUNK) {
      const end = Math.min(f.size, start + CHUNK);
      const data = await toB64(f.slice(start, end));
      let tries = 0;
      for (;;) {
        try { await api({ action: "chunk", url, start, end, total: f.size, data }); break; }
        catch (e) { if (++tries >= 3) throw e; await new Promise((r) => setTimeout(r, 1500 * tries)); }
      }
      progress(it, (end / f.size) * 100);
    }
  }

  async function sendOne(it, folder) {
    it.state = "sending"; it.pct = 0; render();
    const init = await api({ action: "init", folder, name: it.file.name, type: it.file.type || "application/octet-stream", size: it.file.size, origin: location.origin });
    if (!viaProxy) {
      try { await putDirect(init.url, it); }
      catch (e) {
        if (!e.cors) throw e;
        viaProxy = true; // preglednik ne smije izravno – nastavi preko skripte
        const again = await api({ action: "init", folder, name: it.file.name, type: it.file.type || "application/octet-stream", size: it.file.size, origin: location.origin });
        await putProxy(again.url, it);
      }
    } else {
      await putProxy(init.url, it);
    }
    it.state = "done"; render();
  }

  /* ---------- slanje ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    const name = form.elements["name"].value.trim();
    $(".field", form).classList.toggle("is-error", !name);
    const todo = files.filter((f) => f.state === "ready" || f.state === "error");
    if (!name) { setStatus("Please enter your name.", "error"); form.elements["name"].focus(); return; }
    if (!todo.length) { setStatus("Please add at least one file.", "error"); return; }
    await urlReady;
    if (!UPLOAD_URL) { setStatus("Uploading isn't set up yet. Please email us the files.", "error"); return; }

    busy = true; sendBtn.disabled = true; setLabel("Sending…"); setStatus("Don't close this page until it's done.");
    const d = new Date(), pad = (n) => String(n).padStart(2, "0");
    const folder = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}.${pad(d.getMinutes())} – ${name}`;
    const leave = (ev) => { ev.preventDefault(); ev.returnValue = ""; };
    window.addEventListener("beforeunload", leave);

    // do 3 datoteke istovremeno – brže za puno manjih datoteka
    const queue = todo.slice();
    const worker = async () => {
      for (let it = queue.shift(); it; it = queue.shift()) {
        try { await sendOne(it, folder); }
        catch (err) { it.state = "error"; render(); }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    window.removeEventListener("beforeunload", leave);
    const sent = files.filter((f) => f.state === "done");
    const failed = files.filter((f) => f.state === "error");
    try {
      if (sent.length) await api({ action: "done", folder, name, email: form.elements["email"].value.trim(), note: form.elements["note"].value.trim(), files: sent.map((f) => ({ name: f.file.name, size: f.file.size })) });
    } catch (err) { /* obavijest nije obavezna */ }

    busy = false; sendBtn.disabled = false; setLabel("Send files"); render();
    if (failed.length) { setStatus("Some files weren't sent. Press the button again to retry.", "error"); return; }
    setStatus("");
    $(".brief-step", form).hidden = true;
    $("#upload-nav").hidden = true;
    const done = $("#upload-done"); done.hidden = false; done.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  $("#upload-more").addEventListener("click", () => {
    files = []; render();
    form.elements["note"].value = "";
    $("#upload-done").hidden = true;
    $(".brief-step", form).hidden = false;
    $("#upload-nav").hidden = false;
  });

  setTimeout(() => setLabel("Send files"), 1200);
})();
