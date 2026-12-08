/* =========================================================
   AGENCY REDO – PONUDA ZA KLIJENTA  (/p/<kod>)
   Klijent pregleda ponudu, prihvati je ili odbije.
   Ponude se rade u adminu (Ponude). Nacrti se ovdje ne vide.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("offer");
  if (!root) return;

  const $ = (s) => document.querySelector(s);
  const cfg = window.REDO_CONFIG || {};
  const base = (cfg.supabaseUrl || "").replace(/\/+$/, "");
  const T = (s) => (window.REDO_I18N && window.REDO_I18N.lang === "hr" && window.REDO_I18N.tr(s)) || s;
  const isHr = () => !window.REDO_I18N || window.REDO_I18N.lang === "hr";
  const slug = ((location.pathname.match(/\/p\/([a-z0-9]{8,40})/i) || [])[1] || new URLSearchParams(location.search).get("p") || "").toLowerCase();
  const state = $("#offer-state");
  const say = (m) => { state.hidden = !m; state.textContent = m ? T(m) : ""; };
  const money = (n) => (Number(n) || 0).toLocaleString(isHr() ? "hr-HR" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
  const date = (d) => d ? new Date(d).toLocaleDateString(isHr() ? "hr-HR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  async function rpc(fn, args) {
    const r = await fetch(base + "/rest/v1/rpc/" + fn, {
      method: "POST", headers: { "Content-Type": "application/json", apikey: cfg.supabaseKey }, body: JSON.stringify(args)
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && j.message) || "error");
    return j;
  }

  let O = null;
  function render() {
    const items = (Array.isArray(O.items) ? O.items : []).filter((i) => i && i.name);
    const sub = items.reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
    const disc = sub * (Number(O.discount) || 0) / 100, baseSum = sub - disc, vat = baseSum * (Number(O.vat) || 0) / 100;
    document.title = (O.title || "Ponuda") + " – Agency Redo";
    $("#of-client").textContent = O.client || "";
    $("#of-title").textContent = O.title || "";
    $("#of-meta").textContent = [T("Offer no.") + " " + (O.number || ""), T("Date") + ": " + date(O.created), O.valid_until ? T("Valid until") + ": " + date(O.valid_until) : ""].filter(Boolean).join("   ·   ");
    $("#of-intro").textContent = O.intro || "";
    $("#of-intro").hidden = !O.intro;
    const box = $("#of-items"); box.textContent = "";
    items.forEach((i) => {
      const row = el("div", "of-row"); row.setAttribute("role", "row");
      const name = el("span", "of-name"); name.setAttribute("data-no-i18n", "");
      name.append(el("b", null, i.name)); if (i.desc) name.append(el("small", null, i.desc));
      row.append(name, el("span", "of-n", String(i.qty || 0)), el("span", "of-n", money(i.price)), el("span", "of-n of-sum", money((Number(i.qty) || 0) * (Number(i.price) || 0))));
      box.append(row);
    });
    const tot = $("#of-totals"); tot.textContent = "";
    const line = (k, v, cls) => { const d = el("div", cls); d.append(el("dt", null, k), el("dd", null, v)); tot.append(d); };
    line(T("Subtotal"), money(sub));
    if (Number(O.discount)) line(T("Discount") + " " + O.discount + " %", "− " + money(disc));
    if (Number(O.vat)) line(T("VAT") + " " + O.vat + " %", money(vat));
    line(T("Total"), money(baseSum + vat), "is-total");
    if (!Number(O.vat)) tot.append(el("p", "of-small", T("Not VAT registered.")));
    $("#of-notes").textContent = O.notes || "";
    $("#of-notes-wrap").hidden = !O.notes;
    $("#of-name").placeholder = T("Your name");
    $("#of-note").placeholder = T("Note (optional)");
    paintAnswer();
    $("#offer-doc").hidden = false;
    say("");
  }
  function paintAnswer() {
    const form = $("#of-form"), done = $("#of-done");
    const expired = O.status === "sent" && O.valid_until && new Date(O.valid_until + "T23:59:59") < new Date();
    if (O.status === "sent" && !expired) { form.hidden = false; done.hidden = true; return; }
    form.hidden = true; done.hidden = false;
    done.className = "of-done is-" + (expired ? "expired" : O.status);
    done.textContent = expired ? T("This offer has expired. Contact us for an updated one.")
      : T(O.status === "accepted" ? "This offer was accepted" : "This offer was declined") + (O.accepted_at ? " – " + date(O.accepted_at) : "") + (O.accepted_by ? " (" + O.accepted_by + ")" : "") + ".";
  }
  async function answer(accept) {
    const name = $("#of-name").value.trim(), err = $("#of-err");
    err.textContent = "";
    if (!name) { err.textContent = T("Please enter your name."); $("#of-name").focus(); return; }
    if (!accept && !confirm(T("Decline this offer?"))) return;
    const btns = root.querySelectorAll("#of-form button"); btns.forEach((b) => { b.disabled = true; });
    try {
      const res = await rpc("offer_respond", { p_slug: slug, p_accept: accept, p_name: name, p_note: $("#of-note").value.trim() });
      O.status = res; O.accepted_at = new Date().toISOString(); O.accepted_by = name;
      paintAnswer();
      $("#of-done").textContent = T(accept ? "Thank you! The offer has been accepted. We'll be in touch shortly." : "Thank you for letting us know. The offer has been declined.");
    } catch (e) {
      err.textContent = T(/expired/.test(e.message) ? "This offer has expired. Contact us for an updated one." : "Something went wrong. Please try again.");
      btns.forEach((b) => { b.disabled = false; });
    }
  }
  $("#of-form").addEventListener("submit", (e) => { e.preventDefault(); answer(true); });
  $("#of-decline").addEventListener("click", () => answer(false));
  $("#of-print").addEventListener("click", () => window.print());
  const i18nReady = () => new Promise((res) => { const t0 = Date.now(); (function w() { if (window.REDO_I18N || Date.now() - t0 > 2000) res(); else setTimeout(w, 40); })(); });

  (async () => {
    if (!slug || !base) { say("This offer doesn't exist or is no longer available."); return; }
    try { O = await rpc("offer_get", { p_slug: slug }); }
    catch (e) { await i18nReady(); say("This offer doesn't exist or is no longer available."); return; }
    await i18nReady();
    if (!O || typeof O !== "object") { O = null; say("This offer doesn't exist or is no longer available."); return; }
    render();
  })();
})();
