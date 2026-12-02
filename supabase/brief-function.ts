// =========================================================
// AGENCY REDO – obavijest na mail kad klijent pošalje brief
// Supabase Edge Function "brief" + Resend (https://resend.com)
//
// STATUS: NIJE DOVRŠENO – brief se već sprema u bazu i vidi u
// adminu (Briefovi). Ova funkcija samo šalje obavijest na mail.
//
// Kad budeš htio uključiti:
//  1. resend.com → napravi račun → API Keys → kopiraj ključ (re_...)
//     (za slanje s vlastite adrese u Resendu potvrdi domenu;
//      za probu radi "onboarding@resend.dev")
//  2. Supabase → Edge Functions → Deploy new function → ime: brief
//     → zalijepi ovaj kod → Deploy
//  3. Supabase → Edge Functions → Secrets → dodaj:
//        RESEND_API_KEY = re_...
//  4. Gotovo – stranica već poziva /functions/v1/brief nakon slanja.
//  Ključ NIKAD ne ide u js/config.js.
// =========================================================

const TO = "os.agency.redo@gmail.com";
const FROM = "Agency Redo <onboarding@resend.dev>"; // TODO: zamijeni kad potvrdiš domenu
const ADMIN_URL = "https://redoredizajn.vercel.app/admin/admin.html";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const esc = (s: unknown) =>
  String(s ?? "").slice(0, 400).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405, headers: cors });

  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) {
    // TODO: još nije postavljeno – brief je ionako spremljen u bazi
    return new Response(JSON.stringify({ ok: false, reason: "RESEND_API_KEY not set" }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
  }

  let b: Record<string, string> = {};
  try { b = await req.json(); } catch { return new Response("Bad JSON", { status: 400, headers: cors }); }

  // TODO: zaštita od spama (npr. ograničenje po IP-u) prije puštanja u rad
  const html = `
    <div style="font-family:Arial,sans-serif;font-size:15px;color:#000">
      <p style="font-size:12px;letter-spacing:.12em;color:#777">NOVI BRIEF</p>
      <h2 style="margin:0 0 12px">${esc(b.company || b.name)}</h2>
      <p><b>Ime:</b> ${esc(b.name)}<br><b>Email:</b> ${esc(b.email)}<br><b>Usluge:</b> ${esc(b.services)}</p>
      <p><a href="${ADMIN_URL}" style="color:#000">Otvori admin → Briefovi</a> (tamo je cijeli brief i PDF)</p>
    </div>`;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: b.email || undefined,
      subject: `Novi brief – ${String(b.company || b.name || "klijent").slice(0, 80)}`,
      html,
    }),
  });
  return new Response(JSON.stringify({ ok: r.ok }), { status: r.ok ? 200 : 502, headers: { ...cors, "Content-Type": "application/json" } });
});
