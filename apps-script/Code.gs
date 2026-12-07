/**
 * St. John the Baptist — Communion Minister sign-ups
 * Google Apps Script backend. Every sign-up is one row in the "Signups" tab.
 *
 * Setup: open a blank Google Sheet → Extensions → Apps Script → paste this file →
 * Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone →
 * copy the web-app URL into SHEET_URL in index.html.
 */
const TAB = "Signups";
const HEAD = ["slot", "name", "contact", "svc", "spot", "date", "time", "at", "uid", "token"];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TAB);
  if (!sh) { sh = ss.insertSheet(TAB); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}

function rows_() {
  const values = sheet_().getDataRange().getValues();
  values.shift();
  return values.map(v => Object.fromEntries(HEAD.map((h, i) => [h, v[i]])));
}

const clean_ = (v, max) => String(v == null ? "" : v).slice(0, max);
const out_ = obj => ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);

// Public list never includes contact info or removal tokens.
function list_() {
  return rows_().map(r => ({ slot: r.slot, name: r.name, svc: r.svc, spot: r.spot, date: String(r.date), time: String(r.time), at: String(r.at), uid: r.uid }));
}

function doGet() { return out_({ ok: true, rows: list_() }); }

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: "bad request" }); }
  if (b.action === "list") return out_({ ok: true, rows: list_() });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_();
    const all = rows_();
    const idx = all.findIndex(r => r.slot === b.slot);

    if (b.action === "claim") {
      const name = clean_(b.name, 60).trim();
      if (!b.slot || !name) return out_({ ok: false, error: "missing" });
      if (idx >= 0) return out_({ ok: false, error: "taken" });
      sh.appendRow([clean_(b.slot, 40), name, clean_(b.contact, 80), clean_(b.svc, 30), clean_(b.spot, 4),
        "'" + clean_(b.date, 10), "'" + clean_(b.time, 5), new Date().toISOString(), clean_(b.uid, 40), clean_(b.token, 40)]);
      return out_({ ok: true });
    }

    if (b.action === "remove") {
      if (idx < 0) return out_({ ok: true });
      if (!b.token || all[idx].token !== b.token) return out_({ ok: false, error: "not yours" });
      sh.deleteRow(idx + 2);
      return out_({ ok: true });
    }

    return out_({ ok: false, error: "unknown action" });
  } finally {
    lock.releaseLock();
  }
}
