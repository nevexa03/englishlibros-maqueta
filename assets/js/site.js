/* English Libros mockup: shared behaviour for every page.
   Each block only runs when its section exists on the page. */
document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Data ---------- */
const REG = {
  madrid: ['Madrid', '#7B5BD6'], cat: ['Catalonia', '#FF5C8D'], val: ['Valencia region', '#19B5BF'],
  mur: ['Murcia', '#FF8A2B'], and: ['Andalusia', '#E0A800'], bal: ['Balearic Islands', '#5DBB46'], pt: ['Portugal', '#1B2550']
};
const SCHOOLS = [
  ['International English School of Castellón', 'Castellón', 'iep-castellon', 'val'],
  ["King's College School La Moraleja", 'Madrid', 'kings', 'madrid'],
  ['St. George Madrid', 'Madrid', 'st-george', 'madrid'],
  ['St. George Barcelona', 'Barcelona', 'st-george', 'cat'],
  ['The British School of Barcelona', 'Sitges · Barcelona', 'bsb', 'cat'],
  ['Laude San Pedro International College', 'Málaga', 'laude', 'and'],
  ['Swans International School', 'Marbella', 'swans', 'and'],
  ['Morna International College', 'Ibiza', 'morna', 'bal'],
  ['British School of Córdoba', 'Córdoba', 'cordoba', 'and'],
  ["King's College School Murcia", 'Murcia', 'kings', 'mur'],
  ['Caxton College', 'Valencia', 'caxton', 'val'],
  ['Magno International School', 'Elche', 'magno', 'val'],
  ['Nobel Algarve British International School', 'Algarve · Portugal', 'nobel', 'pt'],
  ['British School of Costa Daurada', 'Tarragona', 'costa-daurada', 'cat'],
  ['Iale International School', 'Valencia', 'iale', 'val'],
  ['La Devesa School', 'Valencia', 'la-devesa', 'val'],
  ['Newton College', 'Elche', 'newton', 'val']
].map(([name, city, logo, reg], i) => ({ name, city, logo, reg, i }));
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
  const seen = new Set(), uniq = SCHOOLS.filter(s => !seen.has(s.logo) && seen.add(s.logo));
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
    let d = `M${start[0]},${start[1]}`;
    for (let i = 1; i < all.length; i++) {
      const [x0, y0] = all[i - 1], [x1, y1] = all[i], s = i % 2 ? 1 : -1;
      d += wide ? ` C${x0 + (x1 - x0) / 2},${y0 - 44 * s} ${x1 - (x1 - x0) / 2},${y1 + 44 * s} ${x1},${y1}`
                : ` C${x0 + 20 * s},${y0 + (y1 - y0) / 2} ${x1 - 20 * s},${y1 - (y1 - y0) / 2} ${x1},${y1}`;
    }
    road.innerHTML = `<path class="base" d="${d}"/><path class="done" d="${d}"/><path class="lane" d="${d}"/>` +
      pts.map((p, i) => `<g class="stop" style="--c:${getComputedStyle(cards[i]).getPropertyValue('--c')}"><circle cx="${p[0]}" cy="${p[1]}" r="${wide ? 22 : 17}"/><text x="${p[0]}" y="${p[1]}">${i + 1}</text></g>`).join('');
    path = $('.base', road); done = $('.done', road); L = path.getTotalLength();
    done.style.strokeDasharray = L;
    stopLen = pts.map(p => { let best = 0, bd = 1e9; for (let k = 0; k <= 300; k++) { const l = L * k / 300, q = path.getPointAtLength(l), dd = (q.x - p[0]) ** 2 + (q.y - p[1]) ** 2; if (dd < bd) { bd = dd; best = l; } } return best; });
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
  addEventListener('resize', layout);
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
    const v = +range.value, sel = $('#q-pupils');
    if (sel) sel.value = v < 200 ? 'Under 200' : v <= 500 ? '200–500' : v <= 1000 ? '500–1,000' : 'Over 1,000';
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
    `<div class="logo-tile more rv"><span class="pending">[+63 more]</span><span>Logos coming soon</span></div>`;
}

/* ---------- Partners map: clusters + zoom ---------- */
const svg = $('#map');
if (svg && window.MAP) {
  const NS = 'http://www.w3.org/2000/svg', M = window.MAP;
  const pts = SCHOOLS.map((s, i) => ({ ...s, x: M.pins[i].x, y: M.pins[i].y }));
  pts.forEach(s => { if (s.logo === 'newton') { s.x += 6; s.y += 4; } });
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
  setVB(); render();
  addEventListener('resize', () => { render(); if (selected) place(selected); });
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

/* ---------- Back to top ---------- */
$('#toTop')?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

/* ---------- WhatsApp hint ---------- */
setTimeout(() => { const w = $('#waFloat'); if (!w) return; w.classList.add('hint'); setTimeout(() => w.classList.remove('hint'), 4000); }, 5000);

observeReveal();
