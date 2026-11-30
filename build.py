"""Builds the static mockup pages from src/ (partials, snippets, pages)."""
import json, re, os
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

for fn in sorted(os.listdir(S('pages'))):
    raw = read(S('pages', fn))
    meta_line, body = raw.split('\n', 1)
    meta = json.loads(meta_line)
    tail = '' if meta['nav'] == 'home' else '{{> cta}}'
    html = read(S('partials', 'top.html')) + expand(body + tail) + read(S('partials', 'bottom.html'))
    vars = {'nav': meta['nav'], 'title': meta['title'], 'desc': meta['desc'], 'page-es': meta['page-es'],
            'cta-title': meta.get('cta-title', ''), 'testi-link': meta.get('testi-link', ''),
            'extra-scripts': '<script src="assets/js/map-data.js"></script>\n' if meta['nav'] == 'partners' else ''}
    for k in ['bfe', 'partners', 'testimonials', 'about', 'contact']:
        vars['nav-' + k] = ' aria-current="page"' if meta['nav'] == k else ''
    html = re.sub(r'\{\{([a-z\-]+)\}\}', lambda m: vars[m.group(1)], html)
    left = re.findall(r'\{\{[^}]*\}\}', html)
    assert not left, (fn, left)
    open(os.path.join(ROOT, fn), 'w', encoding='utf-8').write(html)
    print('built', fn, len(html))
