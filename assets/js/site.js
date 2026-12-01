/* English Libros mockup: shared behaviour for every page.
   Each block only runs when its section exists on the page. */
document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const __img = window.__img || (p => p);

/* ---------- Data ---------- */
const REG = {
  madrid: ['Madrid', '#7B5BD6'], cat: ['Catalonia', '#FF5C8D'], val: ['Valencia region', '#19B5BF'],
  mur: ['Murcia', '#FF8A2B'], and: ['Andalusia', '#E0A800'], bal: ['Balearic Islands', '#5DBB46'], pt: ['Portugal', '#1B2550']
};
const SCHOOLS = [
  ['International English School of Castellón', 'Castellón', 'iep-castellon', 'val'],
  ["King's College School La Moraleja", 'La Moraleja · Madrid', 'kings', 'madrid'],
  ['St. George Madrid', 'Madrid', 'st-george', 'madrid'],
  ['St. George Barcelona', 'Barcelona', 'st-george', 'cat'],
  ['The British School of Barcelona', 'Sitges · Barcelona', 'bsb', 'cat'],
  ['Laude San Pedro International College', 'San Pedro de Alcántara · Málaga', 'laude', 'and'],
  ['Swans International School', 'Marbella · Málaga', 'swans', 'and'],
  ['Morna International College', 'Ibiza', 'morna', 'bal'],
  ['British School of Córdoba', 'Córdoba', 'cordoba', 'and'],
  ["King's College School Murcia", 'Murcia', 'kings', 'mur'],
  ['Caxton College', 'Puçol · Valencia', 'caxton', 'val'],
  ['Magno International School', 'Elche · Alicante', 'magno', 'val'],
  ['Nobel Algarve British International School', 'Algarve · Portugal', 'nobel', 'pt'],
  ['British School of Costa Daurada', 'Tarragona', 'costa-daurada', 'cat'],
  ['Iale International School', "L'Eliana · Valencia", 'iale', 'val'],
  ['La Devesa School', 'Elche · Alicante', 'la-devesa', 'val'],
  ['Newton College', 'Elche · Alicante', 'newton', 'val'],
  ['Novaschool Sunland International', 'Cártama · Málaga', 'novaschool-sunland', 'and'],
  ['El Altillo International School', 'Jerez de la Frontera · Cádiz', 'el-altillo', 'and'],
  ['Sage College', 'Jerez de la Frontera · Cádiz', 'sage-college', 'and'],
  ['Sotogrande International School', 'Sotogrande · Cádiz', 'sotogrande', 'and'],
  ['Hamelin-Laie International School', 'Montgat · Barcelona', 'hamelin-laie', 'cat'],
  ['Richmond International British School', 'Sant Pere de Ribes · Barcelona', 'richmond', 'cat'],
  ["Elian's British School of La Nucía", 'La Nucía · Alicante', 'elians', 'val'],
  ['British College La Cañada', 'Paterna · Valencia', 'la-canada', 'val'],
  ['Cambridge House British International School', 'Rocafort · Valencia', 'cambridge-house', 'val'],
  ['Littletown CEI', 'Villajoyosa · Alicante', 'littletown', 'val'],
  ['Lady Elizabeth School', 'Benitachell · Alicante', 'lady-elizabeth', 'val'],
  ['Green Valley International School', 'Palma · Mallorca', 'green-valley', 'bal'],
  ['Engage International School', 'Majadahonda · Madrid', 'engage', 'madrid'],
  ['Colegio Ramón y Cajal', 'Madrid', 'ramon-y-cajal', 'madrid'],
  ['Colegio Fundación Santamarca', 'Madrid', 'santamarca', 'madrid'],
  ['Colegio San Ramón y San Antonio', 'Madrid', 'san-ramon', 'madrid']
].map(([name, city, logo, reg], i) => ({ name, city, logo, reg, i }));
const BADGE_ONLY = new Set([]); // schools still showing an initials badge instead of a real logo
const logoSrc = l => `assets/logos/${l}.webp`;

const QUOTES = [
  { short: "English Libros have been visiting our school for the last 3 years and there is always a buzz of excitement before, after and during their arrival. They have become a big part of our yearly calendar.",
    full: "English Libros have been visiting our school for the last 3 years and there is always a buzz of excitement before, after and during their arrival. They provide a wide range of books for children of all ages and always help the children find books that interest and engage them. John and Conor are attentive to the students' needs and have a lovely manner with the children, happily answering endless questions. They have become a big part of our yearly calendar and we look forward to their visits.",
    n: 'Gilly Clifford', r: 'Head of English', s: 'The British School of Barcelona (Sitges)', l: 'bsb', c: '#FF5C8D' },
  { short: "Twice a year, we eagerly welcome John and his family to Morna. His thoughtfully curated selection engages every reader, from nursery to teens. We can't wait for his next visit!",
    full: "Twice a year, we eagerly welcome John and his family from English Libros to Morna International College in Ibiza. John's visits are always a highlight for our students, as he brings an exciting collection of books that cater to all ages, from nursery to teens. The opportunity to explore and flick through the pages of a real book still sparks joy and inspires a love for reading in our children. His thoughtfully curated selection engages every reader, ensuring there's something special for everyone. We can't wait for his next visit!",
    n: 'Fiona Robertson', r: 'Head of Primary', s: 'Morna International College, Ibiza', l: 'morna', c: '#5DBB46' },
  { short: "Students left with books in hand and a renewed enthusiasm for reading in English. We wish to thank John and Conor for making everything run so smoothly.",
    full: "The fair concluded with a collective sense of accomplishment and inspiration, as students left with books in hand and a renewed enthusiasm for reading in English. We wish to thank John and Conor from English Libros for making everything run so smoothly. The event served as a powerful reminder of the importance of nurturing literacy, not just for academic success, but for the sheer pleasure and empowerment that comes with it.",
    n: "Paul O'Neil", r: 'Teacher', s: 'La Devesa School', l: 'la-devesa', c: '#19B5BF' },
  { short: "When we start to put up posters, the children's excitement grows with anticipation. We are very lucky that they visit us 3 times a year! Thanks John & Conor!",
    full: "After the pandemic, we wondered how we would be able to provide our children with a quality and extensive range of English texts, but then we found English Libros! John and Conor not only bring a wide ranging selection of books, but also work with our children with smiles on their faces and show genuine enjoyment in what they do! When we start to put up posters to advertise, the children's excitement grows with anticipation with all the new books! We are very lucky that they have the time to visit us 3 times a year! Thanks John & Conor!",
    n: 'Brad Walmsey', r: 'Teacher', s: 'St. George Barcelona', l: 'st-george', c: '#7B5BD6' },
  { short: "Nothing can beat the real experience of perusing, handling and flicking through the pages of a real book. Long live English Libros!",
    full: "In these days of online resources and technologies, nothing can beat the real experience of perusing, admiring, handling, flicking through the pages, and truly enjoying all the senses surrounding a real book. Long live English Libros... bringing these unique experiences and a love for reading to young ones.",
    n: 'Anne Scott', r: 'Teacher', s: 'Newton College', l: 'newton', c: '#FF8A2B' }
];

/* ---------- Global: note, header, menu ---------- */
$('#closeNote')?.addEventListener('click', () => { $('#reviewNote').hidden = true; });
const header = $('#siteHeader');
const prog = $('#readProgress');
const onScroll = () => {
  header?.classList.toggle('scrolled', scrollY > 30);
  if (prog) { const max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`; }
  $('#toTop')?.classList.toggle('show', scrollY > 900);
  const bar = document.getElementById('mBar');
  if (bar) {
    // show after the first screen; hide while a booking form is in view so it never covers it
    const forms = [...document.querySelectorAll('#quick, #book, #chooser')];
    const formInView = forms.some(f => { const r = f.getBoundingClientRect(); return r.top < innerHeight * .8 && r.bottom > innerHeight * .2; });
    bar.classList.toggle('show', scrollY > 320 && !formInView);
  }
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const mnav = $('#mobileNav'), mbtn = $('#menuBtn');
const setMenu = open => { mnav.classList.toggle('open', open); mnav.setAttribute('aria-hidden', !open); mbtn.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
mbtn?.addEventListener('click', () => setMenu(true));
$('#menuClose')?.addEventListener('click', () => setMenu(false));
$$('#mobileNav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- Reveal + counters ---------- */
const rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } }), { threshold: .15 });
const observeReveal = () => $$('.rv:not(.in)').forEach(el => rvIO.observe(el));
const fmt = n => n.toLocaleString('en-GB');
const countIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; countIO.unobserve(e.target);
  const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || '';
  if (reduce) return;
  const t0 = performance.now(), d = 1600;
  const tick = t => { const k = Math.min(1, (t - t0) / d); el.textContent = fmt(Math.round(end * (1 - Math.pow(1 - k, 3)))) + suf; if (k < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}), { threshold: .6 });
$$('[data-count]').forEach(el => countIO.observe(el));

/* ---------- Hero ---------- */
const frames = $$('#heroFrame img'); let fi = 0;
if (frames.length && !reduce) setInterval(() => { frames[fi].classList.remove('on'); fi = (fi + 1) % frames.length; frames[fi].classList.add('on'); }, 3800);
const hv = $('#heroVisual'), covers = $$('#heroCovers img');
if (hv && !reduce && matchMedia('(pointer:fine)').matches) {
  hv.addEventListener('pointermove', e => {
    const r = hv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    covers.forEach((c, i) => { const d = (i + 1) * 9; c.style.transform = `translate(${x * d}px,${y * d}px) rotate(calc(var(--r) + ${x * 6}deg))`; });
  });
  hv.addEventListener('pointerleave', () => covers.forEach(c => c.style.transform = ''));
}

/* ---------- Logo marquee ---------- */
const mq = $('#marquee');
if (mq) {
  const seen = new Set(), uniq = SCHOOLS.filter(s => !BADGE_ONLY.has(s.logo) && !seen.has(s.logo) && seen.add(s.logo));
  const html = uniq.map(s => `<figure><img src="${logoSrc(s.logo)}" alt="" loading="lazy"><figcaption>${s.name}</figcaption></figure>`).join('');
  mq.innerHTML = html + html.replace(/<figure>/g, '<figure aria-hidden="true">');
}

/* ---------- Journey: the book van ---------- */
const stage = $('#journeyStage');
if (stage) {
  const NS = 'http://www.w3.org/2000/svg';
  const road = $('#road'), van = $('#van'), cards = $$('.j-card', stage), journey = stage.closest('.journey');
  let path, done, L = 0, stopLen = [], wide = true, override = null, movingT;
  function layout() {
    wide = innerWidth > 900;
    const sr = stage.getBoundingClientRect();
    const pts = cards.map(c => { const r = c.getBoundingClientRect(); return wide ? [r.left - sr.left + r.width / 2, 78] : [32, r.top - sr.top + r.height / 2]; });
    const W = wide ? sr.width : 64, H = wide ? 150 : sr.height;
    road.setAttribute('viewBox', `0 0 ${W} ${H}`); road.setAttribute('width', W); road.setAttribute('height', H);
    const start = wide ? [0, 78] : [32, 0], end = wide ? [W, 78] : [32, H];
    const all = [start, ...pts, end];
    // build the road one segment at a time and add up the real lengths, so each stop's
    // position along the road is exact without sampling the whole path hundreds of times
    const segs = [];
    for (let i = 1; i < all.length; i++) {
      const [x0, y0] = all[i - 1], [x1, y1] = all[i], s = i % 2 ? 1 : -1;
      segs.push(wide ? ` C${x0 + (x1 - x0) / 2},${y0 - 44 * s} ${x1 - (x1 - x0) / 2},${y1 + 44 * s} ${x1},${y1}`
                     : ` C${x0 + 20 * s},${y0 + (y1 - y0) / 2} ${x1 - 20 * s},${y1 - (y1 - y0) / 2} ${x1},${y1}`);
    }
    const d = `M${start[0]},${start[1]}` + segs.join('');
    road.innerHTML = `<path class="base" d="${d}"/><path class="done" d="${d}"/><path class="lane" d="${d}"/>` +
      pts.map((p, i) => `<g class="stop" style="--c:${getComputedStyle(cards[i]).getPropertyValue('--c')}"><circle cx="${p[0]}" cy="${p[1]}" r="${wide ? 22 : 17}"/><text x="${p[0]}" y="${p[1]}">${i + 1}</text></g>`).join('');
    path = $('.base', road); done = $('.done', road); L = path.getTotalLength();
    done.style.strokeDasharray = L;
    const probe = document.createElementNS(NS, 'path'); road.appendChild(probe);
    let acc = 0; stopLen = [];
    segs.forEach((seg, i) => {
      const [x0, y0] = all[i];
      probe.setAttribute('d', `M${x0},${y0}` + seg); acc += probe.getTotalLength();
      if (i < pts.length) stopLen.push(acc);
    });
    probe.remove();
    update();
  }
  function progress() {
    if (reduce) return 1;
    const r = stage.getBoundingClientRect(), vh = innerHeight;
    return clamp((vh * .8 - r.top) / (vh * .25 + r.height), 0, 1);
  }
  let last = -1;
  function update() {
    if (!path) return;
    const l = override !== null ? override : progress() * L;
    const p = path.getPointAtLength(l), vw = van.getBoundingClientRect().width || 80;
    van.style.transform = `translate(${p.x - vw / 2}px,${p.y - vw * .5}px)`;
    done.style.strokeDashoffset = L - l;
    const stops = $$('.stop', road);
    stopLen.forEach((sl, i) => { const on = l >= sl - 4; stops[i]?.classList.toggle('on', on); cards[i].classList.toggle('on', on); });
    if (Math.abs(l - last) > .5) { journey.classList.add('moving'); clearTimeout(movingT); movingT = setTimeout(() => journey.classList.remove('moving'), 160); }
    last = l;
  }
  function tweenTo(target) {
    const from = override !== null ? override : progress() * L, t0 = performance.now(), d = 900;
    const step = t => { const k = Math.min(1, (t - t0) / d), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; override = from + (target - from) * e; update(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  cards.forEach((c, i) => c.addEventListener('click', () => tweenTo(stopLen[i])));
  addEventListener('scroll', () => { override = null; update(); }, { passive: true });
  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; layout(); } });
  addEventListener('load', layout);
  layout();
}

/* ---------- Library calculator ---------- */
const calc = $('#calc');
if (calc) {
  // Example assumptions until Conor confirms: 60% of pupils buy, €12 average, [20%] back to the library, €10 per library book.
  const A = { buy: .6, spend: 12, pct: .2, book: 10 };
  const range = $('#pupils', calc), out = $('#pupilsOut', calc), num = $('#booksNum', calc), yr = $('#booksYear', calc), shelf = $('#calcShelf', calc);
  const cols = ['#19B5BF', '#FFC21A', '#FF5C8D', '#5DBB46', '#FF8A2B', '#7B5BD6', '#1B2550'];
  let fairs = 2, shown = 0, anim;
  const books = () => Math.round(+range.value * A.buy * A.spend * A.pct / A.book);
  function render() {
    const v = +range.value, b = books();
    out.textContent = fmt(v) + ' pupils';
    range.style.setProperty('--p', ((v - range.min) / (range.max - range.min) * 100) + '%');
    yr.textContent = fmt(b * fairs);
    cancelAnimationFrame(anim);
    const from = shown, t0 = performance.now();
    const tick = t => { const k = reduce ? 1 : Math.min(1, (t - t0) / 500); shown = Math.round(from + (b - from) * k); num.textContent = fmt(shown); if (k < 1) anim = requestAnimationFrame(tick); };
    anim = requestAnimationFrame(tick);
    const n = Math.min(b, Math.floor(shelf.clientWidth / 12) || 40), cur = shelf.children.length;
    if (n > cur) shelf.insertAdjacentHTML('beforeend', Array.from({ length: n - cur }, (_, k) => { const i = cur + k; return `<i style="height:${48 + (i * 37) % 48}%;background:${cols[(i * 3) % cols.length]};animation-delay:${k * 12}ms"></i>`; }).join(''));
    else while (shelf.children.length > n) shelf.lastChild.remove();
  }
  range.addEventListener('input', render);
  $$('#fairsPick .chip', calc).forEach(c => c.addEventListener('click', () => {
    fairs = +c.dataset.f; $$('#fairsPick .chip', calc).forEach(x => x.setAttribute('aria-pressed', x === c)); render();
  }));
  $('#calcCta', calc)?.addEventListener('click', () => {
    const v = +range.value, band = v < 200 ? 'Under 200' : v <= 500 ? '200–500' : v <= 1000 ? '500–1,000' : 'Over 1,000';
    ['#q-pupils', '#f-pupils'].forEach(id => { const sel = $(id); if (sel) sel.value = band; });
  });
  addEventListener('resize', render);
  render();
}

/* ---------- Quick booking form ---------- */
const qf = $('#quickForm');
if (qf) {
  qf.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', qf).forEach(inp => {
      const f = inp.closest('.field'), bad = !inp.value.trim() || (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(inp.value));
      f.classList.toggle('err', bad); if (bad && ok) inp.focus(); if (bad) ok = false;
    });
    if (!ok) return;
    $$('.field, .btn, .small', qf).forEach(el => el.hidden = true);
    $('#qfSchool').textContent = $('#q-school').value;
    $('#quickDone').classList.add('on');
  });
  $$('input', qf).forEach(i => i.addEventListener('input', () => i.closest('.field')?.classList.remove('err')));
}

/* ---------- Testimonial carousel ---------- */
const qs = $('#quotes');
if (qs) {
  const qd = $('#qDots');
  qs.innerHTML = QUOTES.map((t, i) => `<figure class="quote${i ? '' : ' on'}" style="margin:0" aria-hidden="${i ? 'true' : 'false'}"><blockquote>${t.short}</blockquote><figcaption class="who"><img src="${logoSrc(t.l)}" alt="${t.s} logo" loading="lazy"><span><b>${t.n}</b><span>${t.r} · ${t.s}</span></span></figcaption></figure>`).join('');
  qd.innerHTML = QUOTES.map((_, i) => `<button type="button" aria-label="Testimonial ${i + 1}" aria-current="${!i}"></button>`).join('');
  let qi = 0, qT;
  const setQ = n => {
    qi = (n + QUOTES.length) % QUOTES.length;
    $$('.quote', qs).forEach((el, i) => { el.classList.toggle('on', i === qi); el.setAttribute('aria-hidden', i !== qi); });
    $$('button', qd).forEach((b, i) => b.setAttribute('aria-current', i === qi));
    clearTimeout(qT); if (!reduce) qT = setTimeout(() => setQ(qi + 1), 7000);
  };
  $('#qPrev').onclick = () => setQ(qi - 1); $('#qNext').onclick = () => setQ(qi + 1);
  $$('button', qd).forEach((b, i) => b.onclick = () => setQ(i));
  let sx = null;
  qs.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  qs.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) setQ(qi + (dx < 0 ? 1 : -1)); sx = null; });
  setQ(0);
}
const tg = $('#tGrid');
if (tg) {
  const extra = { short: '', full: "Thank you so much for the books! I have a student who has very little motivation to read and it can be challenging to find books he likes! He's very excited to read both of them. You've made this Year 4 teacher very happy!", n: 'Allyra Van Zwienen', r: 'Year 4 teacher', s: 'Partner school', l: null, c: '#FFC21A' };
  tg.innerHTML = [...QUOTES, extra].map((t, i) => `<figure class="t-card rv${i === 1 ? ' hl' : ''}" style="--c:${t.c}"><blockquote>${t.full}</blockquote><figcaption class="who">${t.l ? `<img src="${logoSrc(t.l)}" alt="${t.s} logo" loading="lazy">` : ''}<span><b>${t.n}</b><span>${t.r} · ${t.s}</span></span></figcaption></figure>`).join('');
}

/* ---------- Best sellers ---------- */
const bk = $('#books');
if (bk) {
  const BOOKS = [
    { h: 'the-gloriumptious-worlds-of-roald-dahl', t: 'The Gloriumptious Worlds of Roald Dahl', p: 16, a: 'Ages 5–11', bg: '#FFF3CC' },
    { h: 'roar-with-zog-magical-sound-book', t: 'Roar with Zog: Magical Sound Book', p: 15, a: 'Ages 3–7', bg: '#DDF5F6' },
    { h: 'harry-potter-hogwarts-a-movie-scrapbook', t: 'Harry Potter: Hogwarts, A Movie Scrapbook', p: 17, a: 'Ages 7–13', bg: '#ECE6FA' },
    { h: 'the-big-big-dinosaur-dig', t: 'The Big, Big Dinosaur Dig', p: 16, a: 'Ages 3–7', bg: '#FFE3EC' }
  ];
  bk.innerHTML = BOOKS.map((b, i) => `
  <a class="book rv" href="https://englishlibros.com/products/${b.h}" target="_blank" rel="noopener" style="transition-delay:${i * 80}ms">
    <div class="cover" style="--bgc:${b.bg}">
      <span class="age">${b.a}</span>${i === 0 ? '<span class="badge">BEST SELLER</span>' : ''}
      <div class="inner"><img class="page" src="assets/books/${b.h}-2.webp" alt="" loading="lazy"><img class="front" src="assets/books/${b.h}-1.webp" alt="${b.t} book cover" loading="lazy"><span class="spine"></span></div>
    </div>
    <h3>${b.t}</h3>
    <div class="meta"><span class="price">€${b.p.toFixed(2).replace('.', ',')}</span><span class="view">View book →</span></div>
  </a>`).join('');
}

/* ---------- Logo wall ---------- */
const lw = $('#logoWall');
if (lw) {
  lw.innerHTML = SCHOOLS.map(s => `<div class="logo-tile rv"><img src="${logoSrc(s.logo)}" alt="" loading="lazy"><b>${s.name}</b><small>${s.city}</small></div>`).join('') +
    `<div class="logo-tile more rv"><span class="pending">[+47 more]</span><span>Coming soon</span></div>`;
}

/* ---------- Partners map: clusters + zoom ---------- */
const svg = $('#map');
if (svg && window.MAP) {
  const NS = 'http://www.w3.org/2000/svg', M = window.MAP;
  const pts = SCHOOLS.map((s, i) => ({ ...s, x: M.pins[i].x, y: M.pins[i].y }));
  $('#es').setAttribute('d', M.es); $('#pt').setAttribute('d', M.pt); $('#nb').setAttribute('d', M.nb); $('#can').setAttribute('d', M.can);
  const pinG = $('#pins'), card = $('#mapCard'), box = $('#mapBox'), reset = $('#mapReset'), hint = $('#mapHint');
  const FULL = { x: 0, y: 0, w: 1000, h: 820 };
  let vb = { ...FULL }, selected = null, tw;
  const k = () => vb.w / (svg.getBoundingClientRect().width || 600); // svg units per screen pixel
  const setVB = () => svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  function clusters() {
    const th = 38 * k(), left = [...pts], out = [];
    while (left.length) {
      const a = left.shift(), g = [a];
      for (let i = left.length - 1; i >= 0; i--) if (Math.hypot(left[i].x - a.x, left[i].y - a.y) < th) g.push(...left.splice(i, 1));
      out.push(g);
    }
    return out;
  }
  function pinEl(p, s, x, y) {
    const el = document.createElementNS(NS, 'g');
    el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
    p.sx = x; p.sy = y;
    el.setAttribute('class', 'pin' + (selected === p ? ' sel' : '')); el.setAttribute('aria-label', `${p.name}, ${p.city}`);
    el.style.setProperty('--pc', REG[p.reg][1]);
    el.innerHTML = `<circle class="pulse" cx="${x}" cy="${y}" r="${9 * s}" style="animation-delay:${(p.i % 6) * .4}s"/><circle class="dot" cx="${x}" cy="${y}" r="${(selected === p ? 11 : 8) * s}" stroke-width="${2.5 * s}"/>`;
    el.addEventListener('click', e => { e.stopPropagation(); hint?.classList.add('off'); show(p); });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') show(p); });
    if (matchMedia('(pointer:fine)').matches) el.addEventListener('pointerenter', () => show(p));
    return el;
  }
  function spider(g, s) {
    // schools in the same town: fan them out in a small circle so each can be tapped
    const cx = g.reduce((a, p) => a + p.x, 0) / g.length, cy = g.reduce((a, p) => a + p.y, 0) / g.length, R = 30 * s;
    g.forEach((p, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / g.length, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const line = document.createElementNS(NS, 'line');
      line.setAttribute('x1', cx); line.setAttribute('y1', cy); line.setAttribute('x2', x); line.setAttribute('y2', y);
      line.setAttribute('stroke', '#1B2550'); line.setAttribute('stroke-width', 1.5 * s); line.setAttribute('stroke-dasharray', `${3 * s} ${3 * s}`);
      pinG.appendChild(line); pinG.appendChild(pinEl(p, s, x, y));
    });
  }
  function render() {
    const s = k(); pinG.innerHTML = '';
    clusters().forEach(g => {
      const el = document.createElementNS(NS, 'g');
      el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button');
      if (g.length > 1 && vb.w <= MINW * 1.05) {
        spider(g, s); return;
      }
      if (g.length > 1) {
        const cx = g.reduce((a, p) => a + p.x, 0) / g.length, cy = g.reduce((a, p) => a + p.y, 0) / g.length;
        el.setAttribute('class', 'cluster'); el.setAttribute('aria-label', `${g.length} schools near ${g[0].city}. Zoom in`);
        el.innerHTML = `<circle class="halo" cx="${cx}" cy="${cy}" r="${21 * s}"/><circle class="bg" cx="${cx}" cy="${cy}" r="${15 * s}" stroke-width="${2.5 * s}"/><text x="${cx}" y="${cy}" font-size="${14 * s}">${g.length}</text>`;
        const go = () => { hint?.classList.add('off'); zoomTo(g, 'cluster'); };
        el.addEventListener('click', e => { e.stopPropagation(); go(); });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
        pinG.appendChild(el);
      } else pinG.appendChild(pinEl(g[0], s, g[0].x, g[0].y));
    });
    reset.hidden = vb.w > 999;
    svg.classList.toggle('zoomed', vb.w < 700);
    if (selected) place(selected);
  }
  const MINW = 60; // deepest zoom (svg units shown across the map)
  function zoomTo(list, minW = 260) {
    const xs = list.map(p => p.x), ys = list.map(p => p.y), pxW = svg.getBoundingClientRect().width || 600;
    const bw = Math.max(...xs) - Math.min(...xs), bh = Math.max(...ys) - Math.min(...ys);
    const fit = Math.max(bw * 1.8, bh * 1.8 / .82);
    let w;
    if (list.length > 1 && minW === 'cluster') {
      // zoom until the closest two schools are at least ~52px apart on screen
      let md = 1e9;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) md = Math.min(md, Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y));
      w = Math.max(fit, Math.min(md * pxW / 52, vb.w * .6));
    } else if (list.length === 1) {
      // a single school: zoom until its nearest neighbour is at least ~60px away on screen
      const a = list[0], nd = Math.min(...pts.filter(q => q !== a).map(q => Math.hypot(q.x - a.x, q.y - a.y)));
      w = Math.min(typeof minW === 'number' ? minW : 260, nd * pxW / 60);
    } else w = Math.max(fit, typeof minW === 'number' ? minW : 260);
    w = clamp(w, MINW, 1000); const h = w * .82;
    const x = clamp((Math.max(...xs) + Math.min(...xs)) / 2 - w / 2, 0, 1000 - w), y = clamp((Math.max(...ys) + Math.min(...ys)) / 2 - h / 2, 0, 820 - h);
    animate({ x, y, w, h });
  }
  function animate(to) {
    cancelAnimationFrame(tw);
    const from = { ...vb }, t0 = performance.now(), d = reduce ? 1 : 650;
    const step = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); for (const key in vb) vb[key] = from[key] + (to[key] - from[key]) * e; setVB(); render(); if (k < 1) tw = requestAnimationFrame(step); };
    tw = requestAnimationFrame(step);
  }
  function place(p) {
    const r = svg.getBoundingClientRect(), br = box.getBoundingClientRect();
    const px = p.sx ?? p.x, py = p.sy ?? p.y;
    const x = (px - vb.x) / vb.w * r.width + (r.left - br.left), y = (py - vb.y) / vb.h * r.height + (r.top - br.top);
    const half = card.offsetWidth / 2 + 8;
    card.style.left = clamp(x, half, br.width - half) + 'px';
    card.style.top = Math.max(y, card.offsetHeight + 30) + 'px';
  }
  function show(p) {
    selected = p;
    $('#mcLogo').src = logoSrc(p.logo); $('#mcName').textContent = p.name; $('#mcCity').textContent = p.city;
    card.classList.add('show'); render();
    $$('#schoolList button').forEach(b => b.classList.toggle('sel', +b.dataset.i === p.i));
  }
  function hide() { selected = null; card.classList.remove('show'); render(); $$('#schoolList button').forEach(b => b.classList.remove('sel')); }
  box.addEventListener('click', e => { if (!e.target.closest('.pin,.cluster,.map-card,.map-tools')) hide(); });
  $('#mcClose')?.addEventListener('click', e => { e.stopPropagation(); hide(); });
  reset.addEventListener('click', e => { e.stopPropagation(); hide(); animate({ ...FULL }); $$('#regionChips .chip').forEach((c, i) => c.setAttribute('aria-pressed', i === 0)); });

  const chips = $('#regionChips');
  chips.innerHTML = [['', 'All of Spain & Portugal']].concat(Object.entries(REG).map(([k, v]) => [k, v[0]]))
    .map(([k, l], i) => `<button type="button" class="chip" data-r="${k}" aria-pressed="${i === 0}">${l}</button>`).join('');
  $$('.chip', chips).forEach(c => c.addEventListener('click', () => {
    $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', x === c)); hide(); hint?.classList.add('off');
    const r = c.dataset.r; if (!r) return animate({ ...FULL });
    zoomTo(pts.filter(p => p.reg === r), 200);
    renderList(r);
  }));
  const list = $('#schoolList');
  function renderList(reg) {
    if (!list) return;
    list.innerHTML = pts.filter(s => !reg || s.reg === reg).map(s =>
      `<li><button type="button" data-i="${s.i}" style="--pc:${REG[s.reg][1]}"><img src="${logoSrc(s.logo)}" alt="" loading="lazy"><span><b>${s.name}</b><small>${s.city}</small></span><i class="reg"></i></button></li>`).join('');
    $$('button', list).forEach(b => b.addEventListener('click', () => { const p = pts[+b.dataset.i]; zoomTo([p], 260); setTimeout(() => show(p), reduce ? 0 : 680); }));
  }
  renderList('');
  /* C. School search */
  const sIn = $('#schoolSearch'), sList = $('#searchList');
  if (sIn) {
    const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    let hits = [], act = -1;
    const close = () => { sList.hidden = true; sIn.setAttribute('aria-expanded', 'false'); act = -1; };
    const choose = p => {
      sIn.value = p.name; close(); hint?.classList.add('off');
      $$('#regionChips .chip').forEach((c, i) => c.setAttribute('aria-pressed', i === 0));
      zoomTo([p], 200); setTimeout(() => show(p), reduce ? 0 : 700);
      box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    };
    const paint = () => {
      const q = norm(sIn.value.trim());
      if (!q) return close();
      hits = pts.filter(p => norm(p.name + ' ' + p.city).includes(q)).slice(0, 6);
      sList.innerHTML = hits.length
        ? hits.map((p, i) => `<li role="option" id="sopt${i}" aria-selected="${i === act}"><img src="${logoSrc(p.logo)}" alt=""><span><b>${p.name}</b><small>${p.city}</small></span></li>`).join('')
        : `<li class="none">Not on the map yet. <a href="book-fair-experience.html#book">Bring a fair to your school →</a></li>`;
      sList.hidden = false; sIn.setAttribute('aria-expanded', 'true');
      $$('li[role="option"]', sList).forEach((li, i) => li.addEventListener('mousedown', e => { e.preventDefault(); choose(hits[i]); }));
    };
    sIn.addEventListener('input', () => { act = -1; paint(); });
    sIn.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!hits.length) return; act = (act + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length; paint(); sIn.setAttribute('aria-activedescendant', 'sopt' + act); }
      if (e.key === 'Enter') { e.preventDefault(); if (hits.length) choose(hits[Math.max(act, 0)]); }
      if (e.key === 'Escape') close();
    });
    sIn.addEventListener('blur', () => setTimeout(close, 120));
  }
  setVB(); render();
  addEventListener('resize', () => { render(); if (selected) place(selected); });

  /* The book van drives from school to school (Algarve → Andalusia → Madrid → the east coast → Catalonia → the islands) */
  const routeG = $('#route'), vanG = $('#vanLayer'), replay = $('#vanReplay');
  if (routeG && vanG) {
    const ORDER = ['Nobel Algarve', 'Sage College', 'El Altillo', 'Sotogrande', 'Laude San Pedro', 'Swans', 'Novaschool', 'Córdoba',
      'St. George Madrid', 'Engage', 'San Ramón', 'Santamarca', 'Ramón y Cajal', "King's College School La Moraleja",
      "King's College School Murcia", 'Newton', 'La Devesa', 'Magno', 'Littletown', "Elian's", 'Lady Elizabeth',
      'Iale', 'La Cañada', 'Cambridge House', 'Caxton', 'Castellón', 'Costa Daurada', 'Richmond', 'British School of Barcelona',
      'St. George Barcelona', 'Hamelin', 'Green Valley', 'Morna'];
    const stops = ORDER.map(n => pts.find(p => p.name.includes(n))).filter(Boolean);
    // smooth line through every school (Catmull-Rom turned into Bézier curves)
    let d = `M${stops[0].x},${stops[0].y}`;
    for (let i = 0; i < stops.length - 1; i++) {
      const p0 = stops[i - 1] || stops[i], p1 = stops[i], p2 = stops[i + 1], p3 = stops[i + 2] || p2;
      d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
    }
    routeG.innerHTML = `<path class="route-ghost" d="${d}"/><path class="route-trail" d="${d}"/>`;
    const trail = $('.route-trail', routeG), RL = trail.getTotalLength();
    trail.style.strokeDasharray = RL; trail.style.strokeDashoffset = RL;
    vanG.innerHTML = `<g class="map-van"><rect x="22" y="2" width="9" height="16" rx="2" fill="#FF5C8D"/><rect x="32" y="5" width="8" height="13" rx="2" fill="#5DBB46"/><rect x="41" y="1" width="10" height="17" rx="2" fill="#7B5BD6"/><rect x="52" y="6" width="8" height="12" rx="2" fill="#FF8A2B"/><rect x="16" y="17" width="62" height="4" rx="2" fill="#1B2550"/><path d="M8 26a8 8 0 0 1 8-8h64v46H8Z" fill="#FFC21A" stroke="#1B2550" stroke-width="3"/><path d="M80 30h18c3 0 5.6 1.6 7 4.2l9 16.6c.7 1.3 1 2.7 1 4.2V64H80Z" fill="#FFC21A" stroke="#1B2550" stroke-width="3"/><path d="M86 36h11c1.4 0 2.6.8 3.2 2l5.6 11H86Z" fill="#DDF5F6"/><rect x="4" y="60" width="113" height="8" rx="4" fill="#1B2550"/><circle cx="28" cy="70" r="11" fill="#1B2550"/><circle cx="28" cy="70" r="4.5" fill="#fff"/><circle cx="94" cy="70" r="11" fill="#1B2550"/><circle cx="94" cy="70" r="4.5" fill="#fff"/></g>`;
    const van = $('.map-van', vanG);
    let raf, prog = 0, lastX = null, facing = 1;
    const placeVan = l => {
      const p = trail.getPointAtLength(l), q = trail.getPointAtLength(Math.min(RL, l + 2));
      if (Math.abs(q.x - p.x) > .05) facing = q.x >= p.x ? 1 : -1;
      const sc = (40 / 120) * k();  // about 40px wide on screen at any zoom
      van.setAttribute('transform', `translate(${p.x - facing * 60 * sc},${p.y - 66 * sc}) scale(${facing * sc},${sc})`);
      trail.style.strokeDashoffset = RL - l;
    };
    const drive = () => {
      cancelAnimationFrame(raf); replay.hidden = true;
      if (reduce) { prog = 1; placeVan(RL); return; }
      const t0 = performance.now(), dur = 11000;
      const step = t => {
        prog = Math.min(1, (t - t0) / dur);
        const e = prog < .5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2;
        placeVan(e * RL);
        if (prog < 1) raf = requestAnimationFrame(step); else replay.hidden = false;
      };
      raf = requestAnimationFrame(step);
    };
    placeVan(0);
    replay.addEventListener('click', e => { e.stopPropagation(); drive(); });
    const vio = new IntersectionObserver(es => { if (es[0].isIntersecting) { vio.disconnect(); setTimeout(drive, 400); } }, { threshold: .45 });
    vio.observe(box);
    // keep the van the same size on screen while zooming
    const keepSize = () => placeVan((prog < 1 ? (prog < .5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2) : 1) * RL);
    new MutationObserver(keepSize).observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
  }
}

/* ---------- Full booking form ---------- */
const form = $('#fairForm');
if (form) {
  const fsteps = $$('.fstep', form), prog = $$('#progress > div'), back = $('#fBack'), next = $('#fNext');
  let fs = 0;
  const showF = n => {
    fs = n;
    fsteps.forEach((f, i) => f.classList.toggle('on', i === n));
    prog.forEach((p, i) => { p.classList.toggle('done', i < n); p.classList.toggle('cur', i === n); });
    back.hidden = n === 0;
    next.firstChild.textContent = n === 2 ? 'Send my request ' : 'Next step ';
  };
  const validStep = n => {
    let ok = true;
    $$('[required]', fsteps[n]).forEach(inp => {
      if (inp.type === 'checkbox') { const bad = !inp.checked; $('#consentErr').style.display = bad ? 'block' : 'none'; if (bad) ok = false; return; }
      const f = inp.closest('.field'), bad = !inp.value.trim() || (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(inp.value));
      f.classList.toggle('err', bad); if (bad && ok) inp.focus(); if (bad) ok = false;
    });
    return ok;
  };
  $$('input,select', form).forEach(i => i.addEventListener('input', () => i.closest('.field')?.classList.remove('err')));
  back.onclick = () => showF(fs - 1);
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validStep(fs)) return;
    if (fs < 2) return showF(fs + 1);
    fsteps.forEach(f => f.classList.remove('on'));
    $('#progress').hidden = true; $('#formActions').hidden = true;
    $('#sName').textContent = $('#f-name').value.split(' ')[0];
    $('#sSchool').textContent = $('#f-school').value;
    $('#success').classList.add('on');
    confetti($('.form-card', form.parentElement.parentElement) || form);
  });
  showF(0);
}
function confetti(el) {
  if (reduce) return;
  const r = el.getBoundingClientRect(), icons = ['📚', '📖', '⭐', '📕', '📗', '✨'];
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span'); s.className = 'confetti'; s.textContent = icons[i % icons.length];
    s.style.left = r.left + r.width / 2 + 'px'; s.style.top = r.top + 120 + 'px'; document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, d = 120 + Math.random() * 220;
    s.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 160}px) rotate(${Math.random() * 540}deg) scale(1)`, opacity: 0 }], { duration: 1400 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => s.remove();
  }
}

/* ---------- Bento shelf (Book Fair Experience) ---------- */
const shelf = $('#meter .shelf');
if (shelf) {
  const c = ['#fff', '#FFC21A', '#FF5C8D', '#5DBB46', '#fff', '#FF8A2B', '#7B5BD6', '#fff', '#FFC21A', '#FF5C8D', '#fff', '#5DBB46', '#FF8A2B', '#fff'];
  shelf.innerHTML = c.map((col, i) => `<i style="--h:${50 + ((i * 37) % 45)}%;background:${col}"></i>`).join('');
}

/* ---------- Gallery lightbox ---------- */
const gal = $('#gallery');
if (gal) {
  const items = $$('button', gal);
  let li = 0, lb;
  const open = i => {
    li = (i + items.length) % items.length;
    const img = $('img', items[li]);
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `<img alt=""><button class="lb-btn lb-x" aria-label="Close">×</button><button class="lb-btn lb-p" aria-label="Previous photo">‹</button><button class="lb-btn lb-n" aria-label="Next photo">›</button>`;
      document.body.appendChild(lb);
      $('.lb-x', lb).onclick = close; $('.lb-p', lb).onclick = () => open(li - 1); $('.lb-n', lb).onclick = () => open(li + 1);
      lb.addEventListener('click', e => { if (e.target === lb) close(); });
    }
    lb.hidden = false; $('img', lb).src = img.src; $('img', lb).alt = img.alt; document.body.style.overflow = 'hidden'; $('.lb-x', lb).focus();
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; items[li].focus(); };
  items.forEach((b, i) => b.addEventListener('click', () => open(i)));
  addEventListener('keydown', e => { if (!lb || lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') open(li + 1); if (e.key === 'ArrowLeft') open(li - 1); });
}

/* ---------- Gallery: show all photos on phones ---------- */
$('#galleryMore')?.addEventListener('click', e => { $('#gallery').classList.remove('collapsed'); e.currentTarget.hidden = true; });

/* ---------- Back to top ---------- */
$('#toTop')?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

/* ---------- WhatsApp hint ---------- */
setTimeout(() => { const w = $('#waFloat'); if (!w) return; w.classList.add('hint'); setTimeout(() => w.classList.remove('hint'), 4000); }, 5000);

/* ---------- A. Book finder (home) ---------- */
const finder = $('#finder');
if (finder) {
  const DB = [["worries-big-and-small-when-you-are-6","Worries Big and Small: When You Are 6",10.0,["5 - 7 years","Emotions","Picture Books"]],["what-s-your-era-a-celebration-of-taylor-swift","What’s Your Era? A Celebration of Taylor Swift",14.0,["11 - 13 years","7 - 11 years","Picture Books"]],["the-gloriumptious-worlds-of-roald-dahl","The Gloriumptious Worlds of Roald Dahl",16.0,["5 - 7 years","7 - 11 years","Fiction","Picture Books"]],["the-big-big-dinosaur-dig","The Big, Big Dinosaur Dig",16.0,["3 - 5 years","5 - 7 years","Animals & Nature","Interactive Books","Picture Books","Science & Technology"]],["super-sleuth","Super Sleuth",15.0,["11 - 13 years","7 - 11 years","Fiction","Mystery","Picture Books"]],["roar-with-zog-magical-sound-book","Roar with Zog: Magical Sound Book",15.0,["3 - 5 years","5 - 7 years","Fantasy","Fiction","Interactive Books","Picture Books"]],["priddy-explorers-dinosaurs","Priddy Explorers: Dinosaurs",9.0,["3 - 5 years","5 - 7 years","Animals & Nature","Picture Books","Science & Technology"]],["pop-up-planet-animals","Pop-Up Planet: Animals",19.0,["5 - 7 years","7 - 11 years","Animals & Nature","Interactive Books","Picture Books"]],["once-we-were-witches","Once We Were Witches",10.0,["11 - 13 years","7 - 11 years","Adventure","Fantasy","Fiction","Picture Books"]],["my-very-important-human-body-encyclopedia","My Very Important Human Body Encyclopedia",20.0,["5 - 7 years","7 - 11 years","Picture Books","Science & Technology"]],["monstrous-book-of-monsters","Monstrous Book of Monsters",19.0,["5 - 7 years","7 - 11 years","Fantasy","Fiction","Interactive Books","Picture Books"]],["meet-the-pets-touch-and-feel-story-book","Meet the Pets (Touch and Feel Story Book)",15.0,["0 - 3 years","3 - 5 years","Animals & Nature","Fiction","Interactive Books","Picture Books"]],["marvel-powers-of-a-girl","Marvel: Powers of a Girl",13.0,["11 - 13 years","13+ years","Fantasy","Fiction","Picture Books"]],["have-you-heard-of-taylor-swift","Have You Heard Of?: Taylor Swift",10.0,["3 - 5 years","5 - 7 years","Interactive Books","Picture Books"]],["harry-potter-hogwarts-a-movie-scrapbook","Harry Potter: Hogwarts: A Movie Scrapbook",17.0,["11 - 13 years","7 - 11 years","Fantasy","Fiction","Interactive Books","Picture Books"]],["harry-and-the-dinosaurs-united","Harry and the Dinosaurs United",8.0,["0 - 3 years","3 - 5 years","Fiction","Picture Books"]],["get-ahead-in-physics","Get Ahead in Physics",10.0,["11 - 13 years","13+ years","Science & Technology"]],["future-doctor","Future Doctor",12.0,["0 - 3 years","Picture Books","Science & Technology"]],["future-astronaut","Future Astronaut",12.0,["0 - 3 years","Picture Books","Science & Technology"]],["feeling-hungry-mealtimes-made-easy","Feeling Hungry: Mealtimes Made Easy",12.0,["3 - 5 years","5 - 7 years","Animals & Nature","Interactive Books","Picture Books"]],["disney-princess-the-castle-collection","Disney Princess: The Castle Collection",18.0,["7 - 11 years","Fantasy","Fiction","Picture Books","Princesses"]],["my-carousel-book-fairy-tales","My Carousel Book Fairy Tales",21.0,["5 - 7 years","7 - 11 years","Fantasy","Fiction","Interactive Books","Picture Books","Princesses"]],["clifford-the-big-red-dog-the-movie-graphic-novel","Clifford the Big Red Dog: The Movie Graphic Novel",12.0,["7 - 11 years","Adventure","Fiction","Picture Books"]],["be-resilient-mindful-kids","Be Resilient! (Mindful Kids)",12.0,["7 - 11 years","Activity Books","Emotions"]],["astrochimp","Astrochimp",16.0,["7 - 11 years","Adventure","Fiction","Picture Books","Science Fiction"]]].map(([h, t, p, tags]) => ({ h, t, p, tags }));
  const AGES = ['0 - 3 years', '3 - 5 years', '5 - 7 years', '7 - 11 years', '11 - 13 years', '13+ years'];
  const LOVES = {
    dino: b => b.tags.includes('Animals & Nature') || /dinosaur/i.test(b.t),
    magic: b => b.tags.some(t => ['Fantasy', 'Princesses'].includes(t)),
    space: b => b.tags.some(t => ['Science & Technology', 'Science Fiction'].includes(t)),
    feel: b => b.tags.includes('Emotions'),
    adv: b => b.tags.some(t => ['Adventure', 'Mystery'].includes(t)),
    touch: b => b.tags.some(t => ['Interactive Books', 'Activity Books'].includes(t))
  };
  const ageLabel = b => {
    const idx = AGES.map((a, i) => b.tags.includes(a) ? i : -1).filter(i => i >= 0);
    const lo = ['0', '3', '5', '7', '11', '13'][Math.min(...idx)], hi = ['3', '5', '7', '11', '13', '13+'][Math.max(...idx)];
    return hi === '13+' ? `Ages ${lo}+` : `Ages ${lo}–${hi}`;
  };
  let age = null, love = null;
  const res = $('#finderResult', finder), steps = $$('.f-step', finder);
  const pick = (group, val) => $$(`[data-${group}]`, finder).forEach(b => b.setAttribute('aria-pressed', b.dataset[group] === val));
  $$('[data-age]', finder).forEach(b => b.addEventListener('click', () => { age = b.dataset.age; pick('age', age); steps[1].classList.add('ready'); go(); }));
  $$('[data-love]', finder).forEach(b => b.addEventListener('click', () => { love = b.dataset.love; pick('love', love); go(); }));
  $('#finderReset', finder).addEventListener('click', () => { age = love = null; pick('age', ''); pick('love', ''); res.classList.remove('on'); res.innerHTML = ''; steps[1].classList.remove('ready'); });
  let t;
  function go() {
    if (!age || !love) return;
    clearTimeout(t);
    res.classList.add('on'); res.innerHTML = `<div class="thinking"><span></span><span></span><span></span><p>Looking through our shelves…</p></div>`;
    t = setTimeout(show, reduce ? 0 : 750);
  }
  function show() {
    const fits = DB.filter(b => b.tags.includes(age));
    const scored = fits.map((b, i) => ({ b, s: (LOVES[love](b) ? 2 : 0) + (b.tags.includes('Picture Books') ? 0 : .1) - i / 1000 })).sort((x, y) => y.s - x.s);
    const top = scored.slice(0, 3).map(x => x.b), exact = scored[0] && scored[0].s >= 2;
    if (!top.length) { res.innerHTML = '<p>No match yet. Browse all books instead.</p>'; return; }
    const [m, ...alts] = top;
    res.innerHTML = `
      <p class="f-title">${exact ? 'Our pick for your reader' : 'Our closest match'}</p>
      <a class="f-main" href="https://englishlibros.com/products/${m.h}" target="_blank" rel="noopener">
        <img src="${__img(`assets/books/${m.h}-1.webp`)}" alt="${m.t} book cover">
        <span><b>${m.t}</b><small>${ageLabel(m)}</small><em>€${m.p.toFixed(2).replace('.', ',')}</em><span class="btn sun">View book →</span></span>
      </a>
      ${alts.length ? `<p class="f-also">They might also like</p><div class="f-alts">${alts.map(a => `<a href="https://englishlibros.com/products/${a.h}" target="_blank" rel="noopener"><img src="${__img(`assets/books/${a.h}-1.webp`)}" alt=""><span>${a.t}</span></a>`).join('')}</div>` : ''}`;
  }
}

/* ---------- B. Fair calendar (Book Fair Experience) ---------- */
function setMonthBanner(month, theme) {
  const mb = $('#monthBanner'); if (!mb) return;
  if (!month) { mb.hidden = true; return; }
  $('#mbText').textContent = theme ? `${month} · ${theme}` : month;
  mb.hidden = false; mb.classList.remove('flash'); void mb.offsetWidth; mb.classList.add('flash');
}
$('#mbClear')?.addEventListener('click', () => { const sel = $('#f-month'); if (sel) sel.value = ''; setMonthBanner(''); $$('.cal-m').forEach(b => b.setAttribute('aria-pressed', 'false')); });
$('#f-month')?.addEventListener('change', e => setMonthBanner(e.target.value));
const cal = $('#fairCal');
if (cal) {
  const M = [
    ['Sep', 'September', 'Back-to-school fair', 'Start the year with new books for every class and a fresh library shelf.', ['Autumn'], '#19B5BF'],
    ['Oct', 'October', 'Spooky stories fair', 'Halloween reads, monsters and mysteries. Always a favourite with Primary.', ['Autumn'], '#FF8A2B'],
    ['Nov', 'November', 'Christmas gift fair', 'Families buy books as Christmas presents. One of our busiest months.', ['Autumn', 'Before Christmas'], '#FF5C8D'],
    ['Dec', 'December', 'Christmas fair', 'Festive books and gifts before the holidays. Book early!', ['Before Christmas'], '#5DBB46'],
    ['Jan', 'January', 'New year, new books', 'A fresh start after the holidays, perfect for new reading goals.', ['Spring'], '#7B5BD6'],
    ['Feb', 'February', 'Reading challenge fair', 'Kick off a reading challenge with books for every level.', ['Spring'], '#19B5BF'],
    ['Mar', 'March', 'World Book Day fair', 'Celebrate World Book Day in British schools with a fair the whole school joins.', ['Spring', 'World Book Day'], '#FFC21A'],
    ['Apr', 'April', 'Día del Libro fair', 'Sant Jordi and the 23rd of April: the perfect week for books in Spain.', ['Spring'], '#FF5C8D'],
    ['May', 'May', 'Summer reading fair', 'Get pupils ready for the holidays with books to take home.', ['Summer'], '#5DBB46'],
    ['Jun', 'June', 'End-of-year fair', 'Finish the school year with a celebration of reading.', ['Summer'], '#FF8A2B']
  ];
  const grid = $('#calGrid', cal), panel = $('#calPanel', cal);
  grid.innerHTML = M.map((m, i) => `<button type="button" class="cal-m" data-i="${i}" style="--c:${m[5]}" aria-pressed="false"><b>${m[0]}</b><span>${m[2]}</span></button>`).join('');
  let cur = null;
  const sel = i => {
    cur = i; const m = M[i];
    $$('.cal-m', grid).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    panel.style.setProperty('--c', m[5]);
    panel.innerHTML = `<span class="cal-tag">${m[1]}</span><h3>${m[2]}</h3><p>${m[3]}</p><p class="calc-note"><span class="pending">[Availability to confirm with Conor]</span></p><button type="button" class="btn" id="calBook">Book a fair in ${m[1]} →</button>`;
    panel.classList.remove('pop'); void panel.offsetWidth; panel.classList.add('pop');
    $('#calBook').onclick = () => {
      const sel = $('#f-month'); if (sel) sel.value = m[1];
      $$('input[name="term"]').forEach(c => { c.checked = m[4].includes(c.value); });
      setMonthBanner(m[1], m[2]);
      $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    };
  };
  $$('.cal-m', grid).forEach(b => b.addEventListener('click', () => sel(+b.dataset.i)));
  sel(2);
}

/* ---------- D. Corkboard (Testimonials) ---------- */
const cork = $('#cork');
if (cork) {
  const notes = [...QUOTES, { short: "Thank you so much for the books! You've made this Year 4 teacher very happy!", full: "Thank you so much for the books! I have a student who has very little motivation to read and it can be challenging to find books he likes! He's very excited to read both of them. You've made this Year 4 teacher very happy!", n: 'Allyra Van Zwienen', r: 'Year 4 teacher', s: 'Partner school', l: null, c: '#FFC21A' }];
  const paper = ['#FFF3CC', '#DDF5F6', '#FFE3EC', '#E6F6DF', '#ECE6FA', '#FFE9D6'];
  cork.innerHTML = notes.map((t, i) => `<button type="button" class="note" data-i="${i}" style="--bg:${paper[i % paper.length]};--rot:${[-4, 3, -2, 5, -5, 2][i % 6]}deg;--pin:${t.c}">
      <i class="pin-head" aria-hidden="true"></i>
      <span class="q">“${t.short}”</span>
      <span class="by">${t.l ? `<img src="${logoSrc(t.l)}" alt="" loading="lazy">` : ''}<span><b>${t.n}</b><small>${t.s}</small></span></span>
    </button>`).join('');
  let dlg;
  const open = i => {
    const t = notes[i];
    if (!dlg) {
      dlg = document.createElement('div'); dlg.className = 'note-modal'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.nm-x')) closeD(); });
      addEventListener('keydown', e => { if (e.key === 'Escape' && dlg && !dlg.hidden) closeD(); });
    }
    dlg.innerHTML = `<div class="nm-card" style="--bg:${paper[i % paper.length]};--pin:${t.c}"><i class="pin-head" aria-hidden="true"></i><button type="button" class="nm-x" aria-label="Close">×</button><blockquote>${t.full}</blockquote><div class="who">${t.l ? `<img src="${logoSrc(t.l)}" alt="${t.s} logo">` : ''}<span><b>${t.n}</b><span>${t.r} · ${t.s}</span></span></div></div>`;
    dlg.hidden = false; document.body.style.overflow = 'hidden'; $('.nm-x', dlg).focus();
  };
  const closeD = () => { dlg.hidden = true; document.body.style.overflow = ''; };
  const fine = matchMedia('(pointer:fine)').matches;
  const narrow = matchMedia('(max-width: 700px)');
  if (narrow.matches) {
    /* Mobile: a pile of notes. Swipe the top one away and it goes to the back. */
    cork.classList.add('stack');
    const els = $$('.note', cork); let order = els.map((_, i) => i);
    const ui = document.createElement('div'); ui.className = 'stack-ui';
    ui.innerHTML = `<span class="stack-hint">Swipe the note</span><span class="stack-count" aria-live="polite"></span><button type="button" class="btn sun" id="stackNext">Next note →</button>`;
    cork.after(ui);
    const layout = () => {
      const h = Math.max(...els.map(e => e.offsetHeight));
      cork.style.height = (h + 70) + 'px';
      order.forEach((idx, k) => {
        const e = els[idx];
        e.style.zIndex = els.length - k;
        e.style.transform = `translate(${k * 5}px, ${k * 7}px) rotate(${k === 0 ? 0 : [-3, 2.5, -2, 3, -1.5][k % 5]}deg) scale(${1 - Math.min(k, 4) * .025})`;
        e.style.opacity = k > 3 ? 0 : 1;
        e.tabIndex = k === 0 ? 0 : -1; e.setAttribute('aria-hidden', k !== 0);
      });
      $('.stack-count', ui).textContent = `${order[0] + 1} / ${els.length}`;
    };
    const next = dir => {
      const top = els[order[0]];
      top.style.transition = 'transform .35s ease, opacity .35s';
      top.style.transform = `translate(${dir * 130}%, -20px) rotate(${dir * 18}deg)`; top.style.opacity = 0;
      setTimeout(() => { order.push(order.shift()); top.style.transition = ''; layout(); }, reduce ? 0 : 320);
    };
    $('#stackNext').onclick = () => next(1);
    els.forEach(e => {
      let sx = null, dx = 0;
      e.addEventListener('touchstart', ev => { if (e !== els[order[0]]) return; sx = ev.touches[0].clientX; dx = 0; e.style.transition = 'none'; }, { passive: true });
      e.addEventListener('touchmove', ev => { if (sx === null) return; dx = ev.touches[0].clientX - sx; e.style.transform = `translate(${dx}px, 0) rotate(${dx / 18}deg)`; }, { passive: true });
      e.addEventListener('touchend', () => {
        if (sx === null) return; sx = null; e.style.transition = '';
        if (Math.abs(dx) > 80) { e.dataset.swiped = '1'; next(Math.sign(dx)); setTimeout(() => delete e.dataset.swiped, 400); } else layout();
      });
      e.addEventListener('click', ev => { if (e.dataset.swiped || e !== els[order[0]]) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
    });
    addEventListener('load', layout); layout();
  }
  let z = 10;
  $$('.note', cork).forEach(n => {
    let sx, sy, ox = 0, oy = 0, moved = false, dragging = false;
    n.addEventListener('pointerdown', e => {
      if (!fine) return;
      dragging = true; moved = false; sx = e.clientX - ox; sy = e.clientY - oy; n.setPointerCapture(e.pointerId); n.style.zIndex = ++z; n.classList.add('lift');
    });
    n.addEventListener('pointermove', e => {
      if (!dragging) return;
      const nx = e.clientX - sx, ny = e.clientY - sy;
      if (Math.abs(nx - ox) + Math.abs(ny - oy) > 3) moved = true;
      ox = nx; oy = ny; n.style.translate = `${ox}px ${oy}px`;
    });
    const end = () => { if (!dragging) return; dragging = false; n.classList.remove('lift'); };
    n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end);
    n.addEventListener('click', e => { if (moved) { e.preventDefault(); moved = false; return; } open(+n.dataset.i); });
  });
}

/* ---------- F. Contact chooser ---------- */
const chooser = $('#chooser');
if (chooser) {
  const panes = { fair: $('#paneFair'), order: $('#paneOrder'), other: $('#paneOther') };
  $$('[data-pane]', chooser).forEach(b => b.addEventListener('click', () => {
    $$('[data-pane]', chooser).forEach(x => x.setAttribute('aria-selected', x === b));
    Object.entries(panes).forEach(([k, p]) => { p.hidden = k !== b.dataset.pane; if (!p.hidden) { p.classList.remove('pop'); void p.offsetWidth; p.classList.add('pop'); } });
  }));
}
$$('.simple-form').forEach(f => {
  f.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', f).forEach(inp => {
      const fld = inp.closest('.field'), bad = !inp.value.trim() || (inp.type === 'email' && !/^\S+@\S+\.\S+$/.test(inp.value));
      fld?.classList.toggle('err', bad); if (bad && ok) inp.focus(); if (bad) ok = false;
    });
    if (!ok) return;
    $$('.field, .btn', f).forEach(el => el.hidden = true);
    $('.simple-done', f).classList.add('on');
  });
  $$('input,textarea', f).forEach(i => i.addEventListener('input', () => i.closest('.field')?.classList.remove('err')));
});

/* ---------- Virtual tour of a fair (Book Fair Experience) ---------- */
const tourImg = $('#tourImg');
if (tourImg) {
  const SPOTS = [
    { x: 70, y: 44, c: '#FF5C8D', t: 'Picture books & board books', a: 'Ages 0–7', d: 'Touch-and-feel, pop-up, sound books and picture books, laid out flat so little ones can see every cover.' },
    { x: 45, y: 47, c: '#19B5BF', t: 'First readers & chapter books', a: 'Ages 5–11', d: 'Early readers, series pupils love, funny stories and adventures, sorted by reading level.' },
    { x: 26, y: 52, c: '#7B5BD6', t: 'Teen fiction & non-fiction', a: 'Ages 11+', d: 'Novels, graphic novels, science, history and revision guides for older pupils.' },
    { x: 8, y: 56, c: '#5DBB46', t: 'Books for teachers', a: 'For staff', d: 'Classroom reads, class sets and books to help teachers plan their English lessons.' },
    { x: 92, y: 84, c: '#FF8A2B', t: 'Best sellers & new releases', a: 'All ages', d: 'The books everyone is talking about this term, right where pupils walk in.' },
    { x: 83, y: 17, c: '#FFC21A', t: 'Pay point', a: 'John & Conor', d: 'Pupils and families pay here. We help every child choose, and keep a list for any book we need to order. Payment by <span class="pending">[card or cash]</span>.' }
  ];
  tourImg.insertAdjacentHTML('beforeend', SPOTS.map((p, i) => `<button type="button" class="hs" style="left:${p.x}%;top:${p.y}%;--hc:${p.c}" data-i="${i}" aria-label="${p.t}"><span>${i + 1}</span></button>`).join(''));
  const panel = $('#tourPanel'), dots = $$('.hs', tourImg);
  let cur = 0;
  const show = i => {
    cur = (i + SPOTS.length) % SPOTS.length; const p = SPOTS[cur];
    dots.forEach((d, k) => { d.classList.toggle('on', k === cur); d.setAttribute('aria-pressed', k === cur); });
    panel.style.setProperty('--hc', p.c);
    panel.innerHTML = `<span class="tp-num">${cur + 1}<small>/${SPOTS.length}</small></span><span class="tp-age">${p.a}</span><h3>${p.t}</h3><p>${p.d}</p>
      <div class="tp-nav"><button type="button" class="round" id="tpPrev" aria-label="Previous table"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg></button><button type="button" class="round" id="tpNext" aria-label="Next table"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>`;
    panel.classList.remove('pop'); void panel.offsetWidth; panel.classList.add('pop');
    $('#tpPrev').onclick = () => show(cur - 1); $('#tpNext').onclick = () => show(cur + 1);
  };
  dots.forEach(d => d.addEventListener('click', () => show(+d.dataset.i)));
  show(0);
}

/* ---------- Poster preview (Book Fair Experience) ---------- */
const poster = $('#posterCard');
if (poster) {
  const inSchool = $('#p-school'), inDate = $('#p-date'), inDays = $('#p-days');
  $('#p-schools').innerHTML = SCHOOLS.map(s => `<option value="${s.name}">`).join('');
  // default date: the first Monday of next month
  const d0 = new Date(); d0.setMonth(d0.getMonth() + 1, 1); while (d0.getDay() !== 1) d0.setDate(d0.getDate() + 1);
  inDate.value = d0.toISOString().slice(0, 10);
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const schoolDays = (start, n) => { const out = [new Date(start)]; const d = new Date(start); while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) out.push(new Date(d)); } return out; };
  const fmtRange = () => {
    if (!inDate.value) return null;
    const [y, m, dd] = inDate.value.split('-').map(Number), days = schoolDays(new Date(y, m - 1, dd), +inDays.value);
    const a = days[0], b = days[days.length - 1];
    if (days.length === 1) return `${a.getDate()} ${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
    const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const spansWeekend = Math.round((b - a) / 864e5) + 1 > days.length;  // the fair skips a weekend
    if (spansWeekend) return `${WD[a.getDay()]} ${a.getDate()}${a.getMonth() !== b.getMonth() ? ' ' + MONTHS[a.getMonth()].slice(0, 3) : ''} – ${WD[b.getDay()]} ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
    if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${b.getDate()} ${MONTHS[a.getMonth()]} ${a.getFullYear()}`;
    return `${a.getDate()} ${MONTHS[a.getMonth()].slice(0, 3)} – ${b.getDate()} ${MONTHS[b.getMonth()].slice(0, 3)} ${b.getFullYear()}`;
  };
  // decorative QR-style pattern (the real poster carries a working QR code to the school's shop page)
  const qr = seed => {
    let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const N = 17, cells = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const fin = (r < 5 && c < 5) || (r < 5 && c > N - 6) || (r > N - 6 && c < 5);
      let on;
      if (fin) { const rr = r < 5 ? r : r - (N - 5), cc = c < 5 ? c : c - (N - 5); on = rr === 0 || rr === 4 || cc === 0 || cc === 4 || (rr === 2 && cc === 2); }
      else { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; on = (h >>> 0) % 100 < 46; }
      cells.push(`<b${on ? ' class="on"' : ''}></b>`);
    }
    $('#pstQr').innerHTML = cells.join('');
  };
  const update = () => {
    const name = inSchool.value.trim();
    $('#pstSchool').textContent = name || 'Your School';
    poster.style.setProperty('--len', Math.max(10, (name || 'Your School').length));
    $('#pstDate span').textContent = fmtRange() || 'Pick your dates';
    const match = SCHOOLS.find(s => s.name.toLowerCase() === name.toLowerCase());
    const lg = $('#pstLogo'); if (match) { lg.src = logoSrc(match.logo); lg.hidden = false; } else lg.hidden = true;
    qr(name + inDate.value);
    poster.classList.remove('bump'); void poster.offsetWidth; poster.classList.add('bump');
  };
  [inSchool, inDate, inDays].forEach(el => el.addEventListener('input', update));
  $$('#pSwatches button').forEach(b => b.addEventListener('click', () => {
    $$('#pSwatches button').forEach(x => x.setAttribute('aria-checked', x === b));
    poster.style.setProperty('--pc', b.dataset.c); poster.style.setProperty('--pink', b.dataset.ink);
    poster.dataset.dark = b.dataset.ink === '#FFFFFF' ? '1' : '';
  }));
  $('#posterBook').addEventListener('click', () => {
    const name = inSchool.value.trim(), f = $('#f-school'); if (f && name) f.value = name;
    if (inDate.value) {
      const m = MONTHS[+inDate.value.split('-')[1] - 1], sel = $('#f-month'); if (sel) sel.value = ['July', 'August'].includes(m) ? '' : m;
      const msg = $('#f-msg'); if (msg) msg.value = (`Preferred dates: ${fmtRange()}. ` + msg.value.replace(/^Preferred dates: [^.]+\. ?/, '')).trim();
      setMonthBanner(fmtRange(), name || '');
    }
  });
  update();
}

observeReveal();
