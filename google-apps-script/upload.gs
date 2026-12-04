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

const FOLDER_ID = "OVDJE_ZALIJEPI_ID_MAPE";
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
function init(b) {
  const size = Number(b.size) || 0;
  if (size <= 0 || size > MAX_BYTES) throw new Error("size");
  const folder = subfolder(clean(b.folder) || "Upload");
  const headers = {
    Authorization: "Bearer " + ScriptApp.getOAuthToken(),
    "X-Upload-Content-Type": clean(b.type, 100) || "application/octet-stream",
    "X-Upload-Content-Length": String(size)
  };
  if (/^https:\/\/[\w.-]+$/.test(b.origin || "")) headers.Origin = b.origin; // da preglednik smije slati izravno
  const r = UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true", {
    method: "post",
    contentType: "application/json; charset=UTF-8",
    headers: headers,
    payload: JSON.stringify({ name: clean(b.name, 200) || "datoteka", parents: [folder.getId()] }),
    muteHttpExceptions: true
  });
  if (r.getResponseCode() !== 200) throw new Error("drive " + r.getResponseCode());
  const h = r.getAllHeaders();
  const url = h.Location || h.location;
  if (!url) throw new Error("no upload url");
  return { ok: true, url: url };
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
    if (d.isTrashed()) continue;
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
  const p = item.getParents();
  while (p.hasNext()) {
    const x = p.next();
    if (x.getId() === FOLDER_ID) return true;
    const pp = x.getParents();
    while (pp.hasNext()) if (pp.next().getId() === FOLDER_ID) return true;
  }
  return false;
}
function trash(b) {
  const item = b.kind === "folder" ? DriveApp.getFolderById(b.id) : DriveApp.getFileById(b.id);
  if (!insideRoot(item)) throw new Error("forbidden");
  item.setTrashed(true);
  return { ok: true };
}
