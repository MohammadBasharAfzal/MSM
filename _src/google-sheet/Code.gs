/* MSM Design Studio: saves website estimate requests to this Google Sheet and
   emails the client an estimation PDF in the studio's quotation format.
   This file is not used by the website build.

   Set up (once, signed in to the studio's Google account):
   1. Create a Google Sheet, then Extensions > Apps Script. Replace the sample code with this file and save.
   2. Choose "setup" in the toolbar and press Run. Allow access when Google asks.
   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
   4. Copy the web app URL (it ends in /exec) into LEADS_URL in js/quote.js.
   After editing this code: Deploy > Manage deployments > Edit > New version. The URL stays the same.
   To see the emails first: choose "sendTestEmails" and press Run. Two samples go to STUDIO_EMAIL only. */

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

/* sends one interior and one construction sample to the studio; nothing is saved in the sheet */
function sendTestEmails() {
  var c = { name: 'Sample Client', mobile: '9876543210', whatsapp: true, email: STUDIO_EMAIL, pincode: '700017' };
  [{ project_type: 'interior', package: 'Signature (Recommended)', area_sq_ft: '1000', toilets: '2' },
   { project_type: 'construction', package: 'Essential', area_sq_ft: '2400' }].forEach(function (p) {
    var q = project_(p);
    sendEstimate_(c, q, estimatePdf_(c, q));
  });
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

  var pdf = null;
  try { pdf = estimatePdf_(c, q); } catch (err) { console.error(err); } /* the email still goes, without the PDF */
  var emailed = q.sendTo === 'Email' && emailEstimate_(c, q, pdf);
  if (emailed) save_(p.lead_id, { 'Status': 'Estimate emailed', 'Estimate emailed': pdf ? 'Yes' : 'Yes, without PDF' });
  notifyStudio_(c, q, emailed, pdf);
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
    type: p.project_type, rate: rate, toiletCount: toilets, low: rate[0] * area + bath, high: rate[1] ? rate[1] * area + bath : null,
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
function emailEstimate_(c, q, pdf) {
  if (MailApp.getRemainingDailyQuota() < 2 || !allow_('mail:' + c.email, 3, 21600)) return false;
  try { sendEstimate_(c, q, pdf); return true; }
  catch (err) { console.error(err); return false; }
}

function sendEstimate_(c, q, pdf) {
  var name = c.name.replace(/\.(?=\S)/g, '. ');
  var intro = 'Thank you for your interest in MSM Design Studio. ' + (pdf ? 'Please find attached the estimation for your project.' : 'Here is the estimation for your project.');
  var facts = [['Project', q.label], ['Package', q.pack], [q.type === 'interior' ? 'Carpet area' : 'Built-up area', group_(q.area) + ' sq ft']];
  if (q.toiletCount) facts.push(['Toilets', String(q.toiletCount)]);
  facts.push(['Approximate cost', q.range + ' + GST']);
  var note = 'This is an approximate estimation, not a final quotation. The final cost is fixed in a signed BOQ after a site visit.';
  var next = 'To book a site visit or ask a question, reply to this email or call/WhatsApp ' + SIGN.phone + '.';
  var p = '<p style="margin:0 0 16px">';
  var mail = {
    to: c.email, replyTo: STUDIO_EMAIL, name: 'MSM Design Studio',
    subject: 'Your project estimation from MSM Design Studio',
    body: 'Dear ' + name + ',\n\n' + intro + '\n\n' +
      facts.map(function (f) { return f[0] + ': ' + f[1]; }).join('\n') + '\n\n' + note + '\n\n' + next + '\n\n' +
      'Regards,\n\n' + SIGN.name + '\n' + SIGN.role + ' | MSM Design Studio\nM: ' + SIGN.phone + '\nE: ' + STUDIO_EMAIL + '\nW: ' + SIGN.site + '\nInstagram: https://www.instagram.com/' + SIGN.instagram + '\n' + SIGN.tagline,
    htmlBody: '<div style="max-width:600px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#333333">' +
      p + 'Dear ' + esc_(name) + ',</p>' + p + intro + '</p>' +
      '<table cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin:0 0 16px">' +
      facts.map(function (f, i) {
        var last = i === facts.length - 1, css = 'padding:9px 12px;border:1px solid #cccccc;font-size:14px;' + (last ? 'background:#4b4a4f;color:#ffffff;font-weight:bold' : 'color:#333333');
        return '<tr><td width="38%" style="' + css + '">' + f[0] + '</td><td style="' + css + '">' + esc_(f[1]) + '</td></tr>';
      }).join('') + '</table>' +
      p + note + '</p>' + p + next + '</p>' + p + 'Regards,</p>' + signature_() + '</div>',
    inlineImages: { msmlogo: png_(LOGO_MAIL, 'msm-logo.png') }
  };
  if (pdf) mail.attachments = [pdf];
  MailApp.sendEmail(mail);
}

/* the studio's email signature */
function signature_() {
  var row = function (k, v) { return '<tr><td style="font-size:12px;line-height:1.5;color:#333333;padding-bottom:3px"><b style="color:#1a1a1a">' + k + ':</b> ' + v + '</td></tr>'; };
  var a = function (href, text) { return '<a href="' + href + '" style="color:#333333;text-decoration:none">' + text + '</a>'; };
  return '<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif"><tr>' +
    '<td style="padding-right:20px;border-right:2px solid #1a1a1a;vertical-align:middle"><img src="cid:msmlogo" width="110" alt="MSM Design Studio" style="display:block"></td>' +
    '<td style="padding-left:20px;vertical-align:middle"><table cellpadding="0" cellspacing="0" border="0">' +
    '<tr><td style="font-size:16px;font-weight:bold;color:#1a1a1a;letter-spacing:0.5px;padding-bottom:2px">' + SIGN.name.toUpperCase() + '</td></tr>' +
    '<tr><td style="font-size:12px;color:#555555;letter-spacing:0.5px;padding-bottom:10px">' + SIGN.role.toUpperCase() + ' &nbsp;|&nbsp; MSM DESIGN STUDIO</td></tr>' +
    row('M', a('tel:' + SIGN.phone.replace(/ /g, ''), SIGN.phone)) + row('E', a('mailto:' + STUDIO_EMAIL, STUDIO_EMAIL)) + row('W', a('https://' + SIGN.site, SIGN.site)) +
    row('Instagram', a('https://www.instagram.com/' + SIGN.instagram, '@' + SIGN.instagram)) +
    '<tr><td style="font-size:10px;color:#777777;font-style:italic;padding-top:5px">' + SIGN.tagline + '</td></tr></table></td></tr></table>';
}

function notifyStudio_(c, q, emailed, pdf) {
  try {
    if (MailApp.getRemainingDailyQuota() < 1) return;
    MailApp.sendEmail({
      attachments: pdf ? [pdf] : [],
      to: STUDIO_EMAIL, replyTo: c.email, name: 'MSM website',
      subject: 'New estimate request: ' + c.name,
      body: c.name + '\nMobile: ' + c.mobile + (c.whatsapp ? ' (on WhatsApp)' : '') + '\nEmail: ' + c.email + '\nPincode: ' + c.pincode +
        '\n\n' + q.summary + (q.details ? '\n\nDetails: ' + q.details : '') +
        '\n\nAsked for it by: ' + q.sendTo + (q.sendTo === 'Email' ? (emailed ? (pdf ? ' (sent with the attached PDF)' : ' (sent, but the PDF could not be made)') : ' (NOT sent, please send it yourself)') : '') +
        '\n\nThe lead is saved in your Google Sheet.'
    });
  } catch (err) { console.error(err); }
}

/* ---------- estimation PDF, in the studio's quotation format ---------- */
var GREY = '#acacaa', DARK = '#4b4a4f';

function estimatePdf_(c, q) {
  return Utilities.newBlob(estimateHtml_(c, q, new Date()), 'text/html', 'estimation.html').getAs('application/pdf')
    .setName('MSM Estimation - ' + c.name.replace(/[.’']/g, '') + '.pdf');
}

/* plain tables and inline colours only: Google's PDF maker ignores newer CSS */
function estimateHtml_(c, q, date) {
  var col = ['Essential', 'Signature', 'Luxe'].indexOf(q.pack) + 1; /* 0 = Architect Signature: made to order, no fixed list */
  var spec = SPEC[q.type], interior = q.type === 'interior';
  var money = function (lo, hi) { return group_(lo) + (hi ? ' – ' + group_(hi) : ' onwards') + (hi ? '/-' : ''); };
  var head = '<table class="top"><tr><td><img src="data:image/png;base64,' + LOGO_HEAD + '" width="230" alt="MSM Design Studio"></td>' +
    '<td class="title"><div class="word">ESTIMATION</div><div class="date">' + dateText_(date) + '</div></td></tr></table>';
  var items = '<tr><td><b>' + q.label + ' – ' + q.pack + ' Package</b><br><span class="small">' + PACKS[q.type][q.pack] + '</span></td>' +
    '<td class="mid">' + group_(q.area) + ' sq.ft<br><span class="small">' + (interior ? 'carpet area' : 'built-up area') + '</span></td>' +
    '<td class="mid">' + (q.rate[1] ? group_(q.rate[0]) + ' – ' + group_(q.rate[1]) : 'From ' + group_(q.rate[0])) + ' / sq.ft</td>' +
    '<td class="num">' + money(q.rate[0] * q.area, q.rate[1] && q.rate[1] * q.area) + '</td></tr>';
  if (q.toiletCount) items += '<tr><td><b>Bathroom – ' + q.pack + ' Package</b><br><span class="small">Starting price, for a typical 35–45 sq.ft bathroom. Tiles, sanitaryware, CP fittings, plumbing, waterproofing and labour.</span></td>' +
    '<td class="mid">' + q.toiletCount + (q.toiletCount > 1 ? ' toilets' : ' toilet') + '</td><td class="mid">' + group_(q.rate[2]) + ' / toilet onwards</td>' +
    '<td class="num">' + group_(q.rate[2] * q.toiletCount) + '/-</td></tr>';
  var excluded = spec.excluded.filter(function (x) { return !(q.toiletCount && x === 'Bathroom renovation & waterproofing'); });
  var half = Math.ceil(excluded.length / 2);
  var list = function (a) { return '<ul>' + a.map(function (x) { return '<li>' + esc_(x) + '</li>'; }).join('') + '</ul>'; };

  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
    '@page{size:A4;margin:14mm 14mm 12mm}' +
    '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.45;color:#1a1a1a}' +
    'table{width:100%;border-collapse:collapse}td,th{vertical-align:top;text-align:left}tr{page-break-inside:avoid}' +
    '.top td{vertical-align:middle}.title{width:250px;text-align:right}.word{font-size:31px;line-height:1.1;font-weight:bold;letter-spacing:-0.5px;border-bottom:2px solid #1a1a1a;padding-bottom:5px}' +
    '.date{font-size:11px;font-weight:bold;padding-top:5px}' +
    '.who{margin:26px 0 20px}.who td{width:50%;line-height:1.65}' +
    '.project{font-size:13px;font-weight:bold;margin:0 0 10px}' +
    '.grid{border:2px solid #1a1a1a}.grid td,.grid th{border:1px solid #1a1a1a;padding:8px 9px}' +
    '.grid th{background:' + DARK + ';color:#ffffff;text-align:center}.grid .sec td{background:' + GREY + ';font-weight:bold}' +
    '.grid .sum td{background:' + GREY + ';font-weight:bold;font-size:15px}.mid{text-align:center}.num{text-align:right;white-space:nowrap}' +
    '.tight td,.tight th{padding:5px 9px}.small{font-size:10.5px;color:#444444}' +
    '.gst{text-align:right;font-weight:bold;margin:6px 0 16px}.note{border-left:4px solid ' + DARK + ';background:#f1f1f0;padding:10px 14px;margin:0 0 18px}' +
    '.bar{background:' + GREY + ';font-size:14px;font-weight:bold;padding:5px 10px;margin:0 0 9px}' +
    '.h{text-align:center;margin:20px 0 12px}.h span{font-size:23px;font-weight:bold;letter-spacing:-0.5px;border-bottom:2px solid #1a1a1a;padding:0 10px 3px}' +
    '.break{page-break-before:always}p{margin:0 0 9px}ul,ol{margin:0;padding-left:18px}li{margin-bottom:3px}' +
    '.close{text-align:center;font-weight:bold;margin:20px 0 0}' +
    '</style></head><body>' +
    head +
    '<table class="who"><tr><td><b>Client details:</b><br>' + esc_(c.name) + '<br>Pincode- ' + c.pincode + '<br>Ph- ' + c.mobile.replace(/(\d{5})(\d{5})/, '$1 $2') + '<br>Email id- ' + esc_(c.email) + '</td>' +
    '<td><b>From:</b><br>MSM Design Studio<br>163 Ustad Eneyat Khan Road, Kolkata- 700017<br>Ph- 9073783455 / 8282931344 / 9007621833<br>Email id- ' + STUDIO_EMAIL + '</td></tr></table>' +
    '<div class="project">Project: ' + q.label + ' – ' + group_(q.area) + ' sq.ft</div>' +
    '<table class="grid"><tr><th>Description</th><th width="15%">Measurement</th><th width="18%">Rate</th><th width="24%">Amount</th></tr>' + items +
    '<tr class="sum"><td colspan="3">Approximate Total</td><td class="num">' + money(q.low, q.high) + '</td></tr></table>' +
    '<div class="gst">Exclusive of GST</div>' +
    '<div class="note"><b>This is an approximate estimation, not a final quotation.</b> It is based on the details you entered on ' + SIGN.site + '. The final cost is fixed in a signed BOQ after a site visit, measurement and material selection.</div>' +
    '<div class="bar">' + (interior ? 'WHAT THE RATE COVERS' : 'WHAT THE CONSTRUCTION RATE COVERS') + '</div>' + list(spec.covers) +

    '<div class="break"></div>' + head + '<div style="height:20px"></div>' +
    '<div class="bar">DETAILED MATERIAL DESCRIPTION</div>' +
    (col ? '<p>The following specifications and brands, or approved equivalents, apply to the ' + q.pack + ' Package:</p>' +
      '<table class="grid tight"><tr><th width="32%">Category</th><th>' + q.pack + ' Package</th></tr>' +
      spec.tables.map(function (t) {
        return '<tr class="sec"><td colspan="2">' + t[0] + '</td></tr>' + t[1].map(function (r) { return '<tr><td>' + esc_(r[0]) + '</td><td>' + esc_(r[col]) + '</td></tr>'; }).join('');
      }).join('') + '</table>'
      : '<p>The ' + q.pack + ' Package is made to order, with premium specifications, specialised materials and custom architectural features. The materials and brands are chosen with you and listed in your signed BOQ.</p>') +
    '<div style="height:16px"></div><div class="bar">CHARGED SEPARATELY</div><table><tr><td width="50%">' + list(excluded.slice(0, half)) + '</td><td>' + list(excluded.slice(half)) + '</td></tr></table>' +

    '<div class="break"></div>' + head +
    '<div class="h"><span>Terms &amp; Conditions</span></div>' + TERMS.map(function (t) { return '<p>' + t + '</p>'; }).join('') +
    '<div class="h"><span>Payment Terms</span></div>' +
    '<p><b>1: Payment Schedule (Milestone Basis)</b></p><table class="grid tight" style="margin-bottom:14px"><tr><th>Milestone</th><th width="22%">Share of project cost</th></tr>' +
    spec.stages.map(function (x) { return '<tr><td>' + esc_(x[0]) + '</td><td class="mid">' + x[1] + '%</td></tr>'; }).join('') + '</table>' +
    '<p><b>2: Mode of Payment</b></p><p>All payments must be made directly to the official account of MSM Design Studio. Payments made to any individual, including site engineers, supervisors, or third parties, will not be considered valid. The account details are given in your final quotation. No payment is due on this estimation.</p>' +
    '<p><b>3: Transparency &amp; Record</b></p><p>All transactions made to the official account will be considered official and valid for billing and record purposes.</p>' +
    '<div class="close">Driven by quality, guided by transparency, and committed to timely execution — we look forward to successfully delivering your project.</div>' +
    '</body></html>';
}

function esc_(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function png_(data, name) { return Utilities.newBlob(Utilities.base64Decode(data), 'image/png', name); }
function dateText_(d) {
  var p = Utilities.formatDate(d, 'Asia/Kolkata', 'd MMMM yyyy').split(' '), n = Number(p[0]);
  return n + (n > 10 && n < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th') + ' ' + p[1] + ' ' + p[2];
}

var SIGN = { name: 'Hammad', role: 'Management Head', phone: '+91 82829 38283', site: 'msm-design.in', instagram: 'msm.designstudio', tagline: 'Designing Spaces, Building Dreams' };

var TERMS = [
  'As per the ongoing, unforeseen geopolitical situations, any fluctuation in material or execution costs shall be borne by the client. All such price revisions will be discussed and mutually agreed upon. The client is required to provide timely approval on revised costs; any delay in decision-making may directly impact and extend the project timeline, for which the contractor shall not be held responsible.',
  'Any work requested beyond the scope of the final quotation shall be treated as additional work. Such work will be charged separately over and above the agreed contract value and may also impact the project cost as well as the execution timeline. Details and costing of all additional work will be documented and shared on a separate additional work sheet/page for client approval prior to execution.'
];

/* wording and brands from the rate chart on pricing.html: change both. Columns: Essential, Signature, Luxe */
var PACKS = {
  interior: {
    'Essential': 'Practical, functional and budget-conscious interiors.',
    'Signature': 'Contemporary, well-finished interiors with better hardware, premium laminates and enhanced lighting.',
    'Luxe': 'Bespoke interiors with richer specifications, upgraded hardware and premium lighting.'
  },
  construction: {
    'Essential': 'Functional residential construction with reliable standard materials and basic finishes.',
    'Signature': 'Enhanced material specifications, better finishing and branded electrical and plumbing products.',
    'Luxe': 'Premium construction materials, upgraded fittings, better finishes and architectural detailing.',
    'Architect Signature': 'Custom-designed residence with premium specifications and bespoke architectural features.'
  }
};
var SPEC = {
  interior: {
    covers: [
      'Carpentry and furniture: modular kitchen cabinets, wardrobes and lofts, beds with storage, TV units and other approved fixed furniture',
      'Electrical and lighting: wiring for approved points, switches, sockets and light fittings within the approved schedule',
      'False ceiling: gypsum board ceiling with framework and finishing',
      'Painting: wall preparation, putty, primer and interior emulsion',
      'Professional services: site measurement, 2D layouts, 3D renders, working drawings, material selection and site supervision'
    ],
    tables: [
      ['Finish and design', [
        ['Carpentry carcass', 'Commercial / BWR grade as appropriate', 'Premium BWR / HDHMR', 'Premium BWR / BWP / HDHMR'],
        ['Surface finish', 'Standard laminate', 'Premium laminate', 'Acrylic / Veneer / Selected PU'],
        ['Kitchen', 'Modular / Semi-modular', 'Modular with upgraded fittings', 'Premium modular'],
        ['Wardrobes', 'Laminate finish', 'Premium laminate', 'Acrylic / Veneer options'],
        ['Beds & storage', 'Standard design', 'Custom-designed', 'Bespoke detailing'],
        ['TV & wall units', 'Basic', 'Feature panel detailing', 'Designer wall treatments'],
        ['False ceiling design', 'Simple gypsum', 'Cove and profile lighting', 'Designer ceiling details'],
        ['Lighting design', 'Basic LED fittings', 'Layered lighting', 'Decorative and architectural lighting']
      ]],
      ['Materials and brands', [
        ['Plywood', 'Century Sainik / Greenply MR range', 'Century Club Prime / Greenply Gold range', 'Century Architect / Greenply Platinum range'],
        ['Wet-zone plywood', 'IS 710 BWP', 'IS 710 BWP', 'IS 710 BWP'],
        ['MDF / HDHMR', 'Century / Greenply', 'Century Prowud / Greenply MDF', 'Premium HDHMR / selected designer boards'],
        ['Laminates', 'Century Sainik / standard Merino', 'Merino / Greenlam / Century', 'Royale Touche / Greenlam premium / Merino premium'],
        ['Hardware', 'Ebco / equivalent', 'Hettich / Ebco', 'Hettich / Häfele'],
        ['False ceiling board', 'Saint-Gobain Gyproc', 'Saint-Gobain Gyproc', 'Saint-Gobain Gyproc'],
        ['Lighting', 'Maxx / Crompton / Orion', 'Philips / Havells', 'Philips / Signify / Wipro premium range'],
        ['Electrical wires', 'Finolex / Polycab', 'Polycab / RR Kabel', 'Polycab / Havells'],
        ['Switches', 'Anchor by Panasonic / GM', 'GM / Legrand', 'Legrand / Schneider'],
        ['Interior paint', 'Asian Paints Tractor / Berger Bison', 'Asian Paints Apcolite / Berger Easy Clean', 'Asian Paints Royale / Berger Silk']
      ]]
    ],
    excluded: ['Wall demolition & shifting', 'New masonry & plastering', 'Floor & wall tiling outside bathrooms', 'Marble & granite flooring', 'Bathroom renovation & waterproofing', 'Plumbing alterations outside bathrooms',
      'Structural alterations', 'External doors & windows', 'Loose furniture (sofa, dining, chairs)', 'Appliances, chimney, hob, AC', 'Curtains & blinds', 'Special wall finishes & wallpaper'],
    stages: [['Advance before commencement of work', 40], ['During execution (mid-stage progress)', 30], ['Upon substantial completion of work', 20], ['Upon final completion and handover', 10]]
  },
  construction: {
    covers: [
      'Site preparation, excavation, earthwork, PCC and a normal foundation',
      'RCC columns, beams and slabs, with reinforcement and shuttering',
      'Brick / block masonry, internal and external plastering, and waterproofing',
      'Electrical conduits and wiring, plumbing and drainage, basic sanitaryware and CP fittings',
      'Flooring, doors and windows, staircase and railing, painting, final cleaning and handover'
    ],
    tables: [['Materials and brands', [
      ['Cement', 'UltraTech / ACC', 'UltraTech / Ambuja', 'UltraTech / ACC / Ambuja'],
      ['TMT steel', 'SAIL / Shyam Steel', 'Tata Tiscon / SAIL', 'Tata Tiscon / approved premium grade'],
      ['Sand', 'Approved river sand / M-sand', 'Approved river sand / M-sand', 'Specified graded sand'],
      ['Aggregates', 'Standard approved', 'Graded approved', 'Graded approved'],
      ['Bricks', 'First-class / fly ash', 'First-class / approved AAC', 'Premium AAC / approved masonry'],
      ['Flooring', 'Kajaria / Orientbell', 'Kajaria / Somany', 'Simpolo / Kajaria premium'],
      ['Waterproofing', 'Standard specified system', 'Upgraded system', 'Premium specified system'],
      ['Electrical wire', 'Finolex / Polycab', 'Polycab / RR Kabel', 'Polycab / RR Kabel'],
      ['Switches', 'Anchor / GM', 'GM / Legrand', 'Legrand / Schneider'],
      ['Plumbing pipes', 'Supreme / Astral', 'Ashirvad / Astral', 'Ashirvad / Astral'],
      ['Sanitaryware', 'CERA / Essco', 'Jaquar / CERA', 'Kohler / Artize'],
      ['CP fittings', 'Essco / CERA', 'Jaquar', 'Artize / Grohe'],
      ['Interior paint', 'Asian Paints Tractor / Berger Bison', 'Apcolite / Berger Easy Clean', 'Royale / Berger Silk'],
      ['Exterior paint', 'Standard weather coating', 'Asian Paints Apex / equivalent', 'Apex Ultima / premium equivalent'],
      ['Doors', 'Standard flush doors', 'Branded flush doors', 'Premium engineered / designer doors'],
      ['Windows', 'Standard aluminium', 'Branded aluminium / UPVC', 'Premium UPVC / aluminium systems']
    ]]],
    excluded: ['Land purchase', 'Architectural consultancy fees', 'Structural engineering fees', 'Soil investigation and testing', 'KMC / NKDA / other authority approval fees', 'Pile foundation, if not in BOQ', 'Compound wall and main gate', 'Lift and elevator installation',
      'Modular kitchen, wardrobes and fixed furniture', 'False ceiling and decorative lighting', 'AC and HVAC systems', 'Solar systems', 'Boundary landscaping', 'External utility connections'],
    stages: [['Agreement and mobilisation', 10], ['Foundation and plinth completion', 15], ['Ground floor RCC structure', 15], ['Remaining RCC structure', 20], ['Masonry and plastering', 15], ['Electrical, plumbing and waterproofing', 10], ['Flooring, doors, windows and painting', 10], ['Final handover', 5]]
  }
};

/* logos as base64 PNG: LOGO_HEAD on the PDF, LOGO_MAIL in the email signature */
var LOGO_HEAD = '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';
var LOGO_MAIL = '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';

function reply_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
