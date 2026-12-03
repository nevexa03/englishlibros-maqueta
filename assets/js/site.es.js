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
  madrid: ['Madrid', '#7B5BD6'], cat: ['Cataluña', '#FF5C8D'], val: ['Comunidad Valenciana', '#19B5BF'],
  mur: ['Murcia', '#FF8A2B'], and: ['Andalucía', '#E0A800'], bal: ['Islas Baleares', '#5DBB46'], pt: ['Portugal', '#1B2550']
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
const logoSrc = l => `../assets/logos/${l}.webp`;

const QUOTES = [
  { short: "English Libros lleva 3 años visitando nuestro colegio y siempre hay mucha emoción antes, durante y después de su llegada. Se han convertido en una parte importante de nuestro calendario escolar.",
    full: "English Libros lleva 3 años visitando nuestro colegio y siempre hay mucha emoción antes, durante y después de su llegada. Traen una gran variedad de libros para niños de todas las edades y siempre les ayudan a encontrar libros que les interesen y les enganchen. John y Conor están muy pendientes de lo que necesitan los alumnos, tratan genial a los niños y responden encantados a sus infinitas preguntas. Se han convertido en una parte importante de nuestro calendario escolar y siempre esperamos sus visitas.",
    n: 'Gilly Clifford', r: 'Coordinación de Inglés', s: 'The British School of Barcelona (Sitges)', l: 'bsb', c: '#FF5C8D' },
  { short: "Dos veces al año recibimos con mucha ilusión a John y a su familia en Morna. Su selección, elegida con mucho cuidado, engancha a todos los lectores, desde los más pequeños hasta los adolescentes. ¡Ya estamos deseando que vuelva!",
    full: "Dos veces al año recibimos con mucha ilusión a John y a su familia de English Libros en Morna International College, en Ibiza. Sus visitas son siempre uno de los momentos favoritos de nuestros alumnos, porque trae una colección de libros fantástica para todas las edades, desde los más pequeños hasta los adolescentes. Poder explorar y hojear un libro de verdad sigue despertando la alegría y el amor por la lectura en nuestros niños. Su selección, elegida con mucho cuidado, engancha a todos los lectores, y siempre hay algo especial para cada uno. ¡Ya estamos deseando que vuelva!",
    n: 'Fiona Robertson', r: 'Dirección de Primaria', s: 'Morna International College, Ibiza', l: 'morna', c: '#5DBB46' },
  { short: "Los alumnos se fueron con sus libros en la mano y con más ganas que nunca de leer en inglés. Queremos dar las gracias a John y a Conor porque todo salió perfecto.",
    full: "La feria terminó con una sensación general de logro e inspiración: los alumnos se fueron con sus libros en la mano y con más ganas que nunca de leer en inglés. Queremos dar las gracias a John y a Conor, de English Libros, porque todo salió perfecto. Fue un gran recordatorio de lo importante que es fomentar la lectura, no solo para los resultados académicos, sino por el puro placer y la confianza que aporta.",
    n: "Paul O'Neil", r: 'Docente', s: 'La Devesa School', l: 'la-devesa', c: '#19B5BF' },
  { short: "En cuanto empezamos a colgar los carteles, la emoción de los niños no para de crecer. ¡Tenemos mucha suerte de que nos visiten 3 veces al año! ¡Gracias, John y Conor!",
    full: "Después de la pandemia nos preguntábamos cómo podríamos ofrecer a nuestros niños una buena y amplia selección de libros en inglés, ¡y entonces encontramos English Libros! John y Conor no solo traen una selección enorme de libros, sino que además trabajan con nuestros niños con una sonrisa y se nota que disfrutan de verdad con lo que hacen. En cuanto empezamos a colgar los carteles, la emoción de los niños no para de crecer con todos los libros nuevos. ¡Tenemos mucha suerte de que nos visiten 3 veces al año! ¡Gracias, John y Conor!",
    n: 'Brad Walmsey', r: 'Docente', s: 'St. George Barcelona', l: 'st-george', c: '#7B5BD6' },
  { short: "No hay nada como la experiencia de mirar, tocar y hojear las páginas de un libro de verdad. ¡Larga vida a English Libros!",
    full: "En estos tiempos de recursos online y tecnología, no hay nada como la experiencia de mirar, admirar, tocar y hojear las páginas de un libro de verdad y disfrutarlo con todos los sentidos. Larga vida a English Libros, que acerca estas experiencias únicas y el amor por la lectura a los más pequeños.",
    n: 'Anne Scott', r: 'Docente', s: 'Newton College', l: 'newton', c: '#FF8A2B' }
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
    const forms = [...document.querySelectorAll('#quick, #book, #chooser, #mapBox')];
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
const fmt = n => n.toLocaleString('es-ES', { useGrouping: 'always' });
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
const heroVid = $('.hero-video');
if (heroVid) {
  heroVid.muted = true;  // some phones only autoplay when muted is set from script too
  if (reduce) { heroVid.removeAttribute('autoplay'); heroVid.pause(); }
  else { const go = () => heroVid.play().catch(() => {}); go(); heroVid.addEventListener('canplay', go, { once: true }); addEventListener('touchstart', go, { once: true, passive: true }); }
}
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
  const extra = { short: '', full: "¡Muchísimas gracias por los libros! Tengo un alumno al que le cuesta mucho motivarse para leer y no es fácil encontrar libros que le gusten. ¡Está muy ilusionado por leer los dos! ¡Habéis hecho muy feliz a esta profe de Year 4!", n: 'Allyra Van Zwienen', r: 'Docente de Year 4', s: 'Colegio colaborador', l: null, c: '#FFC21A' };
  tg.innerHTML = [...QUOTES, extra].map((t, i) => `<figure class="t-card rv${i === 1 ? ' hl' : ''}" style="--c:${t.c}"><blockquote>${t.full}</blockquote><figcaption class="who">${t.l ? `<img src="${logoSrc(t.l)}" alt="${t.s} logo" loading="lazy">` : ''}<span><b>${t.n}</b><span>${t.r} · ${t.s}</span></span></figcaption></figure>`).join('');
}

/* ---------- Best sellers ---------- */
const bk = $('#books');
if (bk) {
  const BOOKS = [
    { h: 'the-gloriumptious-worlds-of-roald-dahl', t: 'The Gloriumptious Worlds of Roald Dahl', p: 16, a: '5–11 años', bg: '#FFF3CC' },
    { h: 'roar-with-zog-magical-sound-book', t: 'Roar with Zog: Magical Sound Book', p: 15, a: '3–7 años', bg: '#DDF5F6' },
    { h: 'harry-potter-hogwarts-a-movie-scrapbook', t: 'Harry Potter: Hogwarts, A Movie Scrapbook', p: 17, a: '7–13 años', bg: '#ECE6FA' },
    { h: 'the-big-big-dinosaur-dig', t: 'The Big, Big Dinosaur Dig', p: 16, a: '3–7 años', bg: '#FFE3EC' }
  ];
  bk.innerHTML = BOOKS.map((b, i) => `
  <a class="book rv" href="https://englishlibros.com/products/${b.h}" target="_blank" rel="noopener" style="transition-delay:${i * 80}ms">
    <div class="cover" style="--bgc:${b.bg}">
      <span class="age">${b.a}</span>${i === 0 ? '<span class="badge">MÁS VENDIDO</span>' : ''}
      <div class="inner"><img class="page" src="../assets/books/${b.h}-2.webp" alt="" loading="lazy"><img class="front" src="../assets/books/${b.h}-1.webp" alt="${b.t} book cover" loading="lazy"><span class="spine"></span></div>
    </div>
    <h3>${b.t}</h3>
    <div class="meta"><span class="price">${b.p.toFixed(2).replace('.', ',')} €</span><span class="view">Ver libro →</span></div>
  </a>`).join('');
}

/* ---------- Logo wall ---------- */
const lw = $('#logoWall');
if (lw) {
  lw.innerHTML = SCHOOLS.map(s => `<div class="logo-tile rv"><img src="${logoSrc(s.logo)}" alt="" loading="lazy"><b>${s.name}</b><small>${s.city}</small></div>`).join('');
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
        el.setAttribute('class', 'cluster'); el.setAttribute('aria-label', `${g.length} colegios cerca de ${g[0].city}. Acercar`);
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
  chips.innerHTML = [['', 'Toda España y Portugal']].concat(Object.entries(REG).map(([k, v]) => [k, v[0]]))
    .map(([k, l], i) => `<button type="button" class="chip" data-r="${k}" aria-pressed="${i === 0}">${l}</button>`).join('');
  $$('.chip', chips).forEach(c => c.addEventListener('click', () => {
    $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', x === c)); hide(); hint?.classList.add('off');
    const r = c.dataset.r; if (!r) return animate({ ...FULL });
    { const g = pts.filter(p => p.reg === r); zoomTo(g, g.length > 1 ? 'cluster' : 200); }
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
        : `<li class="none">Aún no está en el mapa. <a href="book-fair-experience.html#book">Lleva una feria a tu colegio →</a></li>`;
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
    next.firstChild.textContent = n === 2 ? 'Enviar solicitud ' : 'Siguiente ';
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
      lb.innerHTML = `<img alt=""><button class="lb-btn lb-x" aria-label="Cerrar">×</button><button class="lb-btn lb-p" aria-label="Foto anterior">‹</button><button class="lb-btn lb-n" aria-label="Foto siguiente">›</button>`;
      document.body.appendChild(lb);
      $('.lb-x', lb).onclick = close; $('.lb-p', lb).onclick = () => open(li - 1); $('.lb-n', lb).onclick = () => open(li + 1);
      lb.addEventListener('click', e => { if (e.target === lb) close(); });
    }
    lb.hidden = false; $('img', lb).src = img.src.replace(/-(600|1000)\.webp$/, '.webp'); $('img', lb).alt = img.alt; document.body.style.overflow = 'hidden'; $('.lb-x', lb).focus();
  };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; items[li].focus(); };
  items.forEach((b, i) => b.addEventListener('click', () => open(i)));
  addEventListener('keydown', e => { if (!lb || lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') open(li + 1); if (e.key === 'ArrowLeft') open(li - 1); });
}

/* ---------- Gallery: show all photos on phones ---------- */
$('#galleryMore')?.addEventListener('click', e => { $('#gallery').classList.remove('collapsed'); e.currentTarget.hidden = true; });

/* ---------- Fair reel (Book Fair Experience) ---------- */
const reel = $('#reelVideo'), reelBtn = $('#reelPlay');
if (reel && reelBtn) {
  const sync = () => reelBtn.closest('.reel-phone').classList.toggle('playing', !reel.paused);
  reelBtn.addEventListener('click', () => { reel.controls = true; reel.play(); });
  reel.addEventListener('play', sync); reel.addEventListener('pause', sync); reel.addEventListener('ended', sync);
}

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
    return hi === '13+' ? `${lo}+ años` : `${lo}–${hi} años`;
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
    res.classList.add('on'); res.innerHTML = `<div class="thinking"><span></span><span></span><span></span><p>Buscando en nuestras estanterías…</p></div>`;
    t = setTimeout(show, reduce ? 0 : 750);
  }
  function show() {
    const fits = DB.filter(b => b.tags.includes(age));
    const scored = fits.map((b, i) => ({ b, s: (LOVES[love](b) ? 2 : 0) + (b.tags.includes('Picture Books') ? 0 : .1) - i / 1000 })).sort((x, y) => y.s - x.s);
    const top = scored.slice(0, 3).map(x => x.b), exact = scored[0] && scored[0].s >= 2;
    if (!top.length) { res.innerHTML = '<p>Aún no hay resultados. Echa un vistazo a todos los libros.</p>'; return; }
    const [m, ...alts] = top;
    res.innerHTML = `
      <p class="f-title">${exact ? 'Nuestra recomendación' : 'Lo que más se parece'}</p>
      <a class="f-main" href="https://englishlibros.com/products/${m.h}" target="_blank" rel="noopener">
        <img src="${__img(`../assets/books/${m.h}-1.webp`)}" alt="${m.t} book cover">
        <span><b>${m.t}</b><small>${ageLabel(m)}</small><em>${m.p.toFixed(2).replace('.', ',')} €</em><span class="btn sun">Ver libro →</span></span>
      </a>
      ${alts.length ? `<p class="f-also">También le puede gustar</p><div class="f-alts">${alts.map(a => `<a href="https://englishlibros.com/products/${a.h}" target="_blank" rel="noopener"><img src="${__img(`../assets/books/${a.h}-1.webp`)}" alt=""><span>${a.t}</span></a>`).join('')}</div>` : ''}`;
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
$('#f-month')?.addEventListener('change', e => setMonthBanner(e.target.value ? e.target.selectedOptions[0].text : ''));
const cal = $('#fairCal');
if (cal) {
  const M = [
    ['Sep', 'Septiembre', 'Feria de vuelta al cole', 'Empieza el curso con libros nuevos para cada clase y una estantería renovada en la biblioteca.', ['Autumn'], '#19B5BF'],
    ['Oct', 'Octubre', 'Feria de historias de miedo', 'Lecturas de Halloween, monstruos y misterios. Siempre triunfa en Primaria.', ['Autumn'], '#FF8A2B'],
    ['Nov', 'Noviembre', 'Feria de regalos de Navidad', 'Las familias compran libros para regalar en Navidad. Uno de nuestros meses con más ferias.', ['Autumn', 'Before Christmas'], '#FF5C8D'],
    ['Dic', 'Diciembre', 'Feria de Navidad', 'Libros navideños y regalos antes de las vacaciones. ¡Reserva pronto!', ['Before Christmas'], '#5DBB46'],
    ['Ene', 'Enero', 'Año nuevo, libros nuevos', 'Un buen comienzo después de las vacaciones, perfecto para nuevos retos de lectura.', ['Spring'], '#7B5BD6'],
    ['Feb', 'Febrero', 'Feria del reto lector', 'Arranca un reto de lectura con libros para cada nivel.', ['Spring'], '#19B5BF'],
    ['Mar', 'Marzo', 'Feria del World Book Day', 'Celebra el World Book Day de los colegios británicos con una feria para todo el colegio.', ['Spring', 'World Book Day'], '#FFC21A'],
    ['Abr', 'Abril', 'Feria del Día del Libro', 'Sant Jordi y el 23 de abril: la semana perfecta para los libros.', ['Spring'], '#FF5C8D'],
    ['May', 'Mayo', 'Feria de lecturas de verano', 'Prepara a tus alumnos para las vacaciones con libros para llevarse a casa.', ['Summer'], '#5DBB46'],
    ['Jun', 'Junio', 'Feria de fin de curso', 'Termina el curso celebrando la lectura.', ['Summer'], '#FF8A2B']
  ];
  const grid = $('#calGrid', cal), panel = $('#calPanel', cal);
  grid.innerHTML = M.map((m, i) => `<button type="button" class="cal-m" data-i="${i}" style="--c:${m[5]}" aria-pressed="false"><b>${m[0]}</b><span>${m[2]}</span></button>`).join('');
  let cur = null;
  const sel = i => {
    cur = i; const m = M[i];
    $$('.cal-m', grid).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    panel.style.setProperty('--c', m[5]);
    panel.innerHTML = `<span class="cal-tag">${m[1]}</span><h3>${m[2]}</h3><p>${m[3]}</p><p class="calc-note">Las fechas vuelan: nuestros colegios reservan cada seis meses, así que pregunta pronto.</p><button type="button" class="btn" id="calBook">Reservar en ${m[1].toLowerCase()} →</button>`;
    panel.classList.remove('pop'); void panel.offsetWidth; panel.classList.add('pop');
    $('#calBook').onclick = () => {
      const sel = $('#f-month'); if (sel) sel.selectedIndex = i + 1;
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
  const notes = [...QUOTES, { short: "¡Muchísimas gracias por los libros! ¡Habéis hecho muy feliz a esta profe de Year 4!", full: "¡Muchísimas gracias por los libros! Tengo un alumno al que le cuesta mucho motivarse para leer y no es fácil encontrar libros que le gusten. ¡Está muy ilusionado por leer los dos! ¡Habéis hecho muy feliz a esta profe de Year 4!", n: 'Allyra Van Zwienen', r: 'Docente de Year 4', s: 'Colegio colaborador', l: null, c: '#FFC21A' }];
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
    ui.innerHTML = `<span class="stack-hint">Desliza la nota</span><span class="stack-count" aria-live="polite"></span><button type="button" class="btn sun" id="stackNext">Siguiente nota →</button>`;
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
    { x: 70, y: 44, c: '#FF5C8D', t: 'Álbumes ilustrados y libros para bebés', a: '0–7 años', d: 'Libros con texturas, pop-up, con sonidos y álbumes ilustrados, colocados en plano para que los más pequeños vean todas las portadas.' },
    { x: 45, y: 47, c: '#19B5BF', t: 'Primeros lectores y novelas por capítulos', a: '5–11 años', d: 'Primeras lecturas, las colecciones que más gustan, historias divertidas y aventuras, ordenadas por nivel de lectura.' },
    { x: 26, y: 52, c: '#7B5BD6', t: 'Novela juvenil y divulgación', a: '11+ años', d: 'Novelas, novelas gráficas, ciencia, historia y libros de repaso para los mayores.' },
    { x: 8, y: 56, c: '#5DBB46', t: 'Libros para profesores', a: 'Para el claustro', d: 'Lecturas para el aula, packs para la clase y libros para preparar las clases de inglés.' },
    { x: 92, y: 84, c: '#FF8A2B', t: 'Los más vendidos y novedades', a: 'Todas las edades', d: 'Los libros de los que todo el mundo habla este trimestre, justo en la entrada.' },
    { x: 83, y: 17, c: '#FFC21A', t: 'Caja', a: 'Nuestro equipo', d: 'Los alumnos pagan con el dinero de su sobre de English Libros. Los padres que vengan al final del día pueden pagar con tarjeta o Bizum.' }
  ];
  tourImg.insertAdjacentHTML('beforeend', SPOTS.map((p, i) => `<button type="button" class="hs" style="left:${p.x}%;top:${p.y}%;--hc:${p.c}" data-i="${i}" aria-label="${p.t}"><span>${i + 1}</span></button>`).join(''));
  const panel = $('#tourPanel'), dots = $$('.hs', tourImg);
  let cur = 0;
  const show = i => {
    cur = (i + SPOTS.length) % SPOTS.length; const p = SPOTS[cur];
    dots.forEach((d, k) => { d.classList.toggle('on', k === cur); d.setAttribute('aria-pressed', k === cur); });
    panel.style.setProperty('--hc', p.c);
    panel.innerHTML = `<span class="tp-num">${cur + 1}<small>/${SPOTS.length}</small></span><span class="tp-age">${p.a}</span><h3>${p.t}</h3><p>${p.d}</p>
      <div class="tp-nav"><button type="button" class="round" id="tpPrev" aria-label="Mesa anterior"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg></button><button type="button" class="round" id="tpNext" aria-label="Mesa siguiente"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>`;
    panel.classList.remove('pop'); void panel.offsetWidth; panel.classList.add('pop');
    $('#tpPrev').onclick = () => show(cur - 1); $('#tpNext').onclick = () => show(cur + 1);
  };
  dots.forEach(d => d.addEventListener('click', () => show(+d.dataset.i)));
  show(0);
}

observeReveal();

/* ---------- Footer shelf wave (phones) ---------- */
(() => {
  const shelf = document.querySelector('.bookshelf');
  if (!shelf || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const mq = matchMedia('(max-width: 900px)');
  const books = [...shelf.querySelectorAll('a[data-age]')];
  books.forEach((b, i) => b.style.setProperty('--i', i));
  const bubble = document.createElement('span');
  bubble.className = 'shelf-bubble'; bubble.setAttribute('aria-hidden', 'true');
  shelf.appendChild(bubble);
  let visible = false, timer = null, last = -1;
  const wait = ms => new Promise(r => { timer = setTimeout(r, ms); });
  const clear = () => { shelf.classList.remove('waving'); books.forEach(b => b.classList.remove('pick')); bubble.classList.remove('show'); };
  async function loop() {
    while (visible && mq.matches) {
      shelf.classList.add('waving');
      await wait(books.length * 90 + 850);
      shelf.classList.remove('waving');
      if (!visible) break;
      let k; do { k = Math.floor(Math.random() * books.length); } while (k === last && books.length > 1);
      last = k;
      const b = books[k], a = b.dataset.age;
      b.classList.add('pick');
      bubble.textContent = `¿${a} años? ¡Tócame!`;
      const centre = b.offsetLeft + b.offsetWidth / 2, half = bubble.offsetWidth / 2 + 4;
      const x = Math.min(Math.max(centre, half), shelf.clientWidth - half);
      bubble.style.left = x + 'px';
      bubble.style.setProperty('--tail', `calc(50% + ${centre - x}px)`);
      bubble.style.top = (shelf.clientHeight - b.offsetHeight - 22 - 52) + 'px';
      bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show');
      await wait(2800);
      clear();
      await wait(2200);
    }
    timer = null;
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !timer && mq.matches) loop();
    if (!visible) { clearTimeout(timer); timer = null; clear(); }
  }, { threshold: 0.6 }).observe(shelf);
})();
