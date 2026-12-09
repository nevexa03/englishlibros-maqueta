"""Two-page A4 dossier for schools (ES + EN), same look as the website.
usage: python3 -I dossier/build_dossier.py   ->  dossier/dossier-es.html, dossier-en.html
then:  node dossier/pdf.js                   ->  dossier/English-Libros-dossier-ES.pdf / -EN.pdf"""
import os, io
from string import Template
import qrcode, qrcode.image.svg

HERE = os.path.dirname(os.path.abspath(__file__))
PHONE = '+34 663 069 998'
EMAIL = 'englishlibros@hotmail.com'   # current address; switch to bookfairs@englishlibros.com once it works
WEB = 'englishlibros.com'
WA = 'https://wa.me/34663069998'

def qr_svg(url):
    img = qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=10, border=0)
    buf = io.BytesIO(); img.save(buf)
    s = buf.getvalue().decode()
    return s[s.index('<svg'):]

LOGOS = ['bsb', 'morna', 'st-george', 'la-devesa', 'kings', 'sotogrande', 'laude', 'richmond']
PHOTOS = ['fair-tour-v2', 'pupil-two-books', 'ig-boy-browsing', 'pupils-picture-book-two', 'stand-tablecloth', 'john', 'conor']

T = {
'es': dict(
    lang='es', doc='Dossier para colegios',
    eyebrow='Ferias del libro en inglés · España y Portugal',
    h1='La feria del libro que tus alumnos esperan con ilusión.',
    lead='Llevamos a tu colegio miles de libros en inglés para todas las edades. Tus alumnos descubren libros que les encantan, tu colegio despierta la pasión por la lectura y además el colegio recibe en libros el 15% de las ventas. <b>Sin ningún coste y sin trabajo para el colegio.</b>',
    sticker='¡15% de las ventas, en libros!',
    k1n='15%', k1h='de las ventas, en libros para tu colegio', k1='Tu colegio recibe, en libros, el equivalente al 15 % del total de las ventas de la feria.',
    k2n='0 €', k2h='sin ningún coste', k2='Organizar la feria no le cuesta nada al colegio. Sin cuotas y sin compromiso.',
    k3n='✓', k3h='nos encargamos de todo', k3='Transporte, montaje, venta y recogida. Vosotros solo ponéis el espacio.',
    s1n='80+', s1='colegios en España y Portugal', s2n='16', s2='años llevando libros en inglés a los colegios',
    s3n='45.000+', s3='alumnos pasan por nuestras ferias cada año', s4n='0–18', s4='libros para cada edad, de Infantil a Bachillerato',
    how_eb='Cómo funciona', how_h='Organizar una feria no puede ser más fácil.',
    st1h='Elige la fecha', st1='Buscamos contigo la fecha que mejor le venga a tu colegio.',
    st2h='Llevamos la feria', st2='Llegamos con miles de libros en inglés seleccionados con cariño y nos encargamos de todo el montaje.',
    st3h='Descubrir y disfrutar', st3='Los alumnos exploran y eligen los libros que más les gustan. Familias y profesorado también pueden visitarla.',
    st4h='15% en libros', st4='Al terminar, el colegio recibe en libros el equivalente al 15% de las ventas de la feria.',
    c1='Miles de libros', c2='Explorar y elegir', c3='Cada alumno elige el suyo',
    p2_eb='Para el colegio', p2_h='Nos encargamos de todo.',
    p2_lead='Cero trabajo extra para el profesorado. Nuestro equipo gestiona toda la feria: transportamos los libros, montamos los expositores, ayudamos a cada alumno a encontrar su próximo libro favorito y lo recogemos todo al terminar.',
    li1='Transporte y entrega de todos los libros', li2='Montaje y organización completos', li3='Gestión de todas las compras y pagos',
    li4='Carteles e información para las familias', li5='Recogida y embalaje', li_you='Vosotros solo ponéis el espacio',
    ages_h='Libros para cada edad, gusto y nivel', ages='Libros de tela y sonidos, primeros lectores, novela, cómic, divulgación y juvenil. Hasta para el profesorado.',
    a1='0–6', a2='6–12', a3='13–15', a4='15–18', a5='Profesores',
    rb_n='100%', rb='de los colegios repiten', rb_t='Todos los colegios que han tenido una feria de English Libros han vuelto a contar con nosotros, y muchos organizan dos ferias al año.',
    q_eb='Lo que dicen los colegios',
    q1='English Libros lleva 3 años visitando nuestro colegio y siempre hay mucha emoción antes, durante y después de su llegada. Se han convertido en una parte importante de nuestro calendario escolar.',
    q1n='Gilly Clifford', q1r='Coordinación de inglés · The British School of Barcelona (Sitges)',
    q2='Dos veces al año recibimos con mucha ilusión a John y a su familia en Morna. Su selección engancha a todos los lectores, desde los más pequeños hasta los adolescentes. ¡Ya estamos deseando que vuelva!',
    q2n='Fiona Robertson', q2r='Dirección de Primaria · Morna International College, Ibiza',
    q3='Los alumnos se fueron con sus libros en la mano y con más ganas que nunca de leer en inglés. Queremos dar las gracias a John y a Conor porque todo salió perfecto.',
    q3n="Paul O'Neil", q3r='Docente · La Devesa School, Elche',
    trust='Colegios internacionales y bilingües que confían en nosotros',
    who_h='Una empresa familiar', who='English Libros nació hace más de 16 años como un pequeño proyecto familiar con una ilusión sencilla: acercar los libros en inglés a los niños y compartir nuestra pasión por la lectura. John y Conor están en cada feria.',
    cta_h='¿Organizamos una feria en tu colegio?', cta='Escríbenos y te proponemos fechas. Respuesta en 24–48 horas, sin compromiso.',
    qr='Escanea para escribir a Conor por WhatsApp',
),
'en': dict(
    lang='en', doc='Information for schools',
    eyebrow='English book fairs · Spain &amp; Portugal',
    h1='The book fair your students look forward to.',
    lead='We bring thousands of English-language books for every age to your school. Your students discover books they love, your school inspires a passion for reading, and your school receives books worth 15% of all sales. <b>No cost and no extra work for your school.</b>',
    sticker='15% of sales back in books!',
    k1n='15%', k1h='of fair sales back in books', k1='Your school receives books worth 15% of total sales at the fair.',
    k2n='€0', k2h='no cost at all', k2='Hosting the fair costs your school nothing. No fees and no commitment.',
    k3n='✓', k3h='we take care of everything', k3='Transport, setup, sales and packing away. All you provide is a space.',
    s1n='80+', s1='partner schools in Spain and Portugal', s2n='16', s2='years bringing English books to schools',
    s3n='45,000+', s3='students at our fairs every year', s4n='0–18', s4='books for every age, from Early Years to Sixth Form',
    how_eb='How it works', how_h="Hosting a book fair couldn't be easier.",
    st1h='Choose your date', st1='We work with you to find a suitable date for your school.',
    st2h='We bring the fair', st2='We arrive with thousands of carefully selected English-language books and take care of the entire setup.',
    st3h='Discover and enjoy', st3='Students explore and choose books they love. Parents and staff are also welcome to visit.',
    st4h='15% back in books', st4='After the fair, your school receives books worth 15% of all sales.',
    c1='Thousands of books', c2='Explore and choose', c3='Every student chooses their own',
    p2_eb='For your school', p2_h='We take care of everything.',
    p2_lead='Zero extra workload for teachers. Our experienced team manages every part of the fair, from transporting the books and setting up the displays to helping students find their next favourite book and packing everything away.',
    li1='Transport and delivery of all books', li2='Complete setup and organisation', li3='All purchases and payments',
    li4='Posters and information for families', li5='Packing and collection', li_you='All you provide is a space',
    ages_h='Books for every age, interest and reading level', ages='Board and sound books, early readers, fiction, graphic novels, non-fiction and young adult. Even for teachers.',
    a1='0–6', a2='6–12', a3='13–15', a4='15–18', a5='Teachers',
    rb_n='100%', rb='rebooking rate', rb_t='Every school that has hosted an English Libros book fair has welcomed us back, and many organise two fairs a year.',
    q_eb='What schools say',
    q1='English Libros have been visiting our school for the last 3 years and there is always a buzz of excitement before, after and during their arrival. They have become a big part of our yearly calendar.',
    q1n='Gilly Clifford', q1r='Head of English · The British School of Barcelona (Sitges)',
    q2="Twice a year, we eagerly welcome John and his family to Morna. His thoughtfully curated selection engages every reader, from nursery to teens. We can't wait for his next visit!",
    q2n='Fiona Robertson', q2r='Head of Primary · Morna International College, Ibiza',
    q3='Students left with books in hand and a renewed enthusiasm for reading in English. We wish to thank John and Conor for making everything run so smoothly.',
    q3n="Paul O'Neil", q3r='Teacher · La Devesa School, Elche',
    trust='International and bilingual schools that trust us',
    who_h='A family business', who='English Libros began over 16 years ago as a small family initiative with a simple ambition: to make English-language books accessible to children and share our passion for reading. John and Conor are at every fair.',
    cta_h='Shall we bring the fair to your school?', cta="Get in touch and we'll suggest dates. A response within 24–48 hours, no commitment.",
    qr='Scan to WhatsApp Conor',
),
}

from PIL import Image
os.makedirs(os.path.join(HERE, 'img'), exist_ok=True)
for n in PHOTOS:
    src = os.path.join(HERE, '..', 'assets', 'img', n + '-1000.webp')
    if not os.path.exists(src): src = src.replace('-1000.webp', '.webp')
    im = Image.open(src).convert('RGB'); im.thumbnail((1000, 1000))
    im.save(os.path.join(HERE, 'img', n + '.jpg'), quality=80, optimize=True, progressive=True)

HTML = Template(open(os.path.join(HERE, 'template.html'), encoding='utf-8').read())
qr = qr_svg(WA)
logos = ''.join(f'<img src="../assets/logos/{l}.webp" alt="">' for l in LOGOS)
for lang, t in T.items():
    html = HTML.substitute(**t, PHONE=PHONE, EMAIL=EMAIL, WEB=WEB, QR=qr, LOGOS=logos)
    open(os.path.join(HERE, f'dossier-{lang}.html'), 'w', encoding='utf-8').write(html)
    print('wrote', f'dossier-{lang}.html')
