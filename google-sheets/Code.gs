/**
 * sarojbc.com project enquiries → Google Sheet
 *
 * Paste this into Extensions → Apps Script of the leads sheet, then:
 *   1. Run setup() once (it builds the Leads and Lists tabs and asks for a
 *      secret; use the same secret in sheets-config.php on the server).
 *   2. Deploy → New deployment → Web app → Execute as: Me,
 *      Who has access: Anyone. Copy the /exec URL into sheets-config.php.
 *
 * contact.php posts every enquiry here as JSON with the secret; anything
 * without the right secret is ignored.
 */

const SHEET = "Leads";
const HEADERS = [
  "Submitted at", "Status", "Name", "Email", "Services", "Budget",
  "Website or social link", "Heard about me", "Project notes",
  "Follow-up date", "Internal notes",
];
const STATUSES = ["New", "Contacted", "Call booked", "Proposal sent", "Won", "Lost", "Spam"];
const SERVICES = ["Website design", "Webflow development", "Website audit", "Branding", "Social media design"];
const BUDGETS = ["Under $2,000", "$2,000 – $5,000", "$5,000 – $10,000", "$10,000+"];
const SOURCES = ["Google search", "LinkedIn", "Instagram", "Upwork", "Fiverr", "A friend or client", "Somewhere else"];

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: "bad json" });
  }
  const secret = props.getProperty("SECRET");
  if (!secret || !data || data.secret !== secret) {
    return reply({ ok: false, error: "forbidden" });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET) || buildLeads_();
    sheet.appendRow([
      new Date(),
      "New",
      clean_(data.name),
      clean_(data.email),
      clean_(data.services),
      clean_(data.budget),
      clean_(data.website),
      clean_(data.source),
      clean_(data.notes),
      "",
      "",
    ]);
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true });
}

// A quick check that the deployment is live: open the /exec URL in a browser.
function doGet() {
  return reply({ ok: true, service: "sarojbc leads" });
}

function setup() {
  const ui = SpreadsheetApp.getUi();
  const answer = ui.prompt(
    "Shared secret",
    "Type a long random secret. Put the same value in sheets-config.php on the server.",
    ui.ButtonSet.OK_CANCEL,
  );
  if (answer.getSelectedButton() !== ui.Button.OK || answer.getResponseText().trim().length < 16) {
    ui.alert("Setup stopped: the secret must be at least 16 characters.");
    return;
  }
  PropertiesService.getScriptProperties().setProperty("SECRET", answer.getResponseText().trim());
  buildLists_();
  buildLeads_();
  ui.alert("Done. Now deploy this script as a web app (see the comment at the top).");
}

function buildLists_() {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName("Lists") || ss.insertSheet("Lists");
  sheet.clear();
  const cols = [["Status", STATUSES], ["Services", SERVICES], ["Budget", BUDGETS], ["Heard about me", SOURCES]];
  cols.forEach(([title, values], i) => {
    sheet.getRange(1, i + 1).setValue(title).setFontWeight("bold");
    sheet.getRange(2, i + 1, values.length, 1).setValues(values.map((v) => [v]));
  });
  sheet.setFrozenRows(1);
  return sheet;
}

function buildLeads_() {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET, 0);
  sheet.getRange(1, 1, 1, HEADERS.length)
    .setValues([HEADERS])
    .setFontWeight("bold")
    .setBackground("#111111")
    .setFontColor("#FFF6E5");
  sheet.setFrozenRows(1);
  const rows = sheet.getMaxRows() - 1;
  sheet.getRange(2, 1, rows, 1).setNumberFormat("yyyy-mm-dd hh:mm");
  sheet.getRange(2, 10, rows, 1).setNumberFormat("yyyy-mm-dd")
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(true).build());
  sheet.getRange(2, 2, rows, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build(),
  );
  const colours = { New: "#FFC83D", Contacted: "#B9B4FF", "Call booked": "#9BE3D3", "Proposal sent": "#FFD7C9", Won: "#1DC9A4", Lost: "#E5E5E5", Spam: "#E5E5E5" };
  const statusRange = sheet.getRange(2, 2, rows, 1);
  sheet.setConditionalFormatRules(
    Object.entries(colours).map(([v, c]) =>
      SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(v).setBackground(c).setRanges([statusRange]).build(),
    ),
  );
  [150, 120, 160, 220, 260, 140, 220, 150, 380, 120, 260].forEach((w, i) => sheet.setColumnWidth(i + 1, w));
  sheet.getRange(2, 9, rows, 1).setWrap(true);
  sheet.getRange(2, 11, rows, 1).setWrap(true);
  if (!sheet.getFilter()) sheet.getRange(1, 1, sheet.getMaxRows(), HEADERS.length).createFilter();
  return sheet;
}

function clean_(value) {
  let text = Array.isArray(value) ? value.join(", ") : String(value == null ? "" : value);
  text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, 5000);
  // Stop a submitted value from running as a formula in the sheet.
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
