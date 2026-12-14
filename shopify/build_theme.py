"""Turns the mockup (src/) into Shopify theme files (shopify/theme/) for the new Dawn theme.

The mockup stays the single source of truth: run `python3 -I shopify/build_theme.py` after any change
to src/, assets/css/site.css or assets/js/site.js, then upload the files in shopify/theme/.

- Every text that has a Spanish translation in src/i18n_es.py becomes a locale key (el.*), so the
  page renders in English or Spanish depending on the shop language (locales/en.default.json, es.json).
- Photos, logos and videos come from Shopify > Content > Files (same file names as in assets/).
- Each top-level <section> of a page becomes a theme section, so they can be hidden or reordered
  in the theme editor.
"""
import json, re, os, sys, hashlib, html as H, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'src'))
from i18n_es import TR, JS  # noqa: E402

OUT = os.path.join(ROOT, 'shopify', 'theme')
DAWN = os.path.join(ROOT, 'shopify', 'dawn-base')  # untouched Dawn 16.2.0 files (same checksums as the store's copy)
S = lambda *p: os.path.join(ROOT, 'src', *p)
read = lambda p: open(p, encoding='utf-8').read()
ALIAS = {'form': 'form-full', 'form-light': 'form-full'}

# ---------------------------------------------------------------- pages
# mockup file -> (template, page handle in Shopify, short label for the theme editor)
PAGES = {
    'index.html': ('index', None, 'Home'),
    'book-fair-experience.html': ('page.book-fair-experience', 'book-fair-experience', 'Fair'),
    'our-partners.html': ('page.where-you-can-find-us', 'where-can-you-find-us', 'Partners'),
    'testimonials.html': ('page.testimonials', 'testimonials', 'Reviews'),
    'about-us.html': ('page.about-us', 'about-us', 'About'),
    'contact-us.html': ('page.contact', 'contact', 'Contact'),
    'shop.html': ('page.shop', 'shop', 'Shop'),
    'legal-notice.html': ('page.legal-notice', 'legal-notice', 'Legal'),
    'privacy-policy.html': ('page.privacy-policy', 'privacy-policy', 'Privacy'),
}
LINK = {fn: ('/' if h is None else '/pages/' + h) for fn, (_, h, _l) in PAGES.items()}
# The shop page (/pages/shop) is not built from the mockup: it keeps the content of Conor's current shop page,
# made of standard Dawn sections (SHOP_TEMPLATES below). Phase B (the new shop) will replace it.
del PAGES['shop.html']

# Texts that only exist in the Shopify version (not in the mockup)
EXTRA_TR = {
        "book cover": "portada del libro",
    # product page and side cart, same wording as Conor's current shop (Kalles)
    "Full Description": "Descripción completa",
    "Additional Information": "Información adicional",
    "Shopping cart": "Carrito de compra",
    "Subtotal:": "Subtotal:",
    "Tax included and shipping calculated at checkout": "Impuestos incluidos y gastos de envío calculados al finalizar la compra",
    "Tax and shipping calculated at checkout": "Impuestos y gastos de envío calculados al finalizar la compra",
    # side cart extras, same as Kalles: coupon, "You may also like", terms checkbox
    "Add A Coupon": "Añadir un cupón",
    "Coupon code will work on checkout page": "El código de cupón se aplicará en la página de pago",
    "Coupon code": "Código de cupón",
    "Save": "Guardar",
    "Cancel": "Cancelar",
    "You may also like": "También te puede gustar",
    "I agree with the terms and conditions.": "Acepto los términos y condiciones.",
    "You must agree with the terms and conditions of sales to check out.":
        "Debes aceptar los términos y condiciones de venta para finalizar la compra.",
    "Basket": "Cesta",
    "items": "productos",  # "Cesta, 0 productos", as in the mockup
    "All rights reserved.": "Todos los derechos reservados.",
    "Sorry, something went wrong. Please check the form and try again.":
        "Lo sentimos, algo ha fallado. Revisa el formulario e inténtalo de nuevo.",
    "WA_TEXT": "Hola%20Conor%2C%20me%20gustar%C3%ADa%20organizar%20una%20feria%20del%20libro%20en%20mi%20colegio.",
}
ALL_TR = dict(TR, **EXTRA_TR)
for _fn in os.listdir(S('pages_es')):  # legal pages written directly in Spanish: take their titles from there
    _en, _es = (json.loads(read(S(d, _fn)).split('\n', 1)[0]) for d in ('pages', 'pages_es'))
    for _k in ('title', 'desc'):
        if _k in _es: ALL_TR.setdefault(_en[_k], _es[_k])

# ---------------------------------------------------------------- locale keys
KEYS, EN, ES = {}, {}, {}
def key(text, ns='el'):
    """Stable, readable locale key for an English text."""
    if (ns, text) in KEYS:
        return KEYS[(ns, text)]
    base = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode().lower()
    base = re.sub(r'\{\{[^}]*\}\}', '', base)
    base = re.sub(r'[^a-z0-9]+', '_', base).strip('_')[:44].rstrip('_') or 'text'
    k, n = base, 2
    while f'{ns}.{k}' in EN:
        k = f'{base}_{n}'; n += 1
    full = f'{ns}.{k}'
    KEYS[(ns, text)] = full
    EN[full] = text
    ES[full] = ALL_TR.get(text, text)
    return full

def t(text, ns='el'):
    return "{{ '%s' | t }}" % key(text, ns)

# ---------------------------------------------------------------- html helpers
def expand(html):
    def rep(m):
        name = m.group(1)
        body = read(S('snippets', ALIAS.get(name, name) + '.html'))
        if name == 'form-light':
            body = body.replace('class="form-card"', 'class="form-card light"', 1)
        return expand(body)
    return re.sub(r'\{\{> ([a-z\-]+)\}\}', rep, html)

ATTRS = ('alt', 'placeholder', 'aria-label', 'title', 'content')
def translate(page):
    """Whole text nodes and attribute values with a Spanish translation become locale keys."""
    out, pos, skip = [], 0, 0
    for m in re.finditer(r'<[^>]+>', page):
        seg = page[pos:m.start()]
        out.append(seg if skip else tr_text(seg))
        tag = m.group(0); low = tag.lower()
        if re.match(r'<(script|style)\b', low): skip += 1
        elif re.match(r'</(script|style)\b', low): skip -= 1
        else:
            def ra(a):
                v = H.unescape(a.group(2))
                return a.group(1) + '="' + (t(v) if v in ALL_TR else a.group(2)) + '"'
            tag = re.sub(r'\b(' + '|'.join(ATTRS) + r')="([^"]*)"', ra, tag)
        out.append(tag); pos = m.end()
    out.append(page[pos:])
    return ''.join(out)

def tr_text(seg):
    core = seg.strip()
    if not core or '{{' in core or '{%' in core:
        return seg
    k = H.unescape(core)
    if k in ALL_TR:
        return seg[:len(seg) - len(seg.lstrip())] + t(k) + seg[len(seg.rstrip()):]
    return seg

DIMS = {}
def dims(path):
    from PIL import Image
    if path not in DIMS: DIMS[path] = Image.open(path).size
    return DIMS[path]
LOGO_SIZES = {'260': '150px', '180': '190px', '110': '125px'}  # header, footer, mobile menu (CSS widths)
def sized(page):
    """width/height on every photo and logo (no layout shift, no 'unsized images'), smaller files for small logos."""
    def rep(m):
        tag, d, name = m.group(0), m.group(1), m.group(2)
        path = os.path.join(ROOT, 'assets', d, name + '.webp')
        if not os.path.exists(path): return tag
        w, h = dims(path)
        if ' width="' not in tag:
            tag = tag.replace('<img ', f'<img width="{w}" height="{h}" ', 1)
        if d == 'logos' and w > 200:  # school logos are shown at 44-92 px
            tag = tag.replace(f'assets/logos/{name}.webp"', f'assets/logos/{name}.webp?width=200"', 1)
        if name == 'logo-v3':
            cw = re.search(r' width="(\d+)"', tag).group(1)
            u = 'assets/img/logo-v3.webp'
            tag = tag.replace(f'src="{u}"', f'src="{u}" srcset="{u}?width=200 200w, {u}?width=400 400w, {u} 640w" sizes="{LOGO_SIZES[cw]}"', 1)
        return tag
    return re.sub(r'<img [^>]*src="assets/(img|logos)/([a-z0-9\-]+)\.webp"[^>]*>', rep, page)

FOCUS = {}
exec(re.search(r'^FOCUS = .*$', read(os.path.join(ROOT, 'build.py')), re.M).group(0))
FILES_USED = set()
def responsive(page):
    """Photos come from Shopify Files; the CDN resizes them with ?width= (600/1000/full)."""
    from PIL import Image
    def rep(m):
        tag, name = m.group(0), m.group(1)
        FILES_USED.add(name + '.webp')
        if name in FOCUS and 'object-position' not in tag:
            tag = tag.replace('<img ', f'<img style="object-position:{FOCUS[name]}" ', 1)
        sizes = '(max-width: 700px) 60vw, 34vw'
        ds = re.search(r' data-sizes="([^"]+)"', tag)
        if ds:
            sizes = ds.group(1); tag = tag.replace(ds.group(0), '', 1)
        if 'srcset="' in tag or not os.path.exists(os.path.join(ROOT, 'assets', 'img', name + '-600.webp')):
            return tag
        w = Image.open(os.path.join(ROOT, 'assets', 'img', name + '.webp')).width
        u = '{{ F }}' + name + '.webp'
        ws = [x for x in (320, 600, 1000) if x < w]
        srcset = ', '.join(f'{u}?width={x} {x}w' for x in ws) + f', {u} {w}w'
        return tag.replace(f'src="assets/img/{name}.webp"', f'src="{u}?width=1000" srcset="{srcset}" sizes="{sizes}"', 1)
    page = re.sub(r'<img [^>]*src="assets/img/([a-z0-9\-]+)\.webp"[^>]*>', rep, page)
    def f(m):
        name = m.group(2)
        v = re.match(r'(.+)-(320|600|1000)(\.webp)$', name)
        if v:  # the CDN makes the smaller versions
            FILES_USED.add(v.group(1) + v.group(3)); return '{{ F }}' + v.group(1) + v.group(3) + '?width=' + v.group(2)
        FILES_USED.add(name); return '{{ F }}' + name
    return re.sub(r'(\.\./)?assets/(?:img|logos|video)/([A-Za-z0-9_.\-]+?)(?=\?|"|\s|\)|\'|$)', f, page)

# Until bookfairs@englishlibros.com works, the Shopify site shows the shop's current address (Pablo changes it here).
EMAIL = 'englishlibros@hotmail.com'
# Web app URL of shopify/email/english-libros-emails.gs (Google Apps Script). When set, whoever sends a form also gets a
# confirmation email in the brand design with all their answers. Empty = off (Shopify's own email to the shop still works).
MAIL_URL = ''
def links(page):
    page = page.replace('bookfairs@englishlibros.com', EMAIL)
    def rep(m):
        url = m.group(2)
        page_, _, frag = url.partition('#')
        if page_ in LINK:
            path = LINK[page_]
            new = ('{{ R }}/' if path == '/' else '{{ R }}' + path) + ('#' + frag if frag else '')
            return m.group(1) + new + '"'
        return m.group(0)
    page = re.sub(r'(href=")([a-z\-]+\.html(?:#[\w\-]+)?)"', rep, page)
    # the shop lives in the same Shopify store now: same tab, same language
    page = re.sub(r'href="https://englishlibros\.com(/[^"]*)"( target="_blank" rel="noopener")?', r'href="{{ R }}\1"', page)
    wa_en = "Hi%20Conor%2C%20I%27d%20like%20to%20organise%20a%20book%20fair%20at%20my%20school."
    page = page.replace(wa_en, "{{ 'el.wa_text' | t }}")
    return page

FORM_IDS = iter(['formOrder', 'formOther'])
FIELD = {'email': 'email', 'message': 'body', 'msg': 'body', 'pupils': 'Students', 'school': 'School', 'name': 'Name',
         'city': 'Town or city', 'role': 'Role', 'phone': 'Phone', 'month': 'Preferred month', 'order': 'Order number'}
def forms(page):
    """Mockup forms become native Shopify contact forms (emails go to the shop's contact address)."""
    def open_form(m):
        attrs = dict(re.findall(r'([\w-]+)(?:="([^"]*)")?', m.group(1)))
        fid = attrs.get('id') or next(FORM_IDS)
        label = {'quickForm': 'Quick fair request', 'fairForm': 'Book a fair (full form)',
                 'formOrder': 'Online order question', 'formOther': 'Other question'}[fid]
        cls = attrs.get('class', '')
        params = f"id: '{fid}'" + (f", class: '{cls}'" if cls else '') + ", novalidate: 'novalidate'"
        return ("{%- form 'contact', " + params + " -%}"
                f'<input type="hidden" name="contact[Form]" value="{label}">'
                "{%- if form.errors %}<p class=\"form-err\" role=\"alert\">" + t('Sorry, something went wrong. Please check the form and try again.') + "</p>{% endif -%}")
    page = re.sub(r'<form\b([^>]*)>', open_form, page)
    page = page.replace('</form>', '{%- endform -%}')
    def field(m):
        tag, name = m.group(0), m.group(2)
        if 'type="checkbox"' in tag or name.startswith('contact['):
            return tag
        if name not in FIELD:
            print('  ! form field without a Shopify name:', name)
            return tag
        return tag.replace(f'name="{name}"', f'name="contact[{FIELD[name]}]"', 1)
    # the contact page forms have no name attributes in the mockup
    by_id = {'name': 'Name', 'email': 'email', 'num': 'Order number', 'msg': 'body'}
    page = re.sub(r'<(input|textarea) id="[ox]-(name|email|num|msg)"', lambda m: m.group(0) + f' name="contact[{by_id[m.group(2)]}]"', page)
    page = re.sub(r'<(input|select|textarea)\b[^>]*\bname="([^"]+)"[^>]*>', field, page)
    return page

def liquify(html, meta):
    html = re.sub(r'<!--.*?-->', '', html, flags=re.S)
    html = translate(html)
    html = links(html)
    html = sized(html)
    html = responsive(html)
    html = forms(html)
    return html

# ---------------------------------------------------------------- page pieces
HEAD_LIQUID = """{%- liquid
  assign R = routes.root_url
  if R == '/'
    assign R = ''
  endif
  assign F = 'logo-v3.webp' | file_url | split: 'logo-v3.webp' | first
-%}
"""
NAV_LIQUID = """{%- liquid
  assign EL_NAV = ''
  if template.name == 'index'
    assign EL_NAV = 'home'
  elsif template.name == 'page'
    case page.handle
      when 'book-fair-experience'
        assign EL_NAV = 'bfe'
      when 'where-can-you-find-us'
        assign EL_NAV = 'partners'
      when 'testimonials'
        assign EL_NAV = 'testimonials'
      when 'about-us'
        assign EL_NAV = 'about'
      when 'shop'
        assign EL_NAV = 'shop'
      when 'contact'
        assign EL_NAV = 'contact'
      when 'legal-notice', 'privacy-policy'
        assign EL_NAV = 'legal'
    endcase
  elsif template.name == 'collection' or template.name == 'product' or template.name == 'list-collections' or template.name == 'cart' or template.name == 'search'
    assign EL_NAV = 'shop'
  endif
  assign EL_PATH = request.path
  if R != ''
    assign EL_PATH = request.path | remove_first: R
  endif
  if EL_PATH == ''
    assign EL_PATH = '/'
  endif
  assign EL_ES = '/es' | append: EL_PATH
  if EL_PATH == '/'
    assign EL_ES = '/es'
  endif
-%}
"""

def top_level_sections(body):
    out, depth, start = [], 0, None
    for m in re.finditer(r'<(/?)section\b[^>]*>', body):
        if not m.group(1):
            if depth == 0: start = m.start()
            depth += 1
        else:
            depth -= 1
            if depth == 0: out.append(body[start:m.end()])
    rest = body
    for s in out: rest = rest.replace(s, '', 1)
    rest = re.sub(r'<!--.*?-->', '', rest, flags=re.S)
    assert not re.sub(r'\s+', '', rest), ('content outside sections', rest[:300])
    return out

def sec_name(chunk):
    tag = re.match(r'<section\b([^>]*)>', chunk).group(1)
    m = re.search(r'\bid="([\w-]+)"', tag)
    if m: return m.group(1).lower()
    cls = re.search(r'\bclass="([^"]+)"', tag).group(1).split()
    cls = [c for c in cls if c != 'section'] or ['block']
    return cls[0]

def schema(name, extra=None):
    s = {'name': name[:25], 'settings': []}
    if extra: s.update(extra)
    return '\n{% schema %}\n' + json.dumps(s, ensure_ascii=False, indent=2) + '\n{% endschema %}\n'

def write(rel, text):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(text)

# ---------------------------------------------------------------- page-specific overrides
HERO_COVERS = re.compile(r'<img src="assets/books/([a-z0-9\-]+)-1\.webp" alt="">')
def overrides(fn, html):
    # hero: the three book covers are real products from the shop
    # notes that only make sense in the mockup
    html = re.sub(r'\s*<p style="font-size:13px;color:var\(--ink-2\)">\(Maqueta:.*?</p>', '', html)
    html = HERO_COVERS.sub(lambda m: "{%- assign p = all_products['" + m.group(1) + "'] -%}{%- if p.featured_image -%}<img src=\"{{ p.featured_image | image_url: width: 420 }}\" srcset=\"{{ p.featured_image | image_url: width: 240 }} 240w, {{ p.featured_image | image_url: width: 420 }} 420w\" sizes=\"(max-width: 700px) 130px, 190px\" alt=\"{{ p.title | escape }} " + t('book cover') + "\">{%- endif -%}", html)
    return html

PRODUCTS_JSON = """{%- comment -%} Shop products for the best sellers and the book finder (site JS reads window.EL_P). {%- endcomment -%}
<script>window.EL_P={
{%- for p in collections.all.products limit: 50 -%}
{%- assign img2 = p.images[1] | default: p.featured_image -%}
{{ p.handle | json }}:{"t":{{ p.title | json }},"p":{{ p.price | divided_by: 100.0 | json }},"a":{{ p.available | json }},"u":{{ p.url | json }},"tags":{{ p.tags | json }},"i1":{{ p.featured_image | image_url: width: 420 | json }},"i2":{{ img2 | image_url: width: 420 | json }}}{% unless forloop.last %},{% endunless %}
{%- endfor -%}
};</script>
"""

SCHEMA = """{%- comment -%} Structured data for Google: who English Libros is (logo, contact, social profiles). {%- endcomment -%}
{%- liquid
  assign el_f = 'logo-v3.webp' | file_url | split: 'logo-v3.webp' | first
-%}
{%- if template.name == 'index' -%}
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "{{ shop.url }}/#organization",
      "name": "English Libros",
      "url": "{{ shop.url }}",
      "logo": {"@type": "ImageObject", "url": "https:{{ el_f }}logo-v3.webp", "width": 640, "height": 253},
      "image": "https:{{ el_f }}og-share.jpg",
      "description": {{ 'el.org_description' | t | json }},
      "email": "EMAIL_HERE",
      "telephone": "+34 663 069 998",
      "areaServed": [{"@type": "Country", "name": "Spain"}, {"@type": "Country", "name": "Portugal"}],
      "sameAs": ["https://www.instagram.com/english_libros/", "https://www.facebook.com/englishlibros/", "https://www.linkedin.com/company/english-libros/"]
    },
    {
      "@type": "WebSite",
      "@id": "{{ shop.url }}/#website",
      "name": "English Libros",
      "url": "{{ shop.url }}",
      "inLanguage": ["en", "es"],
      "publisher": {"@id": "{{ shop.url }}/#organization"},
      "potentialAction": {"@type": "SearchAction", "target": "{{ shop.url }}/search?q={search_term_string}", "query-input": "required name=search_term_string"}
    }
  ]
}
</script>
{%- endif -%}
""".replace('EMAIL_HERE', EMAIL)

# Dawn's own product images: when a photo has no alt text in the admin, use the book title
DAWN_ALT = {
    'snippets/card-product.liquid': [('card_product.featured_media.alt | escape', 'card_product.featured_media.alt | default: card_product.title | escape'),
                                     ('card_product.media[1].alt | escape', 'card_product.media[1].alt | default: card_product.title | escape')],
    'snippets/product-media.liquid': [('media.alt | escape', 'media.alt | default: product.title | escape'),
                                      ('media.preview_image.alt | escape', 'media.preview_image.alt | default: product.title | escape')],
    'snippets/product-thumbnail.liquid': [("""{%- liquid
  unless lazy_load == false""", """{%- liquid
  assign el_alt = media.alt | default: product.title
  unless lazy_load == false"""), ("""        | image_tag:
""", """        | image_tag:
          alt: el_alt,
""")],
    # product page price without the currency code, as in Kalles (collections, cart and search keep Dawn's)
    'snippets/price.liquid': [('  if settings.currency_code_enabled\n', "  if settings.currency_code_enabled and price_class != 'price--large'\n")],
    'snippets/cart-drawer.liquid': [('item.image.alt | escape', 'item.image.alt | default: item.product.title | escape'),
                                    ('<h2 class="drawer__heading">{{ \'sections.cart.title\' | t }}</h2>', '<h2 class="drawer__heading">' + t('Shopping cart') + '</h2>'),
                                    ('<h2 class="totals__total">{{ \'sections.cart.estimated_total\' | t }}</h2>', '<h2 class="totals__total">' + t('Subtotal:') + '</h2>')],
    'sections/main-cart-items.liquid': [('item.image.alt | escape', 'item.image.alt | default: item.product.title | escape')],
    'assets/global.js': [("""        if (html.querySelector('.grid__item')) {
          this.classList.add('product-recommendations--loaded');
        }
      })
      .catch((e) => {
        console.error(e);
      });""", """        if (html.querySelector('.grid__item')) {
          this.classList.add('product-recommendations--loaded');
        } else {
          this.classList.add('product-recommendations--empty'); // English Libros: no reserved space when there is nothing to show
        }
      })
      .catch((e) => {
        this.classList.add('product-recommendations--empty');
        console.error(e);
      });""")],
    'sections/predictive-search.liquid': [('product.featured_media.alt | escape', 'product.featured_media.alt | default: product.title | escape')],
}

def faq_schema(chunk):
    """FAQPage JSON-LD with the questions and answers of the visible FAQ (locale keys, so English or Spanish like the page)."""
    qa = re.findall(r'<details><summary>(.*?)<i></i></summary><p>(.*?)</p></details>', chunk, re.S)
    assert len(qa) == 9, len(qa)
    items = []
    for q, a in qa:
        q, a = H.unescape(q.strip()), H.unescape(a.strip())
        assert '<' not in q + a and q in ALL_TR and a in ALL_TR, q
        # the t filter returns HTML-escaped text (we&#39;ll): plain text again before json
        un = " | replace: '&#39;', \"'\" | replace: '&quot;', '\"' | replace: '&lt;', '<' | replace: '&gt;', '>' | replace: '&amp;', '&' | json"
        items.append('{"@type":"Question","name":' + "{{ '%s' | t%s }}" % (key(q), un) +
                     ',"acceptedAnswer":{"@type":"Answer","text":' + "{{ '%s' | t%s }}" % (key(a), un) + '}}')
    return ('\n<script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage","inLanguage":"{{ request.locale.iso_code }}","mainEntity":['
            + ','.join(items) + ']}</script>\n')

# ---------------------------------------------------------------- build pages
import shutil
shutil.rmtree(OUT, ignore_errors=True)
sections, templates, chunk_owner = {}, {}, {}
page_chunks = {}
for fn in PAGES:
    raw = read(S('pages', fn))
    meta_line, body = raw.split('\n', 1)
    meta = json.loads(meta_line)
    tail = '' if meta['nav'] in ('home', 'legal') else '{{> cta}}'
    html = expand(body + tail)
    html = overrides(fn, html)
    vars_ = {'cta-title': meta.get('cta-title', ''), 'testi-link': meta.get('testi-link', ''), 'crumb-home': meta.get('crumb-home', 'Home')}
    html = re.sub(r'\{\{([a-z\-]+)\}\}', lambda m: vars_[m.group(1)], html)
    key(meta['title'], 'el_meta'); key(meta['desc'], 'el_meta')
    PAGES[fn] = PAGES[fn] + (meta,)
    html = re.sub(r'<div class="hide-mobile">\s*(?:<!--.*?-->\s*)?<section class="([^"]+)"(.*?</section>)\s*</div>',
                  r'<section class="\1 hide-mobile"\2', html, flags=re.S)
    chunks = top_level_sections(html)
    if meta['nav'] == 'legal':
        # the legal text itself lives in the Shopify page (so private data never enters this public repo)
        chunks[1] = re.sub(r'(<div class="wrap legal">).*(</div>\s*</section>)$', r'\1{{ page.content }}\2', chunks[1], flags=re.S)
    page_chunks[fn] = []
    for ch in chunks:
        liq = liquify(ch, meta)
        if fn == 'book-fair-experience.html' and sec_name(ch) == 'faq':
            liq += faq_schema(ch)
        h = hashlib.md5(liq.encode()).hexdigest()
        page_chunks[fn].append((sec_name(ch), h, liq))
        chunk_owner.setdefault(h, []).append(fn)

pagekey = {fn: os.path.splitext(fn)[0].replace('index', 'home').replace('book-fair-experience', 'fair').replace('our-partners', 'partners').replace('contact-us', 'contact').replace('about-us', 'about').replace('legal-notice', 'legal').replace('privacy-policy', 'privacy') for fn in PAGES}
done = {}
for fn, items in page_chunks.items():
    tpl, handle, label, meta = PAGES[fn]
    order, secs = [], {}
    for name, h, liq in items:
        shared = len(set(chunk_owner[h])) > 1
        if h not in done:
            stype = ('el-' + name) if shared else f'el-{pagekey[fn]}-{name}'
            stype = re.sub(r'[^a-z0-9\-]', '-', stype)
            base_, n_ = stype, 2
            while stype in done.values():
                stype = f'{base_}-{n_}'; n_ += 1
            done[h] = stype
            title = (name.replace('-', ' ').capitalize() if shared else f'{label} · {name.replace("-", " ")}')
            write(f'sections/{stype}.liquid', HEAD_LIQUID + liq.strip() + '\n' + schema(title))
        sid = name.replace('-', '_')
        sid0, n_ = sid, 2
        while sid in secs:
            sid = f'{sid0}_{n_}'; n_ += 1
        secs[sid] = {'type': done[h], 'settings': {}}
        order.append(sid)
    templates[tpl] = {'layout': 'el', 'sections': secs, 'order': order}
for tpl, data in templates.items():
    write(f'templates/{tpl}.json', json.dumps(data, indent=2))

# ---------------------------------------------------------------- header & footer
top = read(S('partials', 'top.html'))
top = top[top.index('<aside class="topbar"'):top.index('<main id="top">')]
nav_cur = {k: "{% if EL_NAV == '" + k + "' %} aria-current=\"page\"{% endif %}" for k in ['bfe', 'partners', 'testimonials', 'about', 'shop', 'contact']}
top = re.sub(r'\{\{nav-([a-z]+)\}\}', lambda m: nav_cur[m.group(1)], top)
top = top.replace('{{lang-en}}', '{{ EL_PATH }}').replace('{{lang-es}}', '{{ EL_ES }}')
top = top.replace('{{cur-en}}', "{% if request.locale.iso_code == 'en' %} aria-current=\"true\"{% endif %}")
top = top.replace('{{cur-es}}', "{% if request.locale.iso_code == 'es' %} aria-current=\"true\"{% endif %}")
top = top.replace('aria-label="Basket, 0 items"', 'aria-label="BASKET_LABEL"').replace('<span class="cart-count">0</span>', '<span class="cart-count" id="cartCount"{% if cart.item_count == 0 %} hidden{% endif %}>{{ cart.item_count }}</span>')
top = liquify(top, {})
top = top.replace('BASKET_LABEL', t('Basket') + ', {{ cart.item_count }} ' + t('items'))
write('sections/el-header.liquid', HEAD_LIQUID + NAV_LIQUID + top.strip() + '\n' + schema('EL header', {'class': 'el-chrome', 'enabled_on': {'groups': ['header']}}))

bot = read(S('partials', 'bottom.html'))
bot = bot[bot.index('<footer>'):bot.index('{{extra-scripts}}')]
assert bot.count('© 2026 English Libros. All rights reserved.') == 1
bot = bot.replace('© 2026 English Libros. All rights reserved.', "© {{ 'now' | date: '%Y' }} English Libros. " + t('All rights reserved.'))
bot = liquify(bot, {})
# without the old all-books grid on /pages/shop, the footer's shop links go to the shop's own collections
for a_, z_ in (('<a class="lean" href="{{ R }}/pages/shop"', '<a class="lean" href="{{ R }}/collections/all-products"'),
               ('<li><a href="{{ R }}/pages/shop">' + t('All books'), '<li><a href="{{ R }}/collections/all-products">' + t('All books')),
               ('<li><a href="{{ R }}/pages/shop">' + t('Shop by age'), '<li><a href="{{ R }}/collections/shop-by-age">' + t('Shop by age'))):
    assert bot.count(a_) == 1, a_
    bot = bot.replace(a_, z_)
write('sections/el-footer.liquid', HEAD_LIQUID + bot.strip() + '\n' + schema('EL footer', {'class': 'el-chrome', 'enabled_on': {'groups': ['footer']}}))
write('sections/header-group.json', json.dumps({'type': 'header', 'name': 'Header group', 'sections': {'el_header': {'type': 'el-header', 'settings': {}}}, 'order': ['el_header']}, indent=2))
write('sections/footer-group.json', json.dumps({'type': 'footer', 'name': 'Footer group', 'sections': {'el_footer': {'type': 'el-footer', 'settings': {}}}, 'order': ['el_footer']}, indent=2))

# ---------------------------------------------------------------- snippets
write('snippets/el-schema.liquid', SCHEMA)
for rel, pairs in DAWN_ALT.items():
    src_ = read(os.path.join(DAWN, os.path.basename(rel)))
    for a, z in pairs:
        assert src_.count(a) >= 1, (rel, a)
        src_ = src_.replace(a, z)
    write(rel, src_)
write('snippets/el-products-json.liquid', PRODUCTS_JSON)
fonts = read(os.path.join(ROOT, 'assets', 'css', 'fonts.css'))
fonts = re.sub(r"url\(\.\./fonts/([\w\-]+\.woff2)\)", lambda m: "url({{ 'el-%s' | asset_url }})" % m.group(1), fonts)
write('snippets/el-fonts.liquid', '<style>\n' + fonts + '</style>\n')

# ---------------------------------------------------------------- css
css = read(os.path.join(ROOT, 'assets', 'css', 'site.css'))
# each theme section is wrapped in <div class="shopify-section">, so sibling selectors across sections need :has()
css = css.replace('.page-hero + .testi', '.shopify-section:has(> .page-hero) + .shopify-section > .testi')
css = css.replace('img{max-width:100%;display:block}', 'img{max-width:100%;height:auto;display:block}', 1)
css += """
/* ===== Shopify version ===== */
.form-err{grid-column:1/-1;background:#FFE3EC;color:var(--ink);border-radius:12px;padding:10px 14px;font-weight:700}
.cart-count[hidden]{display:none}
.shopify-section{display:block}
"""
css += '.shopify-section.el-chrome{display:contents}\n'
write('assets/el.css', css)

def scope(css, pre='.el-chrome'):
    """Same styles, limited to the new header and footer, for the shop pages that keep Dawn's layout."""
    out, i = [], 0
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    while i < len(css):
        j = css.find('{', i)
        if j < 0: break
        sel = css[i:j].strip()
        depth, k = 1, j + 1
        while depth:
            depth += {'{': 1, '}': -1}.get(css[k], 0); k += 1
        body = css[j + 1:k - 1]
        if sel.startswith('@media') or sel.startswith('@supports'):
            inner = scope(body, pre)
            if inner.strip(): out.append(sel + '{' + inner + '}')
        elif sel.startswith('@'):
            out.append(sel + '{' + body + '}')
        else:
            parts = []
            for s_ in sel.split(','):
                s_ = s_.strip()
                if s_.startswith(':root'): parts.append(s_)
                elif s_ == 'body': parts.append(pre)
                elif s_.startswith(('html', 'body')): continue
                elif s_.startswith('.js '): parts.append('.js ' + pre + ' ' + s_[4:])
                elif s_.startswith('.page-'): continue
                else: parts.append(pre + ' ' + s_)
            if parts: out.append(','.join(parts) + '{' + body + '}')
        i = k
    return '\n'.join(out)
write('assets/el-chrome.css', scope(css) + '\n.shopify-section.el-chrome{display:contents}\n')

# ---------------------------------------------------------------- js
js_en = read(os.path.join(ROOT, 'assets', 'js', 'site.js'))
js_es = js_en
for a, z in JS:
    assert a in js_es, ('JS string not found', a[:60])
    js_es = js_es.replace(a, z)

HELPERS = r"""
/* ---------- Shopify: shared data and native contact forms ---------- */
const EL_F = window.EL_F || '', EL_R = window.EL_R || '', EL_P = window.EL_P || {};
// Send a mockup form as a native Shopify contact form (the page reloads with ?contact_posted=true)
function elSend(form, data) {
  const groups = {};
  $$('input[type=checkbox][name]:not([name^="contact["])', form).forEach(c => { (groups[c.name] = groups[c.name] || []); if (c.checked) groups[c.name].push(c.value); });
  Object.entries(groups).forEach(([n, v]) => {
    const name = `contact[${n.charAt(0).toUpperCase() + n.slice(1)}]`;
    let h = form.querySelector(`input[type=hidden][name="${name}"]`);
    if (!h) { h = document.createElement('input'); h.type = 'hidden'; h.name = name; form.appendChild(h); }
    h.value = v.join(', ');
  });
  // copy for the confirmation email (shopify/email/english-libros-emails.gs)
  if (window.EL_MAIL && navigator.sendBeacon) try {
    const keys = { School: 'school', 'Town or city': 'city', Students: 'students', Stages: 'stages', Name: 'name', Role: 'role', email: 'email',
                   Phone: 'phone', 'Preferred month': 'month', Term: 'term', 'Order number': 'order', body: 'message' };
    const d = {};
    new FormData(form).forEach((v, k) => { const m = /^contact\[(.+)\]$/.exec(k); if (m && keys[m[1]]) d[keys[m[1]]] = String(v); });
    const type = { formOrder: 'order', formOther: 'other' }[form.id] || 'fair';
    navigator.sendBeacon(window.EL_MAIL, new Blob([JSON.stringify({ type, lang: (document.documentElement.lang || 'en').slice(0, 2), page: location.pathname, data: d })], { type: 'text/plain' }));
  } catch (e) {}
  try { sessionStorage.setItem('elForm', JSON.stringify(Object.assign({ id: form.id }, data || {}))); } catch (e) {}
  // Send through Shopify's spam protection (invisible hCaptcha on the live shop): once it is bound to the form, form.submit()
  // is Shopify's own function (captcha token, then the real submit). Bind it first if the visitor was too quick for it.
  const C = window.Shopify && Shopify.captcha;
  if (form.dataset.hcaptchaBound || !(C && C.protect)) return form.submit();
  let sent = false;
  try { C.protect(form, () => { if (!sent) { sent = true; form.submit(); } }); } catch (e) {}
  setTimeout(() => { if (!sent) { sent = true; HTMLFormElement.prototype.submit.call(form); } }, 8000);
}
// Our forms handle their own submit events (steps, validation). Shopify's captcha sends a form on ANY submit event once it is
// bound (it ignores preventDefault), so those events stop here, before Shopify sees them (14 Dec 2026: the fair form was sent
// after step 1, without the email, and the live shop answered "Sorry, something went wrong").
const EL_SUBMIT = new Map();
function elOnSubmit(form, fn) { if (form) EL_SUBMIT.set(form, fn); }
window.addEventListener('submit', e => {
  const fn = EL_SUBMIT.get(e.target);
  if (!fn) return;
  e.preventDefault(); e.stopImmediatePropagation();
  fn(e);
}, true);
// After the reload, show the success message of the form that was sent
function elDone(form, show) {
  if (!form || !/[?&]contact_posted=true/.test(location.search)) return;
  let d = {};
  try { d = JSON.parse(sessionStorage.getItem('elForm') || '{}'); } catch (e) {}
  if (d.id ? d.id !== form.id : location.hash !== '#' + form.id) return;
  try { sessionStorage.removeItem('elForm'); } catch (e) {}
  const pane = form.closest('[id^="pane"]');
  if (pane) $(`[data-pane="${pane.id.slice(4).toLowerCase()}"]`)?.click();
  show(d);
  // After the reload the page stays hidden (class el-posted, set in the layout's <head>) until it is on the form: no jump from the top
  setTimeout(() => { form.scrollIntoView({ block: 'center', behavior: 'instant' }); document.documentElement.classList.remove('el-posted'); }, 60);
}
setTimeout(() => document.documentElement.classList.remove('el-posted'), 600);
"""

PATCHES = [
    # helpers after the small utilities at the top
    ("const __img = window.__img || (p => p);\n", "const __img = window.__img || (p => p);\n" + HELPERS),
    # logos from Shopify Files
    ("const logoSrc = l => `assets/logos/${l}.webp`;", "const logoSrc = l => `${EL_F}${l}.webp`;"),
    # our submit handlers run before (and instead of) Shopify's captcha listener: see elOnSubmit
    ("  qf.addEventListener('submit', e => {", "  elOnSubmit(qf, e => {"),
    ("  form.addEventListener('submit', e => {", "  elOnSubmit(form, e => {"),
    ("  f.addEventListener('submit', e => {", "  elOnSubmit(f, e => {"),
    # quick form: real submission
    ("""    if (!ok) return;
    $$('.field, .btn, .small', qf).forEach(el => el.hidden = true);
    $('#qfSchool').textContent = $('#q-school').value;
    $('#quickDone').classList.add('on');
  });""", """    if (!ok) return;
    elSend(qf, { school: $('#q-school').value });
  });
  elDone(qf, d => {
    $$('.field, .btn, .small', qf).forEach(el => el.hidden = true);
    if (d.school) $('#qfSchool').textContent = d.school;
    $('#quickDone').classList.add('on');
  });"""),
    # full fair form
    ("""    fsteps.forEach(f => f.classList.remove('on'));
    $('#progress').hidden = true; $('#formActions').hidden = true;
    $('#sName').textContent = $('#f-name').value.split(' ')[0];
    $('#sSchool').textContent = $('#f-school').value;
    $('#success').classList.add('on');
    confetti($('.form-card', form.parentElement.parentElement) || form);
  });
  showF(0);""", """    elSend(form, { name: $('#f-name').value.split(' ')[0], school: $('#f-school').value });
  });
  showF(0);
  elDone(form, d => {
    fsteps.forEach(f => f.classList.remove('on'));
    $('#progress').hidden = true; $('#formActions').hidden = true;
    if (d.name) $('#sName').textContent = d.name;
    if (d.school) $('#sSchool').textContent = d.school;
    $('#success').classList.add('on');
    setTimeout(() => confetti($('.form-card', form.parentElement.parentElement) || form), 500);
  });"""),
    # contact page forms
    ("""    if (!ok) return;
    $$('.field, .btn', f).forEach(el => el.hidden = true);
    $('.simple-done', f).classList.add('on');
  });""", """    if (!ok) return;
    elSend(f);
  });
  elDone(f, () => {
    $$('.field, .btn', f).forEach(el => el.hidden = true);
    $('.simple-done', f).classList.add('on');
  });"""),
    # gallery lightbox: open the full-size file (Shopify Files use ?width= instead of -1000.webp)
    ("$('img', lb).src = img.src.replace(/-(320|600|1000)\\.webp$/, '.webp');", "$('img', lb).src = img.src.replace(/-(320|600|1000)\\.webp$/, '.webp').replace(/\\?width=\\d+$/, '');"),
    # best sellers: real products (photos, prices and links from the shop)
    # (p.url already carries the /es prefix in Spanish, so no EL_R in front of it)
    ("bk.innerHTML = BOOKS.map((b, i) => `", "bk.innerHTML = BOOKS.filter(b => EL_P[b.h]).map(b => Object.assign({}, b, { p: EL_P[b.h].p, u: EL_P[b.h].u, i1: EL_P[b.h].i1, i2: EL_P[b.h].i2 })).map((b, i) => `"),
    ('<a class="book rv" href="https://englishlibros.com/products/${b.h}" target="_blank" rel="noopener" style=', '<a class="book rv" href="${b.u}" style='),
    ('<img class="page" src="assets/books/${b.h}-2.webp" alt="" loading="lazy"><img class="front" src="assets/books/${b.h}-1.webp"',
     '<img class="page" src="${b.i2}" alt="" loading="lazy"><img class="front" src="${b.i1}"'),
    # book finder: every product of the shop, with its tags
    ('<a class="f-main" href="https://englishlibros.com/products/${m.h}" target="_blank" rel="noopener">', '<a class="f-main" href="${m.u}">'),
    ('<img src="${__img(`assets/books/${m.h}-1.webp`)}"', '<img src="${m.i}"'),
    ('<a href="https://englishlibros.com/products/${a.h}" target="_blank" rel="noopener"><img src="${__img(`assets/books/${a.h}-1.webp`)}"', '<a href="${a.u}"><img src="${a.i}"'),
]
def patch(js):
    for a, z in PATCHES:
        assert js.count(a) == 1, ('JS patch target not found once', a[:70])
        js = js.replace(a, z)
    js, n = re.subn(r'const DB = \[\[.*?\]\]\.map\(\(\[h, t, p, tags\]\) => \(\{ h, t, p, tags \}\)\);',
                    'const DB = Object.entries(EL_P).filter(([h, v]) => v.a && v.i1).map(([h, v]) => ({ h, t: v.t, p: v.p, tags: v.tags, u: v.u, i: v.i1 }));', js, flags=re.S)
    assert n == 1, 'finder DB not found'
    assert 'assets/' not in js, re.findall(r'.{40}assets/.{40}', js)
    return js
wrap = lambda js: '(() => {\n' + js + '\n})();\n'  # own scope: also loaded next to Dawn's scripts on shop pages
write('assets/el.js', wrap(patch(js_en)))
write('assets/el.es.js', wrap(patch(js_es)))
write('assets/el-map-data.js', read(os.path.join(ROOT, 'assets', 'js', 'map-data.js')))

# ---------------------------------------------------------------- layout
meta_map = {PAGES[fn][1] or 'index': PAGES[fn][3] for fn in PAGES}
case = '\n'.join(
    f"    when '{h}'\n      assign EL_TITLE = '{key(m['title'], 'el_meta')}' | t\n      assign EL_DESC = '{key(m['desc'], 'el_meta')}' | t"
    for h, m in meta_map.items() if h != 'index')
home = meta_map['index']
LAYOUT = HEAD_LIQUID + NAV_LIQUID + """{%- liquid
  assign EL_TITLE = page_title
  assign EL_DESC = page_description
  if template.name == 'index'
    assign EL_TITLE = '""" + key(home['title'], 'el_meta') + """' | t
    assign EL_DESC = '""" + key(home['desc'], 'el_meta') + """' | t
  elsif template.name == 'page'
    case page.handle
""" + case + """
    endcase
  endif
-%}
<!doctype html>
<html lang="{{ request.locale.iso_code }}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{{ EL_TITLE | escape }}</title>
<meta name="description" content="{{ EL_DESC | escape }}">
<link rel="canonical" href="{{ canonical_url }}">
<link rel="alternate" hreflang="en" href="{{ request.origin }}{{ EL_PATH }}">
<link rel="alternate" hreflang="es" href="{{ request.origin }}{{ EL_ES }}">
<link rel="alternate" hreflang="x-default" href="{{ request.origin }}{{ EL_PATH }}">
<link rel="icon" type="image/png" href="{{ F }}favicon.png">
<link rel="apple-touch-icon" href="{{ F }}apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="English Libros">
<meta property="og:title" content="{{ EL_TITLE | escape }}">
<meta property="og:description" content="{{ EL_DESC | escape }}">
<meta property="og:url" content="{{ canonical_url }}">
<meta property="og:image" content="https:{{ F }}og-share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{{ 'el.og_image_alt' | t }}">
<meta property="og:locale" content="{% if request.locale.iso_code == 'es' %}es_ES{% else %}en_GB{% endif %}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1B2550">
<link rel="preload" href="{{ 'el-fredoka-500-latin.woff2' | asset_url }}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{{ 'el-nunito-400-latin.woff2' | asset_url }}" as="font" type="font/woff2" crossorigin>
{%- if template.name == 'index' %}<link rel="preload" as="image" href="{{ F }}hero-poster.webp" fetchpriority="high">{% endif %}
{% render 'el-fonts' %}
{{ 'el.css' | asset_url | stylesheet_tag }}
{% render 'el-schema' %}
<script>if(/[?&]contact_posted=true/.test(location.search)){document.documentElement.classList.add('el-posted');setTimeout(function(){document.documentElement.classList.remove('el-posted')},3000)}</script>
<style>html.el-posted{scroll-behavior:auto}html.el-posted body{visibility:hidden}</style>
<script>window.EL_F={{ F | json }};window.EL_R={{ R | json }};window.EL_MAIL=MAIL_JSON;</script>
{%- if template.name == 'index' %}{% render 'el-products-json' %}{% endif %}
{{ content_for_header }}
</head>
<body class="page-{{ EL_NAV }}">
{% sections 'header-group' %}
<main id="top">
{{ content_for_layout }}
</main>
{% sections 'footer-group' %}
{%- if EL_NAV == 'partners' %}<script src="{{ 'el-map-data.js' | asset_url }}"></script>{% endif %}
{%- if request.locale.iso_code == 'es' -%}
<script src="{{ 'el.es.js' | asset_url }}"></script>
{%- else -%}
<script src="{{ 'el.js' | asset_url }}"></script>
{%- endif %}
</body>
</html>
"""
write('layout/el.liquid', LAYOUT.replace('MAIL_JSON', json.dumps(MAIL_URL)))

# ---------------------------------------------------------------- legal page headers: breadcrumb and lead in both languages
# (the Spanish legal pages are written directly in Spanish, so these two lines had no entry in TR)
for _sec, _crumb, _lead_en, _lead_es in (
        ('el-legal-page-hero', 'Legal notice', 'Who is behind this website.', 'Quién está detrás de esta web.'),
        ('el-privacy-page-hero', 'Privacy policy', 'What we do with the data you send us, and your rights.',
         'Qué hacemos con los datos que nos envías y cuáles son tus derechos.')):
    ALL_TR.setdefault(_lead_en, _lead_es)
    _p = os.path.join(OUT, 'sections', _sec + '.liquid')
    _s = read(_p)
    _h1 = re.search(r"<h1>(\{\{ 'el\.[a-z0-9_]+' \| t \}\})</h1>", _s).group(1)  # same key as the title, already translated
    assert _s.count(' / ' + _crumb + '</p>') == 1 and _lead_en in _s
    _s = _s.replace(' / ' + _crumb + '</p>', ' / ' + _h1 + '</p>')
    _s = _s.replace('<p class="lead">' + _lead_en + '</p>', '<p class="lead">' + t(_lead_en) + '</p>')
    write('sections/' + _sec + '.liquid', _s)

# ---------------------------------------------------------------- product page and side cart (same look as Kalles)
# Pablo (10 Dec 2026): the product page and the side cart look like Conor's current shop (Kalles), not redesigned:
# that is phase B. Standard Dawn main-product + two small sections (breadcrumb, description tabs) + el-kalles.css
# (Poppins, yellow pill buttons in the shop's own button font, teal tab band). Scoped to the product page (body.elk-product)
# and to the side cart (cart-drawer).
src_ = read(os.path.join(OUT, 'snippets', 'cart-drawer.liquid'))
m_ = re.search(r'(<small class="tax-note caption-large rte">).*?(</small>)', src_, re.S)
assert m_
src_ = src_[:m_.start()] + m_.group(1) + "{%- if cart.taxes_included -%}" + t('Tax included and shipping calculated at checkout') + \
       "{%- else -%}" + t('Tax and shipping calculated at checkout') + "{%- endif -%}" + m_.group(2) + src_[m_.end():]

# Side cart extras, as in Kalles (Pablo, 10 Dec 2026): a grey band with a coupon button (the code is kept for the checkout,
# like Kalles: hidden "discount" field of the cart form), "You may also like" (Shopify recommendations for the newest book
# in the cart, one per slide, arrows and dots) and "I agree with the terms and conditions." (required to check out).
# The drawer is re-rendered after every change, so the script in EL_BODY uses delegated events and restores the state.
TAG_SVG = ('<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" '
           'stroke-linejoin="round"><path d="M3 12.6V4.5A1.5 1.5 0 0 1 4.5 3h8.1l8.4 8.4-9.6 9.6z"/><circle cx="8" cy="8" r="1.6"/></svg>')
def _sub1(s, old, new):
    assert s.count(old) == 1, old
    return s.replace(old, new)
src_ = _sub1(src_, """            {%- endif -%}
            <p id="CartDrawer-LiveRegionText\"""", """            {%- endif -%}
            {%- if cart != empty -%}
              <input type="hidden" name="discount" value="" data-elk-discount>
              <div class="elk-tool"><button type="button" class="elk-tool__btn" data-elk-coupon-open title=\"""" + t('Add A Coupon') + """\">""" + TAG_SVG + """<span class="visually-hidden">""" + t('Add A Coupon') + """</span></button></div>
              <div class="elk-upsell" data-elk-upsell="{{ routes.product_recommendations_url }}?section_id=el-cart-upsell&product_id={{ cart.items.first.product_id }}&limit=5"></div>
            {%- endif -%}
            <p id="CartDrawer-LiveRegionText\"""")
src_ = _sub1(src_, """        <div class="cart__ctas" {{ block.shopify_attributes }}>""",
             """        <p class="elk-agree"><input type="checkbox" id="CartDrawer-Agree" data-elk-agree><label for="CartDrawer-Agree">""" + t('I agree with the terms and conditions.') + """</label></p>
        <div class="cart__ctas" {{ block.shopify_attributes }}>""")
src_ = _sub1(src_, """      </div>
    </div>
  </div>
</cart-drawer>""", """      </div>
      <div class="elk-coupon" data-elk-coupon>
        <label class="elk-coupon__title" for="CartDrawer-Coupon">""" + t('Add A Coupon') + """</label>
        <p>""" + t('Coupon code will work on checkout page') + """</p>
        <input type="text" id="CartDrawer-Coupon" autocomplete="off" placeholder=\"""" + t('Coupon code') + """\">
        <button type="button" class="elk-coupon__save" data-elk-coupon-save>""" + t('Save') + """</button>
        <button type="button" class="elk-coupon__back" data-elk-coupon-close>""" + t('Cancel') + """</button>
      </div>
    </div>
  </div>
</cart-drawer>""")
write('snippets/cart-drawer.liquid', src_)
TOAST_T = t('You must agree with the terms and conditions of sales to check out.')  # used in theme.liquid (EL_BODY)

_ARR = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="%s"/></svg>'
write('sections/el-cart-upsell.liquid', """{%- comment -%} "You may also like" in the side cart (like Kalles): loaded by the side cart script with the
  product recommendations of the newest book in the cart {%- endcomment -%}
<div class="elk-upsell__box">
  {%- if recommendations.performed? and recommendations.products_count > 0 -%}
    <div class="elk-upsell__title">""" + t('You may also like') + """</div>
    <div class="elk-upsell__view"><div class="elk-upsell__track">
      {%- for p in recommendations.products -%}
        <div class="elk-upsell__item"{% unless forloop.first %} aria-hidden="true"{% endunless %}>
          <a class="elk-upsell__img" href="{{ p.url }}" tabindex="-1">
            {%- if p.featured_image -%}<img src="{{ p.featured_image | image_url: width: 160 }}" alt="{{ p.featured_image.alt | default: p.title | escape }}" width="80" height="80" loading="lazy">{%- endif -%}
          </a>
          <div class="elk-upsell__info">
            <a class="elk-upsell__name" href="{{ p.url }}">{{ p.title | escape }}</a>
            <div class="elk-upsell__price">{{ p.price | money }}</div>
          </div>
        </div>
      {%- endfor -%}
    </div></div>
    {%- if recommendations.products_count > 1 -%}
      <div class="elk-upsell__nav">
        <button type="button" class="elk-upsell__arrow" data-elk-prev aria-label="{{ 'general.slider.previous_slide' | t }}">""" + _ARR % 'm15 5-7 7 7 7' + """</button>
        <div class="elk-upsell__dots">
          {%- for p in recommendations.products -%}
            <button type="button" class="elk-dot{% if forloop.first %} is-on{% endif %}" data-elk-dot="{{ forloop.index0 }}" aria-label="{{ 'sections.slideshow.load_slide' | t }} {{ forloop.index }}"></button>
          {%- endfor -%}
        </div>
        <button type="button" class="elk-upsell__arrow" data-elk-next aria-label="{{ 'general.slider.next_slide' | t }}">""" + _ARR % 'm9 5 7 7-7 7' + """</button>
      </div>
    {%- endif -%}
  {%- endif -%}
</div>
""")

CHEVRON = '<svg viewBox="0 0 24 24" width="9" height="9" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 6 6 6-6 6"/></svg>'
write('sections/el-product-breadcrumb.liquid', """<nav class="elk-crumb" aria-label="Breadcrumb"><div class="elk-wrap">
  <a href="{{ routes.root_url }}">""" + t('Home') + "</a>" + CHEVRON + """<span aria-current="page">{{ product.title }}</span>
</div></nav>
""" + schema('EL product breadcrumb', {'enabled_on': {'templates': ['product']}}))

write('sections/el-product-tabs.liquid', """{%- liquid
  assign el_info = product.metafields.custom.additonal_information | metafield_tag
-%}
{%- if product.description != blank or el_info != blank -%}
<div class="elk-tabs" id="ElTabs-{{ section.id }}">
  <div class="elk-wrap">
    <div class="elk-tabs__head" role="tablist">
      {%- if product.description != blank %}<button type="button" role="tab" aria-selected="true" data-tab="desc">""" + t('Full Description') + """</button>{% endif -%}
      {%- if el_info != blank %}<button type="button" role="tab" aria-selected="{% if product.description == blank %}true{% else %}false{% endif %}" data-tab="info">""" + t('Additional Information') + """</button>{% endif -%}
    </div>
    {%- if product.description != blank -%}
    <details class="elk-tab" data-tab="desc" open>
      <summary>""" + t('Full Description') + """<i aria-hidden="true"></i></summary>
      <div class="elk-tab__body rte">{{ product.description }}</div>
    </details>
    {%- endif -%}
    {%- if el_info != blank -%}
    <details class="elk-tab" data-tab="info"{% if product.description == blank %} open{% endif %}>
      <summary>""" + t('Additional Information') + """<i aria-hidden="true"></i></summary>
      <div class="elk-tab__body rte">{{ el_info }}</div>
    </details>
    {%- endif -%}
  </div>
</div>
<script>
  (() => {
    const root = document.getElementById('ElTabs-{{ section.id }}');
    if (!root) return;
    const tabs = [...root.querySelectorAll('.elk-tab')];
    const btns = [...root.querySelectorAll('.elk-tabs__head button')];
    const mobile = window.matchMedia('(max-width: 767px)');
    if (mobile.matches) tabs.forEach((d) => d.removeAttribute('open'));
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.setAttribute('aria-selected', x === b));
      tabs.forEach((d) => d.toggleAttribute('open', d.dataset.tab === b.dataset.tab));
    }));
  })();
</script>
{%- endif -%}
""" + schema('EL product tabs', {'enabled_on': {'templates': ['product']}}))

PRODUCT_TEMPLATE = {
    'sections': {
        'breadcrumb': {'type': 'el-product-breadcrumb', 'settings': {}},
        'main': {
            'type': 'main-product',
            'blocks': {
                'title': {'type': 'title', 'settings': {}},
                'price': {'type': 'price', 'settings': {}},
                'excerpt': {'type': 'custom_liquid', 'settings': {'custom_liquid':
                    "{%- if product.description != blank -%}<div class=\"elk-excerpt\">{{ product.description | strip_html | truncatewords: 50, '…' }}</div>{%- endif -%}"}},
                'variant_picker': {'type': 'variant_picker', 'settings': {'picker_type': 'button', 'swatch_shape': 'circle'}},
                'quantity_selector': {'type': 'quantity_selector', 'settings': {}},
                'buy_buttons': {'type': 'buy_buttons', 'settings': {'show_dynamic_checkout': False, 'show_gift_card_recipient': False,
                                                                     'show_physical_stores': False}},
            },
            'block_order': ['title', 'price', 'excerpt', 'variant_picker', 'quantity_selector', 'buy_buttons'],
            'settings': {'enable_sticky_info': True, 'color_scheme': 'scheme-1', 'media_size': 'medium', 'constrain_to_viewport': True,
                         'media_fit': 'contain', 'gallery_layout': 'thumbnail', 'mobile_thumbnails': 'show', 'media_position': 'left',
                         'image_zoom': 'lightbox', 'hide_variants': True, 'enable_video_looping': False, 'padding_top': 28, 'padding_bottom': 0},
        },
        'tabs': {'type': 'el-product-tabs', 'settings': {}},
        'disclosures': {'type': 'disclosures', 'settings': {'padding_top': 36, 'padding_bottom': 0}},
    },
    'order': ['breadcrumb', 'main', 'tabs', 'disclosures'],
}
write('templates/product.json', json.dumps(PRODUCT_TEMPLATE, ensure_ascii=False, indent=2))

for w_ in ('400', '600'):
    shutil.copyfile(os.path.join(ROOT, 'shopify', 'fonts', f'poppins-{w_}-latin.woff2'), os.path.join(OUT, 'assets', f'el-poppins-{w_}-latin.woff2'))
write('assets/el-kalles.css', read(os.path.join(ROOT, 'shopify', 'el-kalles.css')))

# ---------------------------------------------------------------- locales (merged into Dawn's files on upload)
key('WA_TEXT')
EN['el.og_image_alt'] = 'English Libros: English book fairs for international and bilingual schools in Spain and Portugal'
ES['el.og_image_alt'] = 'English Libros: ferias del libro en inglés para colegios internacionales y bilingües de España y Portugal'
EN['el.org_description'] = 'English book fairs for international and bilingual schools in Spain and Portugal, and an online shop of English children\'s books.'
ES['el.org_description'] = 'Ferias del libro en inglés para colegios internacionales y bilingües de España y Portugal, y una tienda online de libros infantiles en inglés.'

EN['el.wa_text'] = "Hi%20Conor%2C%20I%27d%20like%20to%20organise%20a%20book%20fair%20at%20my%20school."
ES['el.wa_text'] = EXTRA_TR['WA_TEXT']
def nest(d):
    out = {}
    for k, v in sorted(d.items()):
        a, b = k.split('.', 1)
        out.setdefault(a, {})[b] = v
    return out
def merge(a, b):
    for k, v in b.items():
        a[k] = merge(a.get(k, {}), v) if isinstance(v, dict) else v
    return a
for loc, data in (('en.default', EN), ('es', ES)):
    raw = read(os.path.join(DAWN, loc + '.json'))
    head = raw[:raw.index('*/') + 2] + '\n' if raw.startswith('/*') else ''
    base = json.loads(raw[len(head):] if head else raw)
    write(f'locales/{loc}.json', head + json.dumps(merge(base, nest(data)), ensure_ascii=False, indent=2))

# Dawn's own global settings (preset "Dawn"), untouched: the shop pages (collections, product, cart, search) look like
# standard Dawn with the new header and footer. Only change: the side cart (drawer) that opens when a book is added,
# like Conor's current shop (Kalles). No suggested products in it (cart_drawer_collection stays empty).
sd = json.loads(read(os.path.join(DAWN, 'settings_data.json')))
cur = dict(sd['presets']['Dawn'])
cur['cart_type'] = 'drawer'
sd['current'] = cur
write('config/settings_data.json', json.dumps(sd, indent=2))

# ---------------------------------------------------------------- shop page and "shop by" hubs (standard Dawn sections)
# Same content and order as Conor's current shop (Kalles): page.shop, collection.shop-by-age, collection.shop-by-category.
# The images are the shop's own files. Spanish texts: registered as theme translations (SHOP_ES, shopify/shop_es.json).
IMG = lambda name: 'shopify://shop_images/' + name
def banner(img):
    return {'type': 'image-banner', 'settings': {'image': IMG(img), 'image_height': 'adapt', 'show_text_box': False,
            'show_text_below': False, 'stack_images_on_mobile': False}}
def books(title):
    return {'type': 'featured-collection', 'settings': {'collection': 'all-products', 'products_to_show': 25, 'title': title,
            'heading_size': 'h2', 'columns_desktop': 5, 'enable_desktop_slider': True, 'swipe_on_mobile': True, 'columns_mobile': '2'}}
def col_list(handles):
    return {'type': 'collection-list', 'settings': {'title': '', 'columns_desktop': 6, 'columns_mobile': '2', 'image_ratio': 'square'},
            'blocks': {f'c{i}': {'type': 'featured_collection', 'settings': {'collection': h}} for i, h in enumerate(handles)},
            'block_order': [f'c{i}' for i in range(len(handles))]}
def tpl(secs):
    return {'sections': dict(secs), 'order': [k for k, _ in secs]}
SHOP_TEMPLATES = {
    'page.shop': tpl([
        ('banner', banner('Shop_Header.png')),
        ('intro', {'type': 'rich-text', 'settings': {'padding_top': 40, 'padding_bottom': 20}, 'blocks': {
            'heading': {'type': 'heading', 'settings': {'heading': 'Can’t wait for the next book fair?', 'heading_size': 'h1'}},
            'text': {'type': 'text', 'settings': {'text': '<p>Browse our online shop for a wide selection of English children’s books!</p>'}}},
            'block_order': ['heading', 'text']}),
        ('choose', {'type': 'multicolumn', 'settings': {'title': 'Choose How To Shop!', 'heading_size': 'h2', 'image_width': 'half',
            'image_ratio': 'adapt', 'columns_desktop': 3, 'column_alignment': 'center', 'background_style': 'none',
            'button_label': '', 'button_link': '', 'columns_mobile': '1'},
            'blocks': {k: {'type': 'column', 'settings': {'image': IMG(img), 'title': '', 'text': '', 'link_label': label, 'link': link}}
                       for k, img, label, link in (
                ('age', 'Shop_by_Age_Logo.png', 'Shop by Age', 'shopify://collections/shop-by-age'),
                ('category', 'Shop_by_Category_Logo.png', 'Shop by Category', 'shopify://collections/shop-by-category'),
                ('all', 'Shop_All_Logo.png', 'Shop All', 'shopify://collections/all-products'))},
            'block_order': ['age', 'category', 'all']}),
        ('best_sellers', books('Best Sellers')),
        ('whats_new', books('What’s New')),
    ]),
    'collection.shop-by-age': tpl([
        ('banner', banner('Shop_By_Age_Header.png')),
        ('ages', col_list(['0-3-years', '3-5-years', '5-7-years', '7-11-years', '11-13-years', '13-years'])),
        ('recommended', books('Recommended For You')),
    ]),
    'collection.shop-by-category': tpl([
        ('banner', banner('Shop_By_Category_Header.png')),
        ('list_1', col_list(['activity-books', 'interactive-books', 'adventure', 'mystery', 'animals-and-nature'])),
        ('list_2', col_list(['science-fiction', 'fiction', 'fantasy', 'science-technology', 'christmas-books', 'picture-books'])),
        ('list_3', col_list(['emotions', 'history', 'history-13', 'princesses', 'vehicles-and-construction'])),
        ('recommended', books('Recommended For You')),
    ]),
}
for name, data in SHOP_TEMPLATES.items():
    write(f'templates/{name}.json', json.dumps(data, ensure_ascii=False, indent=2))
SHOP_ES = {
    'Can’t wait for the next book fair?': '¿No puedes esperar a la próxima feria del libro?',
    '<p>Browse our online shop for a wide selection of English children’s books!</p>':
        '<p>¡Descubre en nuestra tienda online una amplia selección de libros infantiles en inglés!</p>',
    'Choose How To Shop!': '¡Elige cómo comprar!',
    'Shop by Age': 'Compra por edad',
    'Shop by Category': 'Compra por categoría',
    'Shop All': 'Ver todos los libros',
    'Best Sellers': 'Los más vendidos',
    'What’s New': 'Novedades',
    'Recommended For You': 'Recomendados para ti',
}
json.dump(SHOP_ES, open(os.path.join(ROOT, 'shopify', 'shop_es.json'), 'w'), ensure_ascii=False, indent=1)

theme = read(os.path.join(DAWN, 'theme.liquid'))
EL_HEAD = """    {%- comment -%} English Libros: new header/footer and brand fonts on the shop pages {%- endcomment -%}
    {% render 'el-fonts' %}
    {{ 'el-chrome.css' | asset_url | stylesheet_tag }}
    {%- liquid
      assign el_f = 'logo-v3.webp' | file_url | split: 'logo-v3.webp' | first
      assign el_r = routes.root_url
      if el_r == '/'
        assign el_r = ''
      endif
    -%}
    <script>window.EL_F={{ el_f | json }};window.EL_R={{ el_r | json }};</script>
    {%- unless settings.favicon %}<link rel="icon" type="image/png" href="{{ el_f }}favicon.png"><link rel="apple-touch-icon" href="{{ el_f }}apple-touch-icon.png">{% endunless %}
    {% render 'el-schema' %}
    {%- comment -%} Product page and side cart with the look of the current shop (Kalles): fonts and styles {%- endcomment -%}
    <style>@font-face{font-family:"Poppins";src:url({{ 'el-poppins-400-latin.woff2' | asset_url }}) format("woff2");font-weight:400;font-display:swap}@font-face{font-family:"Poppins";src:url({{ 'el-poppins-600-latin.woff2' | asset_url }}) format("woff2");font-weight:600;font-display:swap}@font-face{font-family:"SC_Gum_Kids";src:url({{ 'BryndanWriteBook-nGPM.ttf' | file_url }}) format("truetype");font-display:swap}</style>
    {{ 'el-kalles.css' | asset_url | stylesheet_tag }}
    <style>product-recommendations.related-products:not(.product-recommendations--loaded):not(.product-recommendations--empty){min-height:calc(95.5vw + 248px)}@media (min-width:750px){product-recommendations.related-products:not(.product-recommendations--loaded):not(.product-recommendations--empty){min-height:calc(100vw + 186px)}}@media (min-width:990px){product-recommendations.related-products:not(.product-recommendations--loaded):not(.product-recommendations--empty){min-height:min(25vw + 186px,470px)}}</style>
"""
EL_BODY = """    {%- comment -%} The new header's basket opens Dawn's side cart (like Kalles) and shows the number of items {%- endcomment -%}
    {%- if settings.cart_type == 'drawer' -%}
    <div id="cart-icon-bubble" hidden></div>
    <script>
      (() => {
        const link = document.querySelector('.el-chrome a.icon-btn[href$="/cart"]');
        if (!link) return;
        link.addEventListener('click', (e) => {
          const drawer = document.querySelector('cart-drawer');
          if (!drawer || /\\/cart\\/?$/.test(location.pathname)) return;
          e.preventDefault();
          drawer.open(link);
        });
        const show = (n) => {
          const c = document.getElementById('cartCount');
          if (c) { c.textContent = n; c.hidden = n === 0; }
          link.setAttribute('aria-label', link.getAttribute('aria-label').replace(/\\d+/, n));
        };
        document.addEventListener('DOMContentLoaded', () => {
          if (typeof subscribe !== 'function' || typeof PUB_SUB_EVENTS === 'undefined') return;
          subscribe(PUB_SUB_EVENTS.cartUpdate, () => fetch(window.Shopify && Shopify.routes ? Shopify.routes.root + 'cart.js' : '/cart.js')
            .then((r) => r.json()).then((c) => show(c.item_count)).catch(() => {}));
        });
      })();
    </script>
    {%- comment -%} Side cart extras like Kalles: coupon, "You may also like", terms checkbox (see snippets/cart-drawer) {%- endcomment -%}
    <div class="elk-toast" role="alert" hidden data-elk-toast>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M12 2 1 21h22zm1 15h-2v-2h2zm0-4h-2V9h2z"/></svg>
      <span>""" + TOAST_T + """</span>
      <button type="button" data-elk-toast-close aria-label="{{ 'accessibility.close' | t }}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m5 5 14 14M19 5 5 19"/></svg></button>
    </div>
    <script>
      (() => {
        const drawer = document.querySelector('cart-drawer');
        if (!drawer) return;
        const ss = { get: (k) => { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } },
                     set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
        const cache = {};
        const toast = document.querySelector('[data-elk-toast]');
        let timer;
        const hideToast = () => { if (toast) toast.hidden = true; };
        const slider = (box) => {
          const track = box.querySelector('.elk-upsell__track');
          const items = box.querySelectorAll('.elk-upsell__item');
          const dots = box.querySelectorAll('[data-elk-dot]');
          let i = 0;
          const go = (n) => {
            i = (n + items.length) % items.length;
            track.style.transform = 'translateX(' + (-100 * i) + '%)';
            items.forEach((el, k) => { el.toggleAttribute('aria-hidden', k !== i); el.querySelectorAll('a').forEach((a) => a.tabIndex = k === i && !a.classList.contains('elk-upsell__img') ? 0 : -1); });
            dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
          };
          box.addEventListener('click', (e) => {
            if (e.target.closest('[data-elk-prev]')) go(i - 1);
            else if (e.target.closest('[data-elk-next]')) go(i + 1);
            else if (e.target.closest('[data-elk-dot]')) go(+e.target.closest('[data-elk-dot]').dataset.elkDot);
          });
          go(0);
        };
        const setup = () => {
          const code = ss.get('elkCoupon');
          const disc = drawer.querySelector('[data-elk-discount]');
          if (disc) disc.value = code;
          const inp = drawer.querySelector('#CartDrawer-Coupon');
          if (inp && !inp.dataset.set) { inp.dataset.set = 1; inp.value = code; }
          const agree = drawer.querySelector('[data-elk-agree]');
          if (agree && !agree.dataset.set) { agree.dataset.set = 1; agree.checked = ss.get('elkAgree') === '1'; }
          const up = drawer.querySelector('[data-elk-upsell]');
          if (up && !up.dataset.done) {
            up.dataset.done = 1;
            const url = up.dataset.elkUpsell;
            (cache[url] = cache[url] || fetch(url).then((r) => r.text())).then((html) => {
              const box = new DOMParser().parseFromString(html, 'text/html').querySelector('.elk-upsell__box');
              if (!box || !box.querySelector('.elk-upsell__item') || !up.isConnected) return;
              up.replaceChildren(box);
              slider(box);
            }).catch(() => {});
          }
        };
        const coupon = (open) => {
          const p = drawer.querySelector('[data-elk-coupon]');
          if (!p) return;
          p.classList.toggle('is-open', open);
          if (open) setTimeout(() => { const i = p.querySelector('input'); if (i) i.focus({ preventScroll: true }); }, 250);
          else { const b = drawer.querySelector('[data-elk-coupon-open]'); if (b) b.focus({ preventScroll: true }); }
          const inner = drawer.querySelector('.drawer__inner');
          if (inner) inner.scrollTop = 0;
        };
        const save = () => {
          const inp = drawer.querySelector('#CartDrawer-Coupon');
          ss.set('elkCoupon', inp ? inp.value.trim() : '');
          setup();
          coupon(false);
        };
        document.addEventListener('click', (e) => {
          const el = e.target;
          if (el.closest('[data-elk-coupon-open]')) coupon(true);
          else if (el.closest('[data-elk-coupon-close]')) coupon(false);
          else if (el.closest('[data-elk-coupon-save]')) save();
          else if (el.closest('[data-elk-toast-close]')) hideToast();
          else if (el.closest('#CartDrawer-Checkout')) {
            const agree = drawer.querySelector('[data-elk-agree]');
            if (agree && !agree.checked) {
              e.preventDefault();
              e.stopPropagation();
              if (toast) { toast.hidden = false; clearTimeout(timer); timer = setTimeout(hideToast, 5000); }
            } else setup();
          }
        }, true);
        document.addEventListener('change', (e) => {
          if (e.target.matches('[data-elk-agree]')) { ss.set('elkAgree', e.target.checked ? '1' : ''); if (e.target.checked) hideToast(); }
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && e.target.id === 'CartDrawer-Coupon') { e.preventDefault(); save(); }
          if (e.key === 'Escape' && drawer.querySelector('[data-elk-coupon].is-open')) { e.stopPropagation(); coupon(false); }
        }, true);
        new MutationObserver(setup).observe(drawer, { childList: true, subtree: true });
        setup();
      })();
    </script>
    {%- endif %}
    {%- if request.locale.iso_code == 'es' -%}<script src="{{ 'el.es.js' | asset_url }}" defer></script>{%- else -%}<script src="{{ 'el.js' | asset_url }}" defer></script>{%- endif %}
"""
# meta description: like Kalles, fall back to the shop description when a collection or product has none
_md = """    {% if page_description %}
      <meta name="description" content="{{ page_description | escape }}">
    {% endif %}"""
assert theme.count(_md) == 1
theme = theme.replace(_md, """    {% if page_description %}
      <meta name="description" content="{{ page_description | escape }}">
    {% elsif shop.description != blank %}
      <meta name="description" content="{{ shop.description | escape }}">
    {% endif %}""")
assert theme.count('  </head>') == 1 and theme.count('  </body>') == 1
theme = theme.replace('  </head>', EL_HEAD + '  </head>').replace('  </body>', EL_BODY + '  </body>')
_b = '<body class="gradient'
assert theme.count(_b) == 1
theme = theme.replace(_b, _b + "{% if template.name == 'product' %} elk-product{% endif %}")
write('layout/theme.liquid', theme)

# ---------------------------------------------------------------- legal page bodies (created as Shopify pages)
legal = {}
for fn in ('legal-notice.html', 'privacy-policy.html'):
    for lang, path in (('en', S('pages', fn)), ('es', S('pages_es', fn))):
        body = read(path).split('\n', 1)[1]
        m = re.search(r'<div class="wrap legal">(.*)</div>\s*</section>\s*$', body, re.S)
        b = links(m.group(1)).replace('{{ R }}', '/es' if lang == 'es' else '')
        legal.setdefault(fn, {})[lang] = re.sub(r'\n\s*', '\n', b.strip())
json.dump(legal, open(os.path.join(ROOT, 'shopify', 'legal_pages.json'), 'w'), ensure_ascii=False, indent=1)

json.dump(sorted(FILES_USED), open(os.path.join(ROOT, 'shopify', 'files_used.json'), 'w'), indent=0)
print('theme files:', sum(len(f) for _, _, f in os.walk(OUT)), '| locale keys:', len(EN), '| Files used:', len(FILES_USED))
print('untranslated (kept in English):', sum(1 for k in EN if EN[k] == ES[k] and k.startswith('el.')))
