/* MSM Design Studio: saves website estimate requests to this Google Sheet and
   emails the approximate range. This file is not used by the website build.

   Set up (once, signed in to the studio's Google account):
   1. Create a Google Sheet, then Extensions > Apps Script. Replace the sample code with this file and save.
   2. Choose "setup" in the toolbar and press Run. Allow access when Google asks.
   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
   4. Copy the web app URL (it ends in /exec) into LEADS_URL in js/quote.js.
   After editing this code: Deploy > Manage deployments > Edit > New version. The URL stays the same. */

var STUDIO_EMAIL = 'msmdesignstudiokolkata@gmail.com';
var CONTACT = ['Lead ID', 'Created', 'Updated', 'Name', 'Mobile', 'On WhatsApp', 'Email', 'Pincode', 'Source', 'First visit'];
var PROJECT = ['Status', 'Project', 'Package', 'Area (sq ft)', 'Toilets', 'Details', 'Estimate', 'Asked for it by', 'Estimate emailed', 'WhatsApp link'];
var COLS = CONTACT.concat(PROJECT);

/* same rates as DATA in js/quote.js: change both */
var RATES = {
  construction: { label: 'Building Construction', tiers: {
    'Essential': [1800, 1950], 'Signature (Recommended)': [2150, 2350], 'Luxe': [2750, 3200], 'Architect Signature': [3500, null] } },
  interior: { label: 'Interior Services', tiers: {
    'Essential': [1400, 1600, 125000], 'Signature (Recommended)': [1800, 2000, 185000], 'Luxe': [2200, 2400, 275000] } }
};

function setup() {
  sheet_();
  Logger.log('Ready. Emails left today: ' + MailApp.getRemainingDailyQuota());
}

function doPost(e) {
  try { return reply_(handle_((e && e.parameter) || {})); }
  catch (err) { console.error(err); return reply_({ ok: false }); }
}

function handle_(p) {
  if (p._gotcha) return { ok: true }; /* bot filled the hidden field */
  var c = contact_(p);
  var q = p.step === '2' ? project_(p) : null;
  if (!c || (p.step === '2' && !q) || !allow_('saves', 100, 3600)) return { ok: false };

  var values = {
    'Updated': new Date(), 'Name': c.name, 'Mobile': c.mobile, 'On WhatsApp': c.whatsapp ? 'Yes' : 'No',
    'Email': c.email, 'Pincode': c.pincode, 'Source': text_(p.lead_source, 200), 'First visit': text_(p.first_visit, 200)
  };
  if (q) {
    var msg = 'Hello ' + c.name + ', this is MSM Design Studio. Your approximate estimate: ' + q.summary + '. The final cost is fixed after a site visit.';
    values['Status'] = 'Estimate requested';
    values['Project'] = q.label; values['Package'] = q.pack; values['Area (sq ft)'] = q.area; values['Toilets'] = q.toilets;
    values['Details'] = q.details; values['Estimate'] = q.range + ' + GST'; values['Asked for it by'] = q.sendTo;
    values['WhatsApp link'] = 'https://wa.me/91' + c.mobile + '?text=' + encodeURIComponent(msg);
  }
  save_(p.lead_id, values);
  if (!q) return { ok: true };

  var emailed = q.sendTo === 'Email' && emailEstimate_(c, q);
  if (emailed) save_(p.lead_id, { 'Status': 'Estimate emailed', 'Estimate emailed': 'Yes' });
  notifyStudio_(c, q, emailed);
  return { ok: true, emailed: emailed };
}

/* ---------- checks (the browser runs the same ones, but anyone can post here) ---------- */
function contact_(p) {
  var mobile = String(p.phone || '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  var c = {
    name: String(p.name || '').trim().replace(/\s+/g, ' '), mobile: mobile, whatsapp: p.whatsapp === 'Yes',
    email: String(p.email || '').trim().toLowerCase(), pincode: String(p.pincode || '').trim()
  };
  var ok = /^[\w-]{16,64}$/.test(p.lead_id || '') &&
    /^[\p{L}\p{M}][\p{L}\p{M} .'’-]{1,59}$/u.test(c.name) &&
    /^[6-9]\d{9}$/.test(c.mobile) && !/^(\d)\1{9}$/.test(c.mobile) &&
    c.email.length <= 100 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/.test(c.email) &&
    /^[1-9]\d{5}$/.test(c.pincode);
  return ok ? c : null;
}

function project_(p) {
  var type = Object.prototype.hasOwnProperty.call(RATES, p.project_type) && RATES[p.project_type];
  var rate = type && Object.prototype.hasOwnProperty.call(type.tiers, p.package) && type.tiers[p.package];
  var area = Number(p.area_sq_ft), toilets = p.project_type === 'interior' ? Number(p.toilets) : 0;
  if (!rate || !(area >= 100 && area <= 100000) || area % 1 || !(toilets >= 0 && toilets <= 20) || toilets % 1) return null;
  var bath = toilets * (rate[2] || 0);
  var range = rate[1] ? inr_(rate[0] * area + bath) + ' – ' + inr_(rate[1] * area + bath) : 'From ' + inr_(rate[0] * area);
  var pack = p.package.replace(' (Recommended)', '');
  return {
    label: type.label, pack: pack, area: area, toilets: p.project_type === 'interior' ? toilets : '', range: range,
    details: text_(p.details, 500), sendTo: p.send_to === 'whatsapp' ? 'WhatsApp' : 'Email',
    summary: type.label + ', ' + pack + ' package, ' + group_(area) + ' sq ft' + (toilets ? ', ' + toilets + (toilets > 1 ? ' toilets' : ' toilet') : '') + ': ' + range + ' + GST'
  };
}

function text_(v, max) { return String(v || '').trim().slice(0, max); }
function group_(n) { return String(n).replace(/(\d)(?=(\d\d)+\d$)/g, '$1,'); }
function inr_(n) { return '₹' + group_(Math.round(n)); }

/* true until the limit is reached within the current time window */
function allow_(key, limit, seconds) {
  key += ':' + Math.floor(Date.now() / (seconds * 1000));
  var cache = CacheService.getScriptCache(), n = Number(cache.get(key)) || 0;
  if (n >= limit) return false;
  cache.put(key, String(n + 1), seconds);
  return true;
}

/* ---------- sheet ---------- */
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var s = ss.getSheetByName('Leads') || ss.insertSheet('Leads');
  if (!s.getLastRow()) { s.appendRow(COLS); s.setFrozenRows(1); }
  return s;
}

/* adds the lead, or fills in only the given columns when the lead ID is already there */
function save_(id, values) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var s = sheet_(), last = s.getLastRow();
    var ids = last > 1 ? s.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
    var at = ids.indexOf(id);
    var row = at < 0 ? COLS.map(function () { return ''; }) : s.getRange(at + 2, 1, 1, COLS.length).getValues()[0];
    if (at < 0) { row[0] = id; row[1] = new Date(); row[COLS.indexOf('Status')] = 'Contact details only'; }
    Object.keys(values).forEach(function (k) { row[COLS.indexOf(k)] = values[k]; });
    /* a leading quote stops typed text from running as a sheet formula */
    row = row.map(function (v) { return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; });
    s.getRange(at < 0 ? last + 1 : at + 2, 1, 1, COLS.length).setValues([row]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
}

/* ---------- email ---------- */
function emailEstimate_(c, q) {
  if (MailApp.getRemainingDailyQuota() < 2 || !allow_('mail:' + c.email, 3, 21600)) return false;
  try {
    MailApp.sendEmail({
      to: c.email, replyTo: STUDIO_EMAIL, name: 'MSM Design Studio',
      subject: 'Your approximate estimate from MSM Design Studio',
      body: 'Hello ' + c.name.replace(/\.(?=\S)/g, '. ') + ',\n\n' +
        'Here is the approximate cost you asked for on msm-design.in.\n\n' +
        'Approximate range: ' + q.range + ' + GST\n' +
        'Project: ' + q.label + '\nPackage: ' + q.pack + '\nArea: ' + group_(q.area) + ' sq ft\n' +
        (q.toilets ? 'Toilets: ' + q.toilets + '\n' : '') +
        '\nThis is an approximate range, not a final quotation. The final cost is fixed in a signed BOQ after a site visit.\n\n' +
        'To book a visit or ask a question, reply to this email or call/WhatsApp +91 82829 38283.\n\n' +
        'MSM Design Studio\n163, Ustad Eneyat Khan Road, Park Street, Kolkata 700017\nhttps://msm-design.in'
    });
    return true;
  } catch (err) { console.error(err); return false; }
}

function notifyStudio_(c, q, emailed) {
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return;
    MailApp.sendEmail({
      to: STUDIO_EMAIL, replyTo: c.email, name: 'MSM website',
      subject: 'New estimate request: ' + c.name,
      body: c.name + '\nMobile: ' + c.mobile + (c.whatsapp ? ' (on WhatsApp)' : '') + '\nEmail: ' + c.email + '\nPincode: ' + c.pincode +
        '\n\n' + q.summary + (q.details ? '\n\nDetails: ' + q.details : '') +
        '\n\nAsked for it by: ' + q.sendTo + (q.sendTo === 'Email' ? (emailed ? ' (sent)' : ' (NOT sent, please send it yourself)') : '') +
        '\n\nThe lead is saved in your Google Sheet.'
    });
  } catch (err) { console.error(err); }
}

function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
