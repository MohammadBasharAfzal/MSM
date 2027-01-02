/* Builds the static pages from _src/ into the site root. No dependencies.
   Run:  node _src/build.js
   Edit pages in _src/pages, projects and services in _src/content.js,
   the header/footer below. Never edit the generated .html files directly. */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SITE = 'https://msm-design.in';
const V = '20261228d';
const { PROJECTS, SERVICES } = require('./content.js');

global.window = {};
require('../js/gallery-data.js');
const SIZES = {};
Object.values(window.MSM_GALLERIES).forEach(g => g.images.forEach(m => { SIZES[m.path] = [m.w, m.h]; }));

const WA = text => 'https://wa.me/918282938283?text=' + encodeURIComponent(text);
const WA_DEFAULT = WA("Hi MSM Design, I'd like to discuss a project.");
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const EXT = 'target="_blank" rel="noopener noreferrer"';
const read = f => fs.readFileSync(path.join(__dirname, 'pages', f), 'utf8');

/* responsive image from resources/, path without extension */
function img(p, alt, sizes, eager) {
  const full = path.join(ROOT, 'resources', p + '.webp');
  const thumb = path.join(ROOT, 'resources/thumbs', p + '.webp');
  if (!fs.existsSync(full) || !fs.existsSync(thumb)) throw new Error('Missing image: ' + p);
  const s = SIZES[p];
  if (!s) throw new Error('Image not listed in js/gallery-data.js: ' + p);
  /* mid (1000px) is for phones: the thumb is too soft there and the full photo too heavy */
  const mid = fs.existsSync(path.join(ROOT, 'resources/mid', p + '.webp')) ? `/resources/mid/${p}.webp 1000w, ` : '';
  return `<img src="/resources/${p}.webp" srcset="/resources/thumbs/${p}.webp ${s[0]}w, ${mid}/resources/${p}.webp 1600w" sizes="${sizes}" alt="${esc(alt)}" width="${s[0]}" height="${s[1]}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

const NAV = [['Projects', '/projects/'], ['Services', '/services/'], ['Pricing', '/pricing.html'], ['Studio', '/studio/'], ['Contact', '/contact/']];
/* only the characters the site uses, so the font files stay small; page() stops the build if one is missing (★ → ⟷ always come from the system font) */
const GLYPHS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '₹–—·×…’©ä';
const FONTS = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..500&family=Manrope:wght@400..600&display=swap&text=' + encodeURIComponent(GLYPHS);

function header(url) {
  const items = NAV.map(([t, h]) => {
    const cur = url === h ? ' aria-current="page"' : (h !== '/pricing.html' && url.startsWith(h) ? ' aria-current="true"' : '');
    return `        <li><a href="${h}"${cur}>${t}</a></li>`;
  }).join('\n');
  return `<header class="site-header" id="header">
  <div class="container nav">
    <a href="/" class="brand" aria-label="MSM Design Studio home">
      <img src="/MSM_Design_logo.webp" alt="" width="40" height="40">
      <span>MSM <span class="accent">Design</span></span>
    </a>
    <button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="navLinks">
      <span></span><span></span><span></span>
    </button>
    <nav aria-label="Main">
      <ul class="nav-links" id="navLinks">
${items}
        <li><a href="${WA_DEFAULT}" class="btn btn--gold nav-cta" ${EXT}>WhatsApp us</a></li>
      </ul>
    </nav>
  </div>
</header>`;
}

const FOOTER = `<footer class="site-footer">
  <div class="container">
    <div class="footer-top">
      <div class="footer-brand">
        MSM <span class="accent">Design</span>
        <p>Architectural services, building construction, interiors, facades and 3D renders in Kolkata.</p>
      </div>
      <div class="footer-links">
        <div class="footer-col">
          <h2>Explore</h2>
          <a href="/projects/">Projects</a>
          <a href="/pricing.html">Pricing</a>
          <a href="/studio/">Studio</a>
          <a href="/contact/">Contact</a>
        </div>
        <div class="footer-col">
          <h2>Services</h2>
${SERVICES.map(s => `          <a href="/services/${s.slug}/">${esc(s.name)}</a>`).join('\n')}
        </div>
        <div class="footer-col">
          <h2>Contact</h2>
          <a href="tel:+918282938283">+91 82829 38283</a>
          <a href="mailto:msmdesignstudiokolkata@gmail.com">Email us</a>
          <a href="https://wa.me/918282938283" ${EXT}>WhatsApp</a>
          <a href="https://www.instagram.com/msm.designstudio/" ${EXT}>Instagram</a>
          <a href="https://www.youtube.com/@msmdesignstudio" ${EXT}>YouTube</a>
          <a href="https://www.facebook.com/people/MSM-Design-Studio/61582014998999/" ${EXT}>Facebook</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span id="year">2026</span> MSM Design Studio. All rights reserved.</span>
      <span>GSTIN 19ACCFM6357L1ZO</span>
      <span>163, Ustad Eneyat Khan Road, Park Street, Kolkata 700017</span>
    </div>
  </div>
</footer>

<div class="action-bar" role="group" aria-label="Quick contact">
  <a href="tel:+918282938283">Call</a>
  <a href="${WA_DEFAULT}" ${EXT}>WhatsApp</a>
  <a href="/pricing.html#estimator" class="is-primary">Get free quote</a>
</div>`;

const QUOTE = read('_quote.html').trim();
const QUOTE_BUTTON = '<a class="btn btn--gold quote-fab" href="/pricing.html#estimator">Get free quote</a>';
const QUOTE_POPUP = `<dialog class="quote-dialog" id="quoteDialog" aria-labelledby="quoteTitle">
<button type="button" class="quote-close" id="quoteClose" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
${QUOTE}
</dialog>`;

const LIGHTBOX = `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image gallery" hidden>
  <div class="lightbox__bar">
    <span class="lightbox__title" id="lbTitle">Gallery</span>
    <span class="lightbox__count" id="lbCount">1 / 1</span>
  </div>
  <button type="button" class="lb-btn lightbox__close" id="lbClose" aria-label="Close gallery">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
  </button>
  <img class="lightbox__img" id="lbImg" alt="">
  <div class="lightbox__nav">
    <button type="button" class="lb-btn" id="lbPrev" aria-label="Previous image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button type="button" class="lb-btn" id="lbNext" aria-label="Next image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
  </div>
</div>`;

const BUSINESS = {
  '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': SITE + '/#business',
  name: 'MSM Design Studio', description: 'Architecture, interior, facade design and 3D visualization studio in Kolkata.',
  url: SITE + '/', image: SITE + '/resources/share.jpg', logo: SITE + '/MSM_Design_logo.jpeg',
  telephone: '+918282938283', email: 'msmdesignstudiokolkata@gmail.com',
  address: { '@type': 'PostalAddress', streetAddress: '163, Ustad Eneyat Khan Road, Park Street', addressLocality: 'Kolkata', addressRegion: 'WB', postalCode: '700017', addressCountry: 'IN' },
  areaServed: 'Kolkata', legalName: 'MSM DESIGN STUDIO', taxID: '19ACCFM6357L1ZO',
  sameAs: ['https://www.instagram.com/msm.designstudio/', 'https://www.youtube.com/@msmdesignstudio', 'https://www.facebook.com/people/MSM-Design-Studio/61582014998999/'],
  aggregateRating: { '@type': 'AggregateRating', ratingValue: '5.0', reviewCount: '58', bestRating: '5', worstRating: '1' }
};

/* crumbs: [[name, url], ...] without Home */
const crumbData = crumbs => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...crumbs].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u }))
});
const crumbNav = crumbs => `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.slice(0, -1).map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}<li aria-current="page">${esc(crumbs[crumbs.length - 1][0])}</li></ol></nav>`;

const written = [];
function page(o) {
  const ld = [...(o.ld || [])];
  if (o.crumbs) ld.push(crumbData(o.crumbs));
  const share = o.share ? `${SITE}/resources/${o.share}.webp` : `${SITE}/resources/share.jpg`;
  const scripts = ['analytics', ...(o.gallery ? ['gallery-data'] : []), 'main', 'quote', ...(o.rates ? ['rates'] : [])];
  const html = `<!DOCTYPE html>
<!-- Generated by _src/build.js. Edit the files in _src/, then run: node _src/build.js -->
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(o.title)}</title>
${o.noindex ? '<meta name="robots" content="noindex">' : `<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${SITE}${o.url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${SITE}${o.url}">
<meta property="og:site_name" content="MSM Design Studio">
<meta property="og:locale" content="en_IN">
<meta property="og:image" content="${share}">
<meta name="twitter:card" content="summary_large_image">`}
<meta name="theme-color" content="#14110d">
<link rel="icon" type="image/webp" href="/MSM_Design_logo.webp">
${['styles', ...(o.rateCss ? ['rates'] : []), 'pages'].map(f => `<link rel="stylesheet" href="/css/${f}.css?v=${V}">`).join('\n')}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="${FONTS}">
<link rel="stylesheet" href="${FONTS}" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="${FONTS}"></noscript>
${o.head || ''}${ld.map(d => `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${o.cls || 'inner'}">
<a class="skip" href="#main">Skip to content</a>
${header(o.url)}
<main id="main">
${o.body}
</main>
${FOOTER}
${QUOTE_BUTTON}
${o.rates ? '' : QUOTE_POPUP}
${o.gallery ? LIGHTBOX : ''}
${scripts.map(s => `<script src="/js/${s}.js?v=${V}"></script>`).join('\n')}
</body>
</html>
`;
  const missing = [...new Set(html)].filter(c => c > '~' && !'★→⟷'.includes(c) && !GLYPHS.includes(c));
  if (missing.length) throw new Error('Add to GLYPHS: ' + missing.join(' '));
  const out = path.join(ROOT, o.file || path.join(o.url, 'index.html'));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  if (!o.noindex) written.push(o.url);
}

/* ---------- shared blocks ---------- */
const projectCard = (p, big, H = 'h3', eager) => `<a class="pcard${big ? ' pcard--big' : ''}" href="/projects/${p.slug}/">
  <span class="pcard-img">${img(p.cover, p.coverAlt, big ? '(max-width: 760px) 92vw, 700px' : '(max-width: 760px) 92vw, 400px', eager)}</span>
  <span class="pcard-type">${esc(p.type)}</span>
  <${H}>${esc(p.name)}</${H}>
</a>`;
const cta = (title, text, wa) => `<section class="cta-band">
  <div class="container">
    <div><h2>${title}</h2><p>${text}</p></div>
    <div class="cta-actions"><a class="btn btn--dark" href="${WA(wa)}" ${EXT}>WhatsApp us</a><a class="btn btn--line" href="/contact/">Other ways to reach us</a></div>
  </div>
</section>`;
const fill = (s, map) => s.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in map)) throw new Error('Unknown slot ' + k); return map[k]; });
const bySlug = s => { const p = PROJECTS.find(x => x.slug === s); if (!p) throw new Error('No project ' + s); return p; };
const REVIEWS = read('_reviews.html');
const SLIDER = read('_slider.html');

/* ---------- pages ---------- */
page({
  url: '/', file: 'index.html', cls: 'home', gallery: true,
  title: 'MSM Design Studio | Architects & Interior Designers in Kolkata',
  desc: 'Architects and interior designers on Park Street, Kolkata: architectural services, building construction, interior services, facades, 3D renders and scale models.',
  head: `<link rel="preload" as="image" href="/resources/thumbs/hero/apartment-curved-balconies-dusk-phone.webp" media="(max-width: 760px) and (orientation: portrait)" fetchpriority="high">
<link rel="preload" as="image" media="(min-width: 760.1px), (orientation: landscape)" fetchpriority="high" href="/resources/hero/apartment-curved-balconies-dusk.webp" imagesrcset="/resources/thumbs/hero/apartment-curved-balconies-dusk-1100.webp 1100w, /resources/hero/apartment-curved-balconies-dusk.webp 1672w" imagesizes="100vw">
`,
  ld: [BUSINESS],
  body: fill(read('home.html'), {
    WA: WA_DEFAULT, SLIDER, REVIEWS,
    SERVICES: SERVICES.map(s => `<li><a href="/services/${s.slug}/"><h3>${esc(s.name)}</h3><p>${esc(s.short)}</p></a></li>`).join('\n'),
    PROJECTS: ['marble-brass-residence', 'timber-lined-workplace', 'aaa-artic-apartments'].map((s, i) => projectCard(bySlug(s), i === 0)).join('\n'),
    CTA: cta('Tell us what you are planning', 'Send a photo or a floor plan on WhatsApp. We usually reply within a day.', "Hi MSM Design, I'd like to discuss a project.")
  })
});

page({
  url: '/projects/', gallery: true, crumbs: [['Projects', '/projects/']],
  title: 'Projects | MSM Design Studio, Kolkata',
  desc: 'Homes, offices, hospitality interiors and facades by MSM Design Studio, Kolkata. Browse finished rooms, 3D designs, drawings and scale models.',
  body: fill(read('projects.html'), {
    CARDS: PROJECTS.map((p, i) => projectCard(p, false, 'h2', i === 0)).join('\n'),
    CTA: cta('Have a similar space in mind?', 'Tell us which project caught your eye and we will talk through what yours could need.', 'Hi MSM Design, I was looking at your projects and would like to plan something similar.')
  })
});

PROJECTS.forEach((p, i) => {
  const url = `/projects/${p.slug}/`;
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const crumbs = [['Projects', '/projects/'], [p.name, url]];
  const svc = p.services.map(s => SERVICES.find(x => x.slug === s));
  page({
    url, gallery: true, crumbs, share: p.cover,
    title: `${p.name} | MSM Design Studio`, desc: p.desc,
    body: `<article>
<header class="page-head container">
  ${crumbNav(crumbs)}
  <h1>${esc(p.name)}</h1>
  <p class="lead">${esc(p.lead)}</p>
</header>
<div class="container project-body">
  <dl class="facts">
${p.facts.map(([k, v]) => `    <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
    <div><dt>Services</dt><dd>${svc.map(s => `<a href="/services/${s.slug}/">${esc(s.name)}</a>`).join('<br>')}</dd></div>
  </dl>
  <div class="project-text">
${p.text.map(t => `    <p>${esc(t)}</p>`).join('\n')}
  </div>
</div>
<div class="container shots" data-lightbox-group="${esc(p.name)}">
${p.images.map(([src, alt], n) => { const s = SIZES[src]; const ar = s ? (s[0] / s[1]).toFixed(3) : 1; return `  <a class="shot" style="--ar:${ar}" href="/resources/${src}.webp" data-shot aria-label="Enlarge: ${esc(alt)}">${img(src, alt, ar > 1.2 ? '(max-width: 760px) 92vw, 800px' : '(max-width: 760px) 92vw, 560px', n === 0)}</a>`; }).join('\n')}
</div>
</article>
<a class="next-project" href="/projects/${next.slug}/"><span class="container"><span>Next project</span><strong>${esc(next.name)}</strong></span></a>
${cta('Planning something like this?', 'Tell us about your site and what you want to change.', `Hi MSM Design, I saw "${p.name}" on your website and would like to plan something similar.`)}`
  });
});

page({
  url: '/services/', crumbs: [['Services', '/services/']],
  title: 'Architectural, Construction & Interior Services in Kolkata | MSM Design',
  desc: 'Architectural services, building construction, interior services, facade design and construction, 3D renders and scale models from one Kolkata studio, with published starting rates.',
  body: `<header class="page-head container">
  <h1>Services</h1>
  <p class="lead">Take one part, such as a set of renders, or hand us the whole job from drawings to handover. Starting rates are listed for each.</p>
</header>
<div class="container svc-list">
${SERVICES.map(s => `<a class="svc-row" href="/services/${s.slug}/">
  <span class="svc-img">${img(s.cover, s.coverAlt, '(max-width: 760px) 92vw, 420px')}</span>
  <span class="svc-copy"><h2>${esc(s.name)}</h2><span>${esc(s.lead)}</span><strong>${esc(s.price)}</strong></span>
</a>`).join('\n')}
</div>
${cta('Not sure which one you need?', 'Describe the space and we will tell you where to start.', "Hi MSM Design, I'm not sure which service I need. Can we talk?")}`
});

SERVICES.forEach(s => {
  const url = `/services/${s.slug}/`;
  const crumbs = [['Services', '/services/'], [s.name, url]];
  page({
    url, gallery: true, crumbs, share: s.cover,
    title: s.title, desc: s.desc,
    ld: [{ '@context': 'https://schema.org', '@type': 'Service', name: s.name, description: s.desc, url: SITE + url, areaServed: 'Kolkata', provider: { '@id': SITE + '/#business', '@type': 'LocalBusiness', name: 'MSM Design Studio', url: SITE + '/' } }],
    body: `<header class="page-head page-head--split container">
  <div>
    ${crumbNav(crumbs)}
    <h1>${esc(s.h1)}</h1>
    <p class="lead">${esc(s.lead)}</p>
    <p class="svc-price">${esc(s.price)}</p>
    <div class="head-actions"><a class="btn btn--gold" href="${WA(`Hi MSM Design, I'd like to ask about ${s.name}.`)}" ${EXT}>Ask about this service</a><a class="btn btn--ghost" href="${s.rates}">See rates</a></div>
  </div>
  <div class="head-img">${img(s.cover, s.coverAlt, '(max-width: 900px) 92vw, 600px', true)}</div>
</header>
<section class="svc-detail panel-light"><div class="container">
  <div><h2>What you get</h2><ul class="ticks">${s.includes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
  <div><h2>Priced separately</h2><ul class="plain">${s.excludes.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${s.note ? `<p>${esc(s.note)}</p>` : ''}</div>
</div></section>
${s.rooms ? read('_rooms.html') : ''}
<section class="section"><div class="container">
  <h2 class="h2">${esc(s.galleryTitle)}</h2>
  <div class="shots shots--grid" data-lightbox-group="${esc(s.name)}">
${s.gallery.map(([src, alt]) => { const z = SIZES[src]; const ar = (z[0] / z[1]).toFixed(3); return `    <a class="shot" style="--ar:${ar}" href="/resources/${src}.webp" data-shot aria-label="Enlarge: ${esc(alt)}">${img(src, alt, '(max-width: 760px) 92vw, 560px')}</a>`; }).join('\n')}
  </div>
  <p class="after"><a class="link-arrow" href="/projects/${s.filter ? '?show=' + s.filter + '#work' : ''}">${esc(s.more)}</a></p>
</div></section>
${cta(esc(s.ask), 'Send the plan or a few photos on WhatsApp. We usually reply within a day.', `Hi MSM Design, I'd like to ask about ${s.name}.`)}`
  });
});

page({
  url: '/pricing.html', file: 'pricing.html', cls: 'inner page-rates', rates: true, rateCss: true, crumbs: [['Pricing', '/pricing.html']],
  title: 'Pricing & Rate Chart 2026 | MSM Design Studio, Kolkata',
  desc: 'Kolkata 2026 rates: interior services from ₹1,400/sq ft, building construction from ₹1,800/sq ft, plus design and labour rates, brands, scope and payment stages.',
  body: fill(read('pricing.html'), { QUOTE })
});
page({
  url: '/studio/', crumbs: [['Studio', '/studio/']],
  title: 'The Studio | MSM Design, Architects & Builders in Kolkata',
  desc: 'MSM Design is a Park Street team of architects, designers and builders. How we work, step by step, and what clients say.',
  body: fill(read('studio.html'), { REVIEWS, CTA: cta('Come and talk to us', 'We are on Ustad Eneyat Khan Road, Park Street. Message first so someone is in.', "Hi MSM Design, I'd like to visit the studio.") })
});
page({
  url: '/contact/', crumbs: [['Contact', '/contact/']],
  title: 'Contact MSM Design Studio | Park Street, Kolkata',
  desc: 'WhatsApp or call +91 82829 38283, email us, or visit MSM Design Studio at 163, Ustad Eneyat Khan Road, Park Street, Kolkata 700017.',
  body: fill(read('contact.html'), { WA: WA_DEFAULT })
});
const simple = (h1, text, links) => `<section class="page-head container simple"><h1>${h1}</h1><p class="lead">${text}</p><div class="head-actions">${links}</div></section>`;
page({ url: '/404.html', file: '404.html', noindex: true, title: 'Page not found | MSM Design Studio',
  body: simple('This page isn\'t here', 'The link may be old or mistyped. Try one of these instead.', '<a class="btn btn--gold" href="/">Go to the homepage</a><a class="btn btn--ghost" href="/projects/">See our projects</a><a class="btn btn--ghost" href="/pricing.html">View pricing</a>') });
page({ url: '/thank-you.html', file: 'thank-you.html', noindex: true, title: 'Message sent | MSM Design Studio',
  body: simple('Thank you, message sent', 'We usually reply within a day. For anything urgent, call +91 82829 38283.', '<a class="btn btn--gold" href="/">Back to the homepage</a><a class="btn btn--ghost" href="/projects/">See our projects</a>') });

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.map(u => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log('Built ' + (written.length + 2) + ' pages');
