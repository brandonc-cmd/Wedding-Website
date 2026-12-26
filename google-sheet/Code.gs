/**
 * Saves answers from the wedding site into this Google Sheet.
 * Setup steps are in README.md.
 * @OnlyCurrentDoc
 */
const ANSWERS = ["Absolutely", "Most likely", "Maybe", "Most likely not", "Absolutely not"];
const HEADINGS = ["Last updated", "Answer", "Name", "Party size", "Email", "Message", "ID"];

// Run this once from the editor. It makes the two tabs.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();

  const answers = book.getSheetByName("Answers") || book.insertSheet("Answers");
  answers.getRange(1, 1, 1, HEADINGS.length).setValues([HEADINGS]).setFontWeight("bold");
  answers.setFrozenRows(1);

  const totals = book.getSheetByName("Totals") || book.insertSheet("Totals");
  totals.clear();
  totals.getRange(1, 1, 1, 3).setValues([["Answer", "Replies", "People"]]).setFontWeight("bold");
  ANSWERS.forEach((answer, i) => {
    const row = i + 2;
    totals.getRange(row, 1).setValue(answer);
    totals.getRange(row, 2).setFormula(`=COUNTIF(Answers!B:B, A${row})`);
    totals.getRange(row, 3).setFormula(`=SUMIF(Answers!B:B, A${row}, Answers!D:D)`);
  });
  totals.getRange(7, 1).setValue("Total");
  totals.getRange(7, 2).setFormula("=SUM(B2:B6)");
  totals.getRange(7, 3).setFormula("=SUM(C2:C6)");
  totals.getRange(7, 1, 1, 3).setFontWeight("bold");
}

// Runs each time someone sends an answer.
function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return reply({ ok: true });            // a spam bot filled the hidden box
  if (!ANSWERS.includes(p.answer) || !/^[a-z0-9]{6,40}$/.test(p.id || "")) {
    return reply({ ok: false, error: "Not a valid answer" });
  }
  const coming = ANSWERS.indexOf(p.answer) < 3;
  const party = coming ? Math.min(20, Math.max(1, parseInt(p.party, 10) || 1)) : 0;
  const row = [new Date(), p.answer, text(p.name, 100), party, text(p.email, 200), text(p.message, 1000), text(p.id, 40)];

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Answers");
    // Someone changing their answer updates their own row instead of adding another
    const count = sheet.getLastRow() - 1;
    const ids = count > 0 ? sheet.getRange(2, 7, count, 1).getDisplayValues().flat() : [];
    const found = ids.indexOf(p.id);
    const target = found >= 0 ? found + 2 : sheet.getLastRow() + 1;
    sheet.getRange(target, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
    return reply({ ok: true });
  } catch (error) {
    return reply({ ok: false, error: String(error) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web app link in a browser shows this, so you can tell it works.
function doGet() {
  return ContentService.createTextOutput("The wedding answers are connected.");
}

// The leading apostrophe makes Sheets treat it as plain text, never a formula.
function text(value, max) {
  const clean = String(value || "").trim().slice(0, max);
  return clean ? "'" + clean : "";
}

function reply(result) {
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
