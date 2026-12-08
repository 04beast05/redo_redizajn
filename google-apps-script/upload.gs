/* =========================================================
   AGENCY REDO – primanje datoteka u Google Drive
   (za stranicu agencyredo.com/upload)

   POSTAVLJANJE (jednom, ~5 minuta):
   1. U Google Driveu (račun agencije) napravi mapu, npr. "Redo – od klijenata".
      Otvori je i iz adrese kopiraj ID: drive.google.com/drive/folders/OVAJ_DIO
   2. Idi na script.google.com → New project → obriši sve → zalijepi ovaj kod.
   3. Dolje u FOLDER_ID zalijepi ID mape. Spremi (Ctrl+S).
   4. Gore desno: Deploy → New deployment → kotačić → Web app
        Execute as:      Me
        Who has access:  Anyone
      → Deploy → Authorize access → odaberi račun → Advanced →
        "Go to … (unsafe)" → Allow   (to je tvoja vlastita skripta, normalno je)
   5. Kopiraj "Web app URL" (završava na /exec) i zalijepi ga
      u js/upload.js u red:  const UPLOAD_URL = "…";
   6. Push na GitHub. Gotovo.

   Kad kasnije promijeniš ovaj kod: Deploy → Manage deployments →
   olovka → Version: New version → Deploy (URL ostaje isti).

   Svaki klijent dobije svoju podmapu: "2026-12-04 11.30 – Ime".
   Na mail stiže obavijest s linkom na mapu.
   U adminu (tab "Datoteke") vidiš sve, preuzimaš i brišeš –
   to smije samo prijavljeni admin (provjera preko Supabasea).
   ========================================================= */

const FOLDER_ID = "1rZmLp6Sof3XA1ylIsqPoRXSl-985w9o8";
const NOTIFY = "os.agency.redo@gmail.com";
const MAX_BYTES = 5 * 1024 * 1024 * 1024; // 5 GB po datoteci

// Supabase – samo za provjeru je li netko admin (javni "publishable" ključ, isti kao u js/config.js)
const SUPABASE_URL = "https://ptluyvxorqsvbrmchnwa.supabase.co";
const SUPABASE_KEY = "sb_publishable_izQM6OOlKYnA2y2mQM8aKg_1lB1Amms";

function doGet() { return out({ ok: true }); }

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: "bad request" }); }
  try {
    if (b.action === "init") return out(init(b));
    if (b.action === "chunk") return out(chunk(b));
    if (b.action === "done") return out(done(b));
    if (b.action === "list") { requireAdmin(b.token); return out(list()); }
    if (b.action === "trash") { requireAdmin(b.token); return out(trash(b)); }
    if (b.action === "share_init") { requireAdmin(b.token); return out(shareInit(b)); }
    if (b.action === "share_publish") { requireAdmin(b.token); return out(sharePublish(b)); }
  } catch (x) { return out({ ok: false, error: String(x && x.message || x) }); }
  return out({ ok: false, error: "unknown action" });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function clean(s, n) {
  return String(s || "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n || 150);
}
function subfolder(name) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const root = DriveApp.getFolderById(FOLDER_ID);
    const it = root.getFoldersByName(name);
    return it.hasNext() ? it.next() : root.createFolder(name);
  } finally { lock.releaseLock(); }
}

// 1) otvori "resumable" upload u Driveu i vrati adresu za slanje
function init(b, folderObj) {
  const size = Number(b.size) || 0;
  if (size <= 0 || size > MAX_BYTES) throw new Error("size");
  const folder = folderObj || subfolder(clean(b.folder) || "Upload");
  const headers = {
    Authorization: "Bearer " + ScriptApp.getOAuthToken(),
    "X-Upload-Content-Type": /^[\w.+-]{1,60}\/[\w.+-]{1,80}$/.test(b.type || "") ? b.type : "application/octet-stream",
    "X-Upload-Content-Length": String(size)
  };
  if (/^https:\/\/[\w.-]+$/.test(b.origin || "")) headers.Origin = b.origin; // da preglednik smije slati izravno
  const meta = JSON.stringify({ name: clean(b.name, 200) || "datoteka", parents: [folder.getId()] });
  const start = function (hd) {
    return UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable", {
      method: "post", contentType: "application/json", headers: hd, payload: meta, muteHttpExceptions: true
    });
  };
  // pokušaj redom: (1) sve, (2) bez X-Upload zaglavlja, (3) samo ovlaštenje
  const auth = { Authorization: headers.Authorization };
  const variants = [headers];
  if (headers.Origin) variants.push({ Authorization: headers.Authorization, Origin: headers.Origin });
  variants.push(auth);
  let r, v = 0, errs = [];
  for (v = 0; v < variants.length; v++) {
    r = start(variants[v]);
    if (r.getResponseCode() === 200) break;
    errs.push(r.getResponseCode() + " " + r.getContentText().replace(/\s+/g, " ").slice(0, 160));
  }
  if (r.getResponseCode() !== 200) throw new Error("drive " + errs.join(" | "));
  const h = r.getAllHeaders();
  const url = h.Location || h.location;
  if (!url) throw new Error("no upload url");
  return { ok: true, url: url, v: v, e: errs };
}

// 2) rezervni način: dio datoteke stiže ovdje pa ga skripta prosljeđuje u Drive
function chunk(b) {
  if (!/^https:\/\/www\.googleapis\.com\/upload\/drive\//.test(b.url || "")) throw new Error("bad url");
  const start = Number(b.start), end = Number(b.end), total = Number(b.total);
  const bytes = Utilities.base64Decode(b.data || "");
  if (!(end > start) || bytes.length !== end - start || total > MAX_BYTES) throw new Error("bad chunk");
  const r = UrlFetchApp.fetch(b.url, {
    method: "put",
    contentType: "application/octet-stream",
    headers: { "Content-Range": "bytes " + start + "-" + (end - 1) + "/" + total },
    payload: bytes,
    muteHttpExceptions: true
  });
  const c = r.getResponseCode();
  if (c === 308 || c === 200 || c === 201) return { ok: true, complete: c !== 308 };
  throw new Error("drive " + c);
}

// 3) obavijest na mail
function done(b) {
  const it = DriveApp.getFolderById(FOLDER_ID).getFoldersByName(clean(b.folder));
  const link = it.hasNext() ? it.next().getUrl() : "";
  const files = (b.files || []).slice(0, 100).map(function (f) {
    return "• " + clean(f.name, 200) + " (" + Math.max(1, Math.round((Number(f.size) || 0) / 1048576)) + " MB)";
  }).join("\n");
  const body =
    "Nove datoteke na stranici /upload\n\n" +
    "Od: " + clean(b.name, 120) + "\n" +
    (b.email ? "Email: " + clean(b.email, 160) + "\n" : "") +
    (b.note ? "Poruka: " + String(b.note).slice(0, 2000) + "\n" : "") +
    "\n" + files + "\n\nMapa: " + link;
  const opts = {};
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email || "")) opts.replyTo = b.email;
  MailApp.sendEmail(NOTIFY, "Nove datoteke – " + clean(b.name, 80), body, opts);
  return { ok: true };
}

/* ---------------- ADMIN: popis i brisanje ---------------- */
function requireAdmin(token) {
  if (!token || String(token).length > 4000) throw new Error("unauthorized");
  const cache = CacheService.getScriptCache();
  const ck = "adm_" + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token));
  if (cache.get(ck) === "1") return;
  const r = UrlFetchApp.fetch(SUPABASE_URL + "/rest/v1/rpc/is_admin", {
    method: "post", contentType: "application/json", payload: "{}",
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + token },
    muteHttpExceptions: true
  });
  if (r.getResponseCode() !== 200 || String(r.getContentText()).trim() !== "true") throw new Error("unauthorized");
  cache.put(ck, "1", 300); // 5 min
}

function fileInfo(f) {
  return { id: f.getId(), name: f.getName(), size: f.getSize(), type: f.getMimeType(), created: f.getDateCreated().toISOString(), url: f.getUrl() };
}
function list() {
  const root = DriveApp.getFolderById(FOLDER_ID);
  const folders = [];
  const it = root.getFolders();
  while (it.hasNext()) {
    const d = it.next();
    if (d.isTrashed() || d.getName() === SHARES) continue;
    const files = [];
    const fi = d.getFiles();
    while (fi.hasNext()) { const f = fi.next(); if (!f.isTrashed()) files.push(fileInfo(f)); }
    files.sort(function (a, b) { return a.name.localeCompare(b.name); });
    folders.push({ id: d.getId(), name: d.getName(), created: d.getDateCreated().toISOString(), url: d.getUrl(), files: files });
  }
  folders.sort(function (a, b) { return b.created.localeCompare(a.created); });
  const loose = [];
  const rf = root.getFiles();
  while (rf.hasNext()) { const f = rf.next(); if (!f.isTrashed()) loose.push(fileInfo(f)); }
  if (loose.length) folders.push({ id: "", name: "(bez mape)", created: "", url: root.getUrl(), files: loose });
  return { ok: true, folders: folders, rootUrl: root.getUrl() };
}
// briše samo ono što je unutar glavne mape (ide u Drive smeće – 30 dana se može vratiti)
function insideRoot(item) {
  let level = [item];
  for (let depth = 0; depth < 5 && level.length; depth++) {
    const next = [];
    level.forEach(function (x) {
      const p = x.getParents();
      while (p.hasNext()) next.push(p.next());
    });
    if (next.some(function (x) { return x.getId() === FOLDER_ID; })) return true;
    level = next;
  }
  return false;
}
function trash(b) {
  const item = b.kind === "folder" ? DriveApp.getFolderById(b.id) : DriveApp.getFileById(b.id);
  if (!insideRoot(item)) throw new Error("forbidden");
  item.setTrashed(true);
  return { ok: true };
}

/* ---------------- DIJELJENJE S KLIJENTOM (samo admin) ---------------- */
const SHARES = "Dijeljenja"; // podmapa unutar glavne mape
function sharesRoot() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const root = DriveApp.getFolderById(FOLDER_ID);
    const it = root.getFoldersByName(SHARES);
    return it.hasNext() ? it.next() : root.createFolder(SHARES);
  } finally { lock.releaseLock(); }
}
// mapa jednog dijeljenja (svatko s linkom može gledati – zbog prikaza na stranici)
function shareFolder(b) {
  let f = null;
  if (b.folderId) { try { f = DriveApp.getFolderById(b.folderId); if (!insideRoot(f) || f.isTrashed()) f = null; } catch (e) { f = null; } }
  if (!f) {
    f = sharesRoot().createFolder(clean(b.folder) || "Dijeljenje");
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  }
  return f;
}
function shareInit(b) {
  const f = shareFolder(b);
  const r = init(b, f);
  r.folderId = f.getId();
  return r;
}
function sharePublish(b) {
  const file = DriveApp.getFileById(b.id);
  if (!insideRoot(file)) throw new Error("forbidden");
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return { ok: true, id: file.getId(), name: file.getName(), mime: file.getMimeType(), size: file.getSize() };
}

/* =========================================================
   AUTOMATSKO BRISANJE NAKON 30 DANA (politika privatnosti)
   Jednom postavi: gore u alatnoj traci odaberi funkciju
   "installCleanupTrigger" → Run → dopusti pristup.
   Nakon toga se svaku noć (oko 3 h) samo od sebe:
     • TRAJNO brišu slanja s /upload starija od 30 dana
     • TRAJNO brišu mape dijeljenja kojih više nema u adminu
       (admin ih briše 30 dana nakon isteka linka)
     • brišu e-mail obavijesti "Nove datoteke" starije od 30 dana
   ========================================================= */
const KEEP_DAYS = 30;

function installCleanupTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "cleanupOld") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("cleanupOld").timeBased().everyDays(1).atHour(3).create();
  cleanupOld(); // odmah jednom
}

function cleanupOld() {
  const limit = KEEP_DAYS * 24 * 3600 * 1000, now = Date.now();
  const root = DriveApp.getFolderById(FOLDER_ID);
  // 1) slanja s /upload (podmape s datumom)
  const it = root.getFolders();
  while (it.hasNext()) {
    const d = it.next();
    if (d.getName() === SHARES) continue;
    if (now - d.getDateCreated().getTime() > limit) hardDelete(d.getId());
  }
  const rf = root.getFiles();
  while (rf.hasNext()) {
    const f = rf.next();
    if (now - f.getDateCreated().getTime() > limit) hardDelete(f.getId());
  }
  // 2) mape dijeljenja koje više ne postoje u adminu
  const sr = root.getFoldersByName(SHARES);
  if (sr.hasNext()) {
    const si = sr.next().getFolders();
    while (si.hasNext()) {
      const d = si.next();
      if (now - d.getDateCreated().getTime() > 24 * 3600 * 1000 && !shareActive(d.getId())) hardDelete(d.getId());
    }
  }
  // 3) e-mail obavijesti o novim datotekama
  try {
    GmailApp.search('from:me subject:"Nove datoteke" older_than:' + KEEP_DAYS + "d").forEach(function (t) { t.moveToTrash(); });
  } catch (e) { /* Gmail nije dopušten – preskoči */ }
}

// trajno brisanje (ne u smeće)
function hardDelete(id) {
  UrlFetchApp.fetch("https://www.googleapis.com/drive/v3/files/" + encodeURIComponent(id) + "?supportsAllDrives=true", {
    method: "delete",
    headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  });
}

// pita Supabase postoji li još dijeljenje s ovom mapom (ako ne zna – ne briše)
function shareActive(folderId) {
  const r = UrlFetchApp.fetch(SUPABASE_URL + "/rest/v1/rpc/share_folder_active", {
    method: "post", contentType: "application/json",
    payload: JSON.stringify({ p_folder: folderId }),
    headers: { apikey: SUPABASE_KEY },
    muteHttpExceptions: true
  });
  if (r.getResponseCode() !== 200) return true;
  return String(r.getContentText()).trim() === "true";
}

/* =========================================================
   GOOGLE API KLJUČ ZA REPRODUKCIJU VIDEA (za "Za klijente")
   Treba samo ako želiš da klijent komentira video na točnoj sekundi.
   Bez ključa video radi, ali preko Googleovog playera (komentari bez vremena).

   1. console.cloud.google.com (prijavljen kao os.agency.redo@gmail.com)
      → gore "Select a project" → New project → ime "Redo web" → Create
   2. Lijevi izbornik → APIs & Services → Library → "Google Drive API" → Enable
   3. APIs & Services → Credentials → + Create credentials → API key → kopiraj ga
   4. Klikni na novi ključ (Edit) i ograniči ga:
        Application restrictions: Websites →
          https://agencyredo.com/*
          https://www.agencyredo.com/*
          https://redoredizajn.vercel.app/*
        API restrictions: Restrict key → Google Drive API → Save
   5. Admin → Za klijente → "Postavke reprodukcije videa" → zalijepi ključ → Spremi
   ========================================================= */
