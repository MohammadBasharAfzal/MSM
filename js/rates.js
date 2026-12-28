/* MSM Design Studio — rate chart tabs + quick estimator (vanilla JS)
   Used on pricing.html. */
(function () {
  'use strict';
  var WA = 'https://wa.me/918282938283';
  /* Google Sheet web app URL, ending in /exec. Steps: _src/google-sheet/Code.gs.
     If it does not answer, estimate requests go to the Formspree inbox instead. */
  var LEADS_URL = 'https://script.google.com/macros/s/AKfycbx6d-mHY1NY-jG37EpDEdlYk7O9S74jqsfQDJVt7tlV4DnEvpcMgnOPROa8-8rk-DxWZQ/exec';

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- tabs (pricing.html) ---------- */
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.rate-tab'));
    function show(key, focus) {
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-tab') === key;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById('panel-' + t.getAttribute('data-tab'));
        if (p) p.hidden = !on;
        if (on && focus) t.focus();
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        show(t.getAttribute('data-tab'));
        history.replaceState(null, '', '#' + t.getAttribute('data-tab'));
      });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); show(tabs[n].getAttribute('data-tab'), true); }
      });
    });
    function fromHash() {
      var m = /^#(?:rates-)?(construction|interior|design|labour)$/.exec(location.hash);
      if (m && tabs.length) show(m[1]);
    }
    fromHash();
    window.addEventListener('hashchange', fromHash);

    /* ---------- estimator ---------- */
    var typeEl = document.getElementById('estType');
    if (!typeEl) return;
    var tierEl = document.getElementById('estTier');
    var areaEl = document.getElementById('estArea');
    var toiletEl = document.getElementById('estToilets');
    var toiletWrap = document.getElementById('estToiletWrap');
    var areaLbl = document.getElementById('estAreaLbl');
    var valEl = document.getElementById('estValue');
    var metaEl = document.getElementById('estMeta');
    var cta = document.getElementById('estCta');

    /* same rates as RATES in _src/google-sheet/Code.gs: change both */
    var DATA = {
      construction: {
        label: 'Construction',
        areaLabel: 'Built-up area (sq ft)',
        tiers: [
          { name: 'Essential', lo: 1800, hi: 1950 },
          { name: 'Signature (Recommended)', lo: 2150, hi: 2350 },
          { name: 'Luxe', lo: 2750, hi: 3200 },
          { name: 'Architect Signature', lo: 3500, hi: null }
        ],
        note: 'Material + labour, RCC residential with a normal foundation. Excludes approvals, soil testing, compound wall, lift and interiors.'
      },
      interior: {
        label: 'Turnkey interiors',
        areaLabel: 'Carpet area (sq ft)',
        tiers: [
          { name: 'Essential', lo: 1400, hi: 1600, bath: 125000 },
          { name: 'Signature (Recommended)', lo: 1800, hi: 2000, bath: 185000 },
          { name: 'Luxe', lo: 2200, hi: 2400, bath: 275000 }
        ],
        note: 'Design, materials, execution and supervision on carpet area. Bathrooms charged separately (starting prices). Civil alterations quoted separately.'
      }
    };

    function inr(n) { return '₹' + Math.round(n).toLocaleString('en-IN'); }

    function fillTiers() {
      var d = DATA[typeEl.value];
      var prev = tierEl.selectedIndex;
      tierEl.innerHTML = '';
      d.tiers.forEach(function (t, i) {
        var o = document.createElement('option');
        o.value = t.name; o.textContent = t.name;
        tierEl.appendChild(o);
      });
      tierEl.selectedIndex = (prev > 0 && prev < d.tiers.length) ? prev : 1;
      areaLbl.textContent = d.areaLabel;
      toiletWrap.hidden = typeEl.value !== 'interior';
    }

    function calc() {
      var d = DATA[typeEl.value];
      var t = d.tiers[tierEl.selectedIndex] || d.tiers[0];
      var area = parseFloat(areaEl.value);
      var lo = t.lo * area, hi = t.hi ? t.hi * area : null;
      var toilets = 0;
      if (typeEl.value === 'interior') {
        toilets = Math.max(0, parseInt(toiletEl.value, 10) || 0);
        lo += toilets * t.bath;
        hi += toilets * t.bath;
      }
      valEl.textContent = hi === null ? 'From ' + inr(lo) : inr(lo) + ' – ' + inr(hi);
      var parts = [area.toLocaleString('en-IN') + ' sq ft × ' + inr(t.lo) + (t.hi ? '–' + inr(t.hi).replace('₹', '') : '+') + ' / sq ft'];
      if (toilets) parts.push(toilets + ' toilet' + (toilets > 1 ? 's' : '') + ' × ' + inr(t.bath) + ' onwards');
      metaEl.textContent = '';
      parts.concat(['GST extra. ' + d.note]).forEach(function (line, i) {
        if (i) metaEl.appendChild(document.createElement('br'));
        metaEl.appendChild(document.createTextNode(line));
      });
      var summary = d.label + ' · ' + t.name.replace(' (Recommended)', '') + ' package · ' +
        area.toLocaleString('en-IN') + ' sq ft' + (toilets ? ' · ' + toilets + ' toilets' : '') +
        ' · approximate range ' + valEl.textContent + ' + GST';
      document.getElementById('estSummary').value = summary;
      cta.href = WA + '?text=' + encodeURIComponent('Hi MSM Design, I used the estimator on your website:\n' + summary + '\nPlease share a detailed quotation.\n\nName: ' + F.estName.value.trim() + '\nPhone: ' + F.estPhone.value.trim());
    }

    typeEl.addEventListener('change', function () { tierEl.selectedIndex = 1; fillTiers(); });

    /* ---------- step 1: contact details, saved on Next. step 2: project, sent on Send ---------- */
    var form = document.getElementById('estimator');
    var step1 = document.getElementById('estStep1'), step2 = document.getElementById('estStep2');
    var result = document.getElementById('estResult'), saved = document.getElementById('estSaved');
    var waBox = document.getElementById('estWa'), byWa = document.getElementById('estByWa');
    var F = {}, counted = false;
    ['estPhone', 'estName', 'estEmail', 'estPin', 'estArea', 'estToilets'].forEach(function (id) { F[id] = document.getElementById(id); });
    document.getElementById('estLead').value = window.crypto && crypto.randomUUID ? crypto.randomUUID()
      : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);

    /* 98765 43210, 098765 43210 and +91 98765 43210 all become 9876543210 */
    function mobile(v) { return /^[\d\s+()-]*$/.test(v) ? v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '') : ''; }
    function whole(el) { return el.checkValidity() && el.value !== ''; }
    /* Code.gs repeats these checks */
    var RULES = {
      estPhone: function (el) { var m = mobile(el.value); return /^[6-9]\d{9}$/.test(m) && !/^(\d)\1{9}$/.test(m); },
      estName: function (el) { return /^[\p{L}\p{M}][\p{L}\p{M} .'’-]{1,59}$/u.test(el.value.trim().replace(/\s+/g, ' ')); },
      estEmail: function (el) { return el.checkValidity() && /^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i.test(el.value.trim()); },
      estPin: function (el) { return /^[1-9]\d{5}$/.test(el.value.trim()); },
      estArea: whole,
      estToilets: function (el) { return typeEl.value !== 'interior' || whole(el); }
    };
    function mark(el) {
      var ok = RULES[el.id](el), err = document.getElementById(el.id + '-err');
      el.closest('.field').classList.toggle('has-err', !ok);
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      el.setAttribute('aria-describedby', err.id);
      err.hidden = ok;
      return ok;
    }
    function valid(ids) {
      var bad = ids.filter(function (id) { return !mark(F[id]); });
      if (bad.length) F[bad[0]].focus();
      return !bad.length;
    }
    Object.keys(F).forEach(function (id) {
      F[id].addEventListener('input', function () { if (F[id].getAttribute('aria-invalid') === 'true') mark(F[id]); });
      F[id].addEventListener('change', function () { if (F[id].value) mark(F[id]); });
    });

    function show(el) {
      [step1, step2, result].forEach(function (s) { s.hidden = s !== el; });
      (el.querySelector('.estimator__step') || el).focus();
    }

    /* the sheet first; the Formspree inbox if the sheet is not set up or does not answer */
    function save(step) {
      document.getElementById('estStepNo').value = step;
      document.getElementById('estSubject').value = step === 1 ? 'Website lead: contact details' : 'Website lead: estimate request';
      var data = new URLSearchParams(new FormData(form));
      data.set('phone', mobile(F.estPhone.value));
      if (step === 1) ['project_type', 'package', 'area_sq_ft', 'toilets', 'details', 'send_to', 'estimate'].forEach(function (k) { data.delete(k); });
      var post = function (url) {
        return fetch(url, { method: 'POST', body: data, headers: { 'Accept': 'application/json' }, keepalive: true })
          .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); });
      };
      return (LEADS_URL ? post(LEADS_URL).then(function (r) { if (!r.ok) throw new Error('not saved'); return r; }) : Promise.reject())
        .catch(function () { return post(form.action).then(function () { return { emailed: false }; }); })
        .then(function (r) {
          if (!counted) document.dispatchEvent(new CustomEvent('msm:lead', { detail: { method: 'estimate', service: typeEl.value } }));
          counted = true;
          return r;
        });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!step1.hidden) {
        if (!valid(['estPhone', 'estName', 'estEmail', 'estPin'])) return;
        byWa.hidden = !waBox.checked;
        if (!waBox.checked) form.elements.send_to.value = 'email';
        save(1).catch(function () {}); /* step 2 sends the contact details again */
        show(step2);
      } else if (!step2.hidden) {
        if (!valid(['estArea', 'estToilets'])) return;
        calc();
        var wa = form.elements.send_to.value === 'whatsapp', email = F.estEmail.value.trim();
        if (wa) window.open(cta.href, '_blank', 'noopener');
        saved.textContent = wa ? 'WhatsApp should open with your estimate. Press send there to start the chat.' : 'Sending to ' + email + '…';
        show(result);
        save(2).then(function (r) {
          if (!wa) saved.textContent = r.emailed ? 'Sent to ' + email + '. Check your spam folder if you cannot see it.' : 'We have your details and will send this estimate to ' + email + '.';
        }).catch(function () {
          if (!wa) saved.textContent = 'Your details did not reach us. Please open this estimate in WhatsApp and send it to us.';
        });
      }
    });
    document.getElementById('estBack').addEventListener('click', function () { show(step1); });
    document.getElementById('estEdit').addEventListener('click', function () { show(step2); });

    /* pricing.html?type=interior opens the estimator on interiors */
    if (new URLSearchParams(location.search).get('type') === 'interior') typeEl.value = 'interior';
    fillTiers();
  });
})();
