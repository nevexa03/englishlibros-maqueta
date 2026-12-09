"""Builds the static mockup pages from src/ (partials, snippets, pages)."""
import json, re, os, html as H
import sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src'))
from i18n_es import TR, JS
ROOT = os.path.dirname(os.path.abspath(__file__))
S = lambda *p: os.path.join(ROOT, 'src', *p)
read = lambda p: open(p, encoding='utf-8').read()
ALIAS = {'form': 'form-full', 'form-light': 'form-full'}

def expand(html, depth=0):
    def rep(m):
        name = m.group(1)
        body = read(S('snippets', ALIAS.get(name, name) + '.html'))
        if name == 'form-light':
            body = body.replace('class="form-card"', 'class="form-card light"', 1)
        return expand(body, depth + 1)
    return re.sub(r'\{\{> ([a-z\-]+)\}\}', rep, html)


FOCUS = {'fair-courtyard-long': '50% 60%', 'fair-atrium-crates': '50% 60%', 'fair-hall-dogman': '50% 60%', 'stand-tablecloth-full': '50% 62%', 'pupils-reading-circle': '50% 45%', 'fair-outdoor-tree': '50% 72%', 'fair-hall-above': '50% 72%', 'pupils-picture-book-two': '50% 55%', 'fair-courtyard-stand': '50% 70%', 'pupil-bag-reading': '50% 45%', 'fair-crates-row': '50% 55%', 'pupil-bag-top': '50% 50%', 'fair-hall-colour': '50% 60%', 'books-comics': '50% 40%', 'books-crates-closeup': '50% 55%', 'fair-long-tables': '50% 45%', 'pupils-floor-reading': '50% 45%', 'fair-library-stand': '50% 55%', 'fair-hall-crates': '50% 60%', 'pupils-window-reading': '50% 45%', 'pupils-picture-book-top': '50% 50%', 'books-closeup': '50% 50%', 'conor': '50% 28%', 'john': '50% 28%', 'fair-books-tables': '50% 60%', 'fair-hall': '55% 50%', 'fair-hall-glass': '50% 65%', 'fair-tables': '50% 58%', 'fair-team': '50% 42%', 'fair-tom-gates': '53% 64%', 'ig-boy-browsing': '55% 45%', 'ig-crates': '50% 55%', 'ig-girl-browsing': '45% 40%', 'ig-kids-browsing': '62% 50%', 'ig-outdoor-fair': '50% 42%', 'kids-teen-table': '45% 50%', 'pupil-picture-books': '42% 50%', 'pupil-reading-open': '55% 62%', 'pupil-two-books': '50% 38%', 'pupils-choosing-table': '40% 55%', 'pupils-floor-top': '50% 50%', 'pupils-reading-floor': '55% 50%', 'reel-boy-book': '30% 30%', 'reel-girl-sound-book': '58% 38%', 'reel-girls-reading': '62% 42%', 'stand-outdoor': '50% 68%', 'stand-team': '50% 33%', 'team-friend': '50% 16%', 'cristian-john': '50% 30%', 'merch-keyrings': '45% 62%', 'conor-outdoor': '50% 30%', 'pupil-reign-of-terror': '55% 30%', 'pupils-two-girls': '50% 42%', 'fair-outdoor-crates': '50% 58%', 'fair-picture-books-table': '50% 55%', 'fair-girls': '62% 40%', 'pupils-window-reading': '50% 50%'}

def responsive(page):
    """Give every large photo 600/1000/full-size versions so each screen downloads only what it needs."""
    def rep(m):
        tag, name = m.group(0), m.group(1)
        if name in FOCUS and 'object-position' not in tag:
            tag = tag.replace('<img ', f'<img style="object-position:{FOCUS[name]}" ', 1)
        if 'srcset=' in tag or not os.path.exists(os.path.join(ROOT, 'assets', 'img', name + '-600.webp')):
            return tag
        from PIL import Image
        w = Image.open(os.path.join(ROOT, 'assets', 'img', name + '.webp')).width
        # tiles in grids are shown small; heroes and single photos up to half the screen
        sizes = '(max-width: 700px) 60vw, 34vw'
        ds = re.search(r' data-sizes="([^"]+)"', tag)
        if ds:
            sizes = ds.group(1); tag = tag.replace(ds.group(0), '', 1)
        srcset = f'assets/img/{name}-600.webp 600w, assets/img/{name}-1000.webp 1000w, assets/img/{name}.webp {w}w'
        if os.path.exists(os.path.join(ROOT, 'assets', 'img', name + '-320.webp')):
            srcset = f'assets/img/{name}-320.webp 320w, ' + srcset
        return tag.replace(f'src="assets/img/{name}.webp"', f'src="assets/img/{name}-1000.webp" srcset="{srcset}" sizes="{sizes}"', 1)
    return re.sub(r'<img [^>]*src="assets/img/([a-z0-9\-]+)\.webp"[^>]*>', rep, page)

ATTRS = ('alt', 'placeholder', 'aria-label', 'title', 'content')
MISSING = set()
def translate(page):
    """Replace whole text nodes and whole attribute values that have a Spanish translation."""
    out, pos, skip = [], 0, 0
    for m in re.finditer(r'<[^>]+>', page):
        out.append(tr_text(page[pos:m.start()]) if not skip else page[pos:m.start()])
        tag = m.group(0); low = tag.lower()
        if re.match(r'<(script|style)\b', low): skip += 1
        elif re.match(r'</(script|style)\b', low): skip -= 1
        else:
            tag = re.sub(r'\b(' + '|'.join(ATTRS) + r')="([^"]*)"', lambda a: a.group(1) + '="' + H.escape(TR.get(H.unescape(a.group(2)), H.unescape(a.group(2))), quote=True) + '"', tag)
        out.append(tag); pos = m.end()
    out.append(page[pos:])
    return ''.join(out)
def tr_text(seg):
    core = seg.strip()
    if not core: return seg
    key = H.unescape(core)
    if key in TR:
        return seg[:len(seg) - len(seg.lstrip())] + H.escape(TR[key], quote=False) + seg[len(seg.rstrip()):]
    if re.search('[A-Za-z]{3}', key): MISSING.add(key)
    return seg

for fn in sorted(os.listdir(S('pages'))):
    raw = read(S('pages', fn))
    meta_line, body = raw.split('\n', 1)
    meta = json.loads(meta_line)
    tail = '' if meta['nav'] in ('home', 'legal') else '{{> cta}}'
    html = read(S('partials', 'top.html')) + expand(body + tail) + read(S('partials', 'bottom.html'))
    vars = {'lang-en': fn, 'lang-es': 'es/' + fn, 'cur-en': ' aria-current="true"', 'cur-es': '',
            'nav': meta['nav'], 'crumb-home': meta.get('crumb-home', 'Home'), 'title': meta['title'], 'desc': meta['desc'], 'page-es': meta['page-es'],
            'cta-title': meta.get('cta-title', ''), 'testi-link': meta.get('testi-link', ''),
            'extra-scripts': '<script src="assets/js/map-data.js"></script>\n' if meta['nav'] == 'partners' else ''}
    for k in ['bfe', 'partners', 'testimonials', 'about', 'shop', 'contact']:
        vars['nav-' + k] = ' aria-current="page"' if meta['nav'] == k else ''
    html = re.sub(r'\{\{([a-z\-]+)\}\}', lambda m: vars[m.group(1)], html)
    left = re.findall(r'\{\{[^}]*\}\}', html)
    assert not left, (fn, left)
    html = responsive(html)
    open(os.path.join(ROOT, fn), 'w', encoding='utf-8').write(html)
    print('built', fn, len(html))

    # ---- Spanish version ----
    es_body = os.path.join(ROOT, 'src', 'pages_es', fn)
    if os.path.exists(es_body):  # page written directly in Spanish (legal texts)
        meta_es, body_es = read(es_body).split('\n', 1)
        vars_es = dict(vars, **json.loads(meta_es))
        html_es = read(S('partials', 'top.html')) + expand(body_es + tail) + read(S('partials', 'bottom.html'))
        html = re.sub(r'\{\{([a-z\-]+)\}\}', lambda m: vars_es[m.group(1)], html_es)
    html = responsive(html)
    es = translate(html)
    es = es.replace('<html lang="en">', '<html lang="es">', 1)
    es = es.replace(f'href="es/{fn}" hreflang="es"', f'href="{fn}" hreflang="es"').replace(f'href="{fn}" hreflang="en"', f'href="../{fn}" hreflang="en"')
    es = es.replace(' hreflang="en" aria-current="true"', ' hreflang="en"').replace(' hreflang="es">ES', ' hreflang="es" aria-current="true">ES')
    es = re.sub(r'(src|href|poster)="assets/', r'\1="../assets/', es)
    es = re.sub(r'srcset="([^"]*)"', lambda m: 'srcset="' + m.group(1).replace('assets/', '../assets/') + '"', es)
    es = es.replace('assets/js/site.js', 'assets/js/site.es.js')
    es = es.replace("I%27d%20like%20to%20organise%20a%20book%20fair%20at%20my%20school.", "me%20gustar%C3%ADa%20organizar%20una%20feria%20del%20libro%20en%20mi%20colegio.").replace("Hi%20Conor%2C%20", "Hola%20Conor%2C%20")
    os.makedirs(os.path.join(ROOT, 'es'), exist_ok=True)
    open(os.path.join(ROOT, 'es', fn), 'w', encoding='utf-8').write(es)

# Spanish copy of the shared script
js = read(os.path.join(ROOT, 'assets', 'js', 'site.js'))
for a, z in JS:
    assert a in js, ('JS string not found', a[:60])
    js = js.replace(a, z)
js = js.replace('`assets/', '`../assets/').replace('"assets/', '"../assets/').replace("'assets/", "'../assets/")
open(os.path.join(ROOT, 'assets', 'js', 'site.es.js'), 'w', encoding='utf-8').write(js)
print('built Spanish pages and site.es.js')

if MISSING:
    print('untranslated texts kept as they are:', len(MISSING))
    open(os.path.join(ROOT, 'src', 'i18n_missing.txt'), 'w').write('\n'.join(sorted(MISSING)))
