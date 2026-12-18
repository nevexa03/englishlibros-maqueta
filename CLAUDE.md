# English Libros · contexto del proyecto (léelo antes de trabajar)

Pablo es diseñador web freelance. Su cliente es **Conor (English Libros)**: ferias del libro en inglés
en colegios internacionales y bilingües de España y Portugal, más una tienda online de libros infantiles.
Este repo es la **maqueta** de la nueva web; después se pasa al tema de **Shopify de Conor**.

- Maqueta publicada (GitHub Pages): https://englishlibros.pabloausinvillena.com (lleva `noindex` a propósito).
- Web y tienda actual de Conor: https://englishlibros.com (Shopify).
- Idiomas: inglés en la raíz, español en `es/`.

## Reglas que no se rompen
1. **Datos privados de Conor** (NIE, dirección postal) **nunca** van en el repo ni en la maqueta: en los textos legales
   se muestran como "(shown on the live website)" / "(se muestra en la web definitiva)". El repo es público.
2. **Shopify**: trabaja solo en la tienda de Conor (English Libros). Si la cuenta de Claude tiene conectada otra tienda
   distinta, **no la toques**. Tampoco uses Klaviyo salvo que Pablo lo pida para la tienda de Conor.
3. **Nunca publiques un tema** en la tienda de Conor sin su aprobación: trabaja en un **tema sin publicar**
   (Dawn nuevo, ver "Tema base"), manda el enlace de vista previa y publica solo cuando Conor diga que sí.
   No toques el tema publicado actual (Kalles): es el plan B.
4. No pidas contraseñas por chat. Pablo tiene el acceso completo que le dio Conor; usuario y contraseña nunca en el chat ni en el repo. Si hace falta una
   clave (p. ej. Theme Access), que vaya por el formulario seguro de credenciales, nunca en el chat ni en el repo.
5. Los vídeos de niños tienen permiso de las familias (confirmado por Conor).
6. Commits: autor `Pablo <nevexa03@users.noreply.github.com>`, rama `main`, `git push origin main`.

## Cómo se construye
- Fuente en `src/`: `src/pages/*.html` (la 1.ª línea es JSON con título/meta), `src/partials/`, `src/snippets/`
  (`{{> nombre}}`). Generar todo: `python3 -I build.py` → páginas EN en la raíz y ES en `es/`.
  Antes de `git add`, borrar `src/__pycache__`.
- **Traducción**: `src/i18n_es.py`. `TR` = textos y atributos exactos (alt, placeholder, aria-label, title, content) EN→ES.
  `JS` = pares de subcadenas exactas para `assets/js/site.es.js` (el build falla si una no existe en `site.js`).
  Lo que no tiene traducción se lista en `src/i18n_missing.txt` (≈93, casi todo nombres propios y texto legal).
  Si cambias un texto inglés, cambia también su clave en `TR`.
- **Imágenes**: `assets/img/NOMBRE.webp` + `-1000` y `-600` (y a veces `-320`). `build.py` añade srcset/sizes solo;
  `data-sizes="..."` en el `<img>` fuente fija un `sizes` propio. `FOCUS` en `build.py` = object-position por imagen.
- CSS en `assets/css/site.css` (bloques añadidos por versión al final), JS en `assets/js/site.js`.
- Prueba local: `python3 -m http.server 8765` y Playwright (Chromium ya instalado en las sesiones en la nube).

## Estado actual (diciembre 2026)
- Hecho: todo el copy nuevo de Conor, mapa anónimo de colegios, recorrido de 7 puntos (foto `fair-tour-v2`),
  6 vídeos testimonio (`assets/video/vt-*.mp4`), galería "See all photos" con 36 fotos reales del Drive,
  email `bookfairs@englishlibros.com`, colegio de Allyra = British School of Alzira.
- Conor pidió (9 dic 2026) quitar las fotos del equipo (John, Conor y Cristian en ferias): el antiguo bloque "The team" de
  About Us es ahora "At the fair · Moments from our fairs." con fotos de ferias con niños y esas fotos se han borrado del repo. Por la tarde del 9 dic Conor pidió
  quitar también sus retratos de la web: la cabecera de About Us lleva ahora `reader-bag-steps` ("Happy readers") y
  `readers-floor-circle` ("Fair day!"), fotos que le gustan mucho; `john.webp`/`conor.webp` están borrados.
  **En el dossier sí siguen** las caras de John y Conor (`dossier/img/john.jpg`, `conor.jpg`, archivos fijos), sin la frase
  "John and Conor are at every fair" (la quitó Conor).
  Los nombres de John y Conor en los textos se quedan tal cual.
- **Foto prohibida**: `fair-girls` (tres niñas sonriendo con polo blanco, "Big smiles") se ve muy mal. Pablo pidió no usarla
  nunca, en ninguna página; está borrada del repo. Ojo también con `fair-browsing`, que tiene el mismo aspecto sobreprocesado.
- Auditoría completa hecha (18 páginas, móvil y ordenador): Lighthouse ordenador 97–100, móvil 78–90,
  accesibilidad 96–100, CLS 0, todas las interacciones OK. Fallos encontrados ya corregidos.

- **Dossier para colegios** (9 dic 2026, lo pidió Conor para un contacto que lo enviará a colegios): `dossier/`,
  2 páginas A4 en ES y EN. Generar: `python3 -I dossier/build_dossier.py`, servidor en el puerto 8766 y `node dossier/pdf.js`
  → `dossier/English-Libros-dossier-ES.pdf` / `-EN.pdf`. Mensajes clave: 15% de las ventas para el colegio, sin coste,
  nos encargamos de todo. Sin caras de niños en primer plano (se manda a colegios nuevos). Email: `englishlibros@hotmail.com`
  hasta que funcione bookfairs@. Sin web por ahora:
  Pablo añadirá web y correo nuevo cuando la web nueva esté publicada (`WEB` sigue en build_dossier.py). Las fotos van como JPEG (`dossier/img/`) para que el PDF pese ~2 MB.
  El 15 % es **en libros** (Conor, 9 dic 2026): "15% of fair sales back in books" / "15 % de las ventas, en libros para tu colegio";
  todas las menciones del 15 % lo dicen así. Página 2 con 3 opiniones: BSB, Morna y La Devesa (Paul O'Neil).
  Sin `box-shadow` con desenfoque, `opacity` ni `rgba` en el dossier: en el visor de PDF del iPhone salen como rectángulos grises
  (se quitaron el 9 dic 2026 porque Conor los veía en su móvil).
- **Mapa**: 84 puntos; Conor añadió (9 dic) 1 colegio en Bilbao (región `pv`, País Vasco) y 3 en Zaragoza (`ara`, Aragón).
  Sin la etiqueta "Atlantic Ocean" (se veía encima de Galicia). El logo de British School of Alzira (`assets/logos/bs-alzira.webp`) ya está en la nota de Allyra (lo pasó Pablo el 9 dic).
- **"Students", no "pupils"** (lo pidió Conor el 9 dic 2026), en la web y en los dossiers. Los nombres de archivo `pupil-*.webp`
  y los id de formulario (`q-pupils`, `f-pupils`) se quedan como están porque no se ven.

## Acuerdos con Conor (traídos de los chats de la cuenta anterior de Claude, nov–dic 2026)
- **Fases**: ahora la **fase A = la web** (inicio, Book Fair Experience, Our Partners, Testimonials, About Us, Contact, FAQ).
  La **fase B = la tienda**, prevista desde mediados de enero 2027: best sellers en la página de inicio + botón a todos los libros/colecciones,
  y el header/footer nuevos. **Las fichas de producto de cada libro se quedan con la plantilla**: personalizarlas es trabajo aparte
  (solo si Conor lo paga).
- **Lo prometido a Conor en la fase A** (propuesta del 22 nov y resumen de pago del 9 dic; los precios no van aquí):
  diseño nuevo con color, animaciones y vídeo en portada; inicio rediseñado; móvil, tablet y ordenador; formulario para reservar
  ferias; Book Fair Experience con fotos, galería y vídeo; Our Partners con logos y mapa; About Us y Contacto; SEO básico;
  maqueta cambiada hasta que le guste; 1 mes de ajustes desde la entrega. **Extras de regalo**: traducción completa al español con
  selector EN | ES, recorrido de 7 puntos, buscador de libros por edad y gustos (`#finder`), calendario de ferias por meses
  (`.cal-grid`), WhatsApp y email en toda la web, formulario de contacto con pestañas (reservar feria / pedido online / otra
  consulta), aviso legal y privacidad EN+ES, **configurar el dominio y el correo `bookfairs@englishlibros.com`** (la cuota del
  proveedor de correo no está incluida). También: dossier ES+EN y logo vectorizado. Todo eso ya está en la maqueta salvo el correo.
  **Fase B** (si la contrata): tienda por edades y libros en inicio, 60 libros subidos con ficha, carrito con barra de envío
  gratis, un código de descuento por colegio (hasta 80), plantilla de flyer con QR, Klaviyo y 3 meses de ajustes.
  La web nueva se cobra **cuando esté publicada en su Shopify con su visto bueno**.
- Ideas para B o planes mensuales, todas opcionales: subida masiva de libros por CSV, carrito
  lateral con barra de envío gratis y upsell de accesorios de lectura (luz LED, marcapáginas) con Rapid Cart, emails de carrito
  abandonado con Klaviyo (solo si Pablo lo pide, regla 2), oferta de 2 libros distintos.
- **Trato con Conor**: se le escribe en español (es de familia inglesa, habla español). Pablo firma como "Pablo Ausín".
  Mensajes naturales, cortos, sin meterle prisa.
- **Preferencias de Conor**: no poner en la web el % que recibe el colegio (el 15 % solo va en el dossier); sin nombres de colegios
  (mapa de 80 puntos anónimos, en inicio solo logos); fotos de su Instagram/las ~100 que mandó, y él enviará sus favoritas.
- **Datos de las ferias que dio Conor** (2 dic): 1 día; montaje 1 h 15 min; de 7:30 hasta que se va el último padre;
  16 mesas suyas + 5 del colegio; más de 1.500 libros; los niños pagan en efectivo con sobres personalizados, los padres con
  tarjeta o Bizum; envían póster y, si hace falta, un comunicado; sin coste ni mínimo de alumnos; el colegio elige los libros
  al final del día con su crédito.
- **Cambios de Conor tras ver la vista previa (11 dic 2026)**, hechos en la maqueta y en el tema: fuera la frase "Family-run English book fairs…"
  del pie (logo y redes quedan solos); la foto `readers-floor-circle` de About Us dice "Book Fair Day!" (ES "¡Día de feria del libro!");
  en "What we do" de Book Fair Experience, "Walk the class to the fair" pasa a "Assist students with book recommendations"
  (ES "Ayudar a los alumnos con recomendaciones de libros"). Orden de la lista: Transport · Setup · Assist students · Purchases and payments ·
  Packing. Foto pequeña de la cabecera de Book Fair Experience = `books-covers-pile` (portadas con Sleepy Unicorn y Elepop, 1200 px, la mandó Conor
  por WhatsApp el 11 dic y Pablo pidió ponerla; hay que subirla a Archivos de Shopify con ese nombre). Antes fue `books-table-sunny` y antes `pupil-two-books`
  (que sigue en el dossier). Los "descuentos para alumnos y profesores" de su FAQ siguen sin ponerse en la web.
- **Calendario de ferias (13 dic 2026, Conor)**: intro "Every month, a new adventure through books. Discover our book fairs throughout the school year."
  (ES "Cada mes, una nueva aventura entre libros. Descubre nuestras ferias a lo largo del curso escolar."); octubre "Spooky season fair" / "Feria de Halloween";
  noviembre "Autumn fair" / "Feria de libros de otoño". La descripción de noviembre (regalos de Navidad) no la cambió.
- **Campaña para captar colegios** (la quiere Conor, sobre todo privados y concertados): Meta "Clientes potenciales" con
  formulario instantáneo (Mayor intención; preguntas: colegio, ciudad, tipo privado/concertado/público, cargo, trimestre).
  Requiere acceso a su Meta Business y política de privacidad publicada. No entra en A ni B: se presupuesta aparte.
  **Nada de emails masivos a colegios sin consentimiento** (LSSI); a sus 80 colegios sí, porque ya trabaja con ellos.
- **Tienda**: `english-books-shop.myshopify.com`, plan Basic, EUR, dominio principal `englishlibros.com`. Pablo **no es colaborador**:
  entra con el acceso completo que le dio Conor (usuario y contraseña nunca en el chat ni en el repo). El conector de Shopify de Claude
  ya está conectado a esta tienda (comprobado el 9 dic 2026). Temas que no se tocan: el "Dawn" viejo de 2023, "Savour…", "Colorblock".
- **Tema de trabajo** (añadido por Pablo el 9 dic 2026, Dawn 16.2.0 limpio, sin publicar):
  **"Nueva web EnglishLibros · Dawn · Pablo dic 2026"**, `gid://shopify/OnlineStoreTheme/190080549165`. Solo una sesión a la vez edita este tema.
- **Flujo en Shopify**: añadir Dawn nuevo desde la Theme Store (sin publicar) →
  `shopify theme pull` → montar la maqueta → `shopify theme push` / `shopify theme dev` para la vista previa → enseñarlo a Conor
  → publicar solo con su OK (regla 3).
- **Tema base: Dawn nuevo, no duplicar el actual** (decidido por Pablo el 9 dic 2026). El tema publicado de Conor es **Kalles 4.2**
  (tema de pago de ThemeForest, copia activa "Borrador Nueva Web 29/04/25"): pesado, con mucho CSS/JS global que chocaría con la
  maqueta. Dawn (tema oficial gratuito de Shopify) es ligero, actualizado y compatible con Translate & Adapt y el formulario nativo.
  Kalles se queda publicado y sin tocar hasta que Conor apruebe Dawn; si algo falla, se vuelve a Kalles con un clic.
  Al cambiar a Dawn, colecciones, fichas de producto y carrito pasan al aspecto de Dawn (con header/footer y colores nuevos):
  revisarlas antes de la vista previa, y comprobar si la tienda usa algo propio de Kalles (lista de deseos, vista rápida,
  guía de tallas, metacampos del tema) para avisar a Conor. Productos, colecciones, pedidos, clientes y menús no dependen del tema.

## Tema de Shopify (hecho el 9 dic 2026, sin publicar)
- **El tema se genera desde la maqueta**: `python3 -I shopify/build_theme.py` → `shopify/theme/` (no editar esos archivos a mano;
  cambiar la maqueta o el generador). Cada `<section>` de una página es una sección de Shopify; los textos con traducción en
  `src/i18n_es.py` (+ `EXTRA_TR` del generador) van a `locales/en.default.json` / `es.json` (claves `el.*`, fusionadas con las de Dawn
  desde `shopify/dawn-base/`, copia exacta de Dawn 16.2.0). Fotos, logos y vídeos = Archivos de Shopify con el mismo nombre (`?width=` para tamaños).
- Páginas de marca con layout propio `layout/el.liquid` (CSS/JS de la maqueta: `el.css`, `el.js`/`el.es.js`): index,
  page.book-fair-experience, page.where-you-can-find-us (handle `where-can-you-find-us`), page.testimonials, page.about-us,
  page.contact, page.legal-notice, page.privacy-policy.
- **La tienda replica la de Kalles (decidido por Pablo el 10 dic 2026)**: colecciones, fichas de producto, carrito y búsqueda son
  **Dawn de serie** (ajustes del preset "Dawn" sin colores ni fuentes de marca) con la cabecera y el pie nuevos (`el-chrome.css`,
  estilos limitados a `.el-chrome`). `/pages/shop` (`page.shop.json`) y los hubs `collection.shop-by-age` / `collection.shop-by-category`
  tienen el mismo contenido y orden que en Kalles, con secciones normales de Dawn (`SHOP_TEMPLATES` del generador): banner, título,
  "Choose How To Shop!" (3 círculos de Archivos), Best Sellers y What's New (los dos muestran `all-products`, como en Kalles: no hay
  colección de más vendidos). Sus textos en ES (`shopify/shop_es.json`) se registran con `translationsRegister` sobre
  `OnlineStoreThemeJsonTemplate/<plantilla>?theme_id=...`; si se cambia el texto de una plantilla hay que volver a registrarlos.
  Carrito: `cart_type: drawer` (carrito lateral básico de Dawn, sin barra de envío gratis ni productos sugeridos); el icono de la
  cabecera nueva lo abre y su contador se actualiza (script en `EL_BODY` de `theme.liquid`; en las páginas de marca lleva a `/cart`).
  **Ficha de producto y carrito lateral = copia del aspecto de Kalles** (lo pidió Pablo el 10 dic 2026: que se vean igual que en la web
  actual, ni mejor ni peor, porque quiere venderle a Conor las fichas personalizadas en la fase B). Todo en `shopify/el-kalles.css`
  (→ `assets/el-kalles.css`, limitado a `body.elk-product` y `cart-drawer`): Poppins 400/600 (`shopify/fonts/`, OFL), migas en barra gris
  (`sections/el-product-breadcrumb`), título 23,5 px, precio gris 22 px sin "EUR" (parche en `snippets/price.liquid`), extracto de 50 palabras,
  cantidad en píldora + botón amarillo `#FFB100` con la fuente SC_Gum_Kids (`BryndanWriteBook-nGPM.ttf` de Archivos), sin "Comprar ya",
  pestañas "Full Description" / "Additional Information" en banda turquesa `#98D8DB` (acordeón en móvil; `sections/el-product-tabs`,
  el segundo texto sale del metacampo `custom.additonal_information`, con la errata en la clave), sin productos relacionados (Kalles no los
  tiene). Carrito: 340 px, "SHOPPING CART", foto 120 px, papelera en el "−" con 1 unidad, "Subtotal:", nota de impuestos y "CHECK OUT" amarillo.
  **Extras del carrito de Kalles añadidos** (Pablo, 10 dic 2026; en `snippets/cart-drawer` + script en `EL_BODY` de `theme.liquid`):
  banda gris con botón de cupón (panel "Add A Coupon"; el código va al pago en el campo oculto `discount` del formulario, comprobado:
  llega como `discount_code`), "You may also like" (`sections/el-cart-upsell`, recomendaciones de Shopify del último libro añadido,
  5 con flechas y puntos) y "I agree with the terms and conditions." obligatoria (si no se marca sale la barra "You must agree…").
  **Exactamente igual que Kalles, fallos incluidos** (lo pidió Pablo el 10 dic 2026): la casilla de términos está oculta (solo se ve el texto;
  al pulsarlo se marca sin que se note) y el botón "Save" del cupón es blanco sobre blanco. Arreglarlo es trabajo de la fase B. Colecciones, página de carrito y búsqueda siguen Dawn de serie.
  **No adelantar nada de la fase B**: la tienda por edades nueva, el carrito con barra de envío gratis y las fichas personalizadas son fase B.
  En el tema siguen archivos viejos sin uso (`el-shop-*`, `snippets/el-book.liquid`): no se pueden borrar por API.
- Formularios = formulario nativo de contacto de Shopify (llegan a `englishlibros@hotmail.com`, el email de la tienda);
  `EMAIL` del generador = email que se ve en la web (cambiar a bookfairs@ cuando funcione). Best sellers, portadas del hero y buscador de libros usan productos reales.
- **Subir cambios**: generar → commit y push a main → `themeFilesUpsert` con body `URL` =
  `https://raw.githubusercontent.com/nevexa03/englishlibros-maqueta/<sha>/shopify/theme/<ruta>` (máx. 50 por llamada; comprobar `job { done }`).
  `theme_bash`/`theme_screenshot` del conector ven una copia vieja del tema: no usarlos para editar ni para revisar. Revisar con Playwright
  en `https://englishlibros.com/?preview_theme_id=190080549165` (el entorno `englishlibros-maqueta` permite esos dominios).
  Borrar archivos del tema por API está bloqueado: `assets/el-locale-en.json` y `-es.json` quedaron vacíos (`{}`), se pueden borrar a mano.
- **SEO de imágenes** (9 dic 2026): alt descriptivos con "English book fair"/"libros en inglés" (EN y ES en `TR`, bloque v16),
  logos "X logo"/"Logo de X"; el generador pone width/height a todas las imágenes (`img{height:auto}` en el.css), logos de colegios a
  `?width=200`, logo con srcset, portadas con srcset, alt de reserva = título del libro en las fotos de producto de Dawn (6 archivos de
  Dawn copiados en `shopify/dawn-base/` y parcheados en `DAWN_ALT`), og:image con alt/tamaño, JSON-LD Organization + WebSite (`el-schema`),
  favicon en las páginas de tienda. Los alt de las fotos de producto en la propia tienda siguen vacíos
  (escribirlos es tocar datos de la tienda: solo con OK de Pablo). Lighthouse tras el cambio: inicio móvil 86, ordenador 97, producto móvil 75.
- **10 dic 2026**: (1) fichas de producto sin salto al cargar las recomendaciones: `theme.liquid` reserva su altura (medida a 360–1920 px)
  y `global.js` de Dawn (copia exacta en `dawn-base/`, parcheada en `DAWN_ALT`) añade `product-recommendations--empty` si no hay
  ninguna, para no dejar hueco; al bajar de golpe en ordenador el CLS pasa de 0,236 a 0,003. (2) JSON-LD FAQPage en Book Fair Experience
  con las 9 preguntas desde las claves de idioma (EN/ES; `t` devuelve `&#39;`, por eso el `replace` antes de `json`). (3) Portadas del
  hero con srcset 240/420. Las descripciones de colecciones no se tocan sin OK de Pablo (dato de la tienda en vivo).
- **Correo de confirmación con diseño** (lo pidió Pablo el 9 dic 2026): `shopify/email/english-libros-emails.gs` (Google Apps Script):
  a quien rellena un formulario le llega un email con los colores y textos de la marca, con todas sus respuestas (feria / pedido /
  otra consulta, EN o ES); también guarda una fila en Google Sheets y, si `TEAM_EMAIL` tiene valor, manda una copia al equipo.
  Vistas previas: `node shopify/email/preview.js <carpeta>`. Se activa poniendo la URL del despliegue (web app, termina en /exec)
  en `MAIL_URL` de `build_theme.py` y volviendo a generar/subir `layout/el.liquid`. Falta que Pablo lo despliegue en la cuenta de Google
  que enviará los correos. Las fotos del correo no llevan caras de niños en primer plano.
  **Decidido por Pablo (10 dic 2026): se activa este correo** (no le gusta el correo de Shopify), así que la frase de Google Sheets
  de la política de privacidad ("Google (Google Sheets, to organise fair requests)") se queda tal cual.
- **Páginas legales** (10 dic 2026): Pablo creó en el admin "Legal notice" (`legal-notice`, `gid://shopify/Page/169332441389`) y
  "Privacy policy" (`privacy-policy`, `gid://shopify/Page/169332474157`); se les asignó por API `templateSuffix` `legal-notice` / `privacy-policy`
  (el selector del admin solo enseña las plantillas de Kalles; en Kalles esas plantillas no existen y usan la de página por defecto).
  Comprobado en la vista previa, EN y ES, ordenador y móvil: se ven, y los enlaces del pie y de la casilla de consentimiento del formulario de
  feria (contacto y Book Fair Experience) llevan a ellas. Texto subido por API (10 dic, OK de Pablo): EN como contenido de la página y ES
  registrado con `translationsRegister` (title + body_html; el handle no se traduce), ambos de `shopify/legal_pages.json`.
  NIE y domicilio reales de Conor ya puestos en la tienda (10 dic, los pasó Pablo), en EN y en la traducción ES de las dos páginas
  (en la política de privacidad también el domicilio). Solo en Shopify: en `shopify/legal_pages.json` y en el repo siguen los marcadores.
  Si se regenera el texto desde el repo, no volver a subirlo encima sin poner otra vez los datos en el admin.
- **Auditoría tema vs maqueta (11 dic 2026)**, en la vista previa, EN y ES, ordenador (1366) y móvil (390): textos, títulos,
  meta descripciones y alt iguales que la maqueta (salvo lo previsto: email hotmail, datos legales reales, sin aviso "Maqueta",
  libros reales en el buscador). Capturas de página entera del mismo alto que la maqueta. Todas las interacciones probadas igual que en la
  maqueta (menú móvil, vídeos, furgoneta, carrusel, buscador, calendario → formulario, galería, recorrido, mapa, corcho, pestañas de contacto,
  validación de formularios sin enviar). Scroll a 60 fps sin tareas largas. 155 enlaces internos sin rotos. Corregido ese día:
  pie "Todos los derechos reservados.", "Compra por edad", aria "Cesta, 0 productos", enlaces de libros en ES (`/es/es/` → `/es/`,
  `p.url` ya lleva el idioma), la galería amplía la foto original y meta descripción de reserva = descripción de la tienda (como Kalles).
  Lighthouse móvil: inicio 88 (ES 85), BFE 87, Partners 95, Testimonials 89, About 89, Contact 84, Shop 87, producto 90, colección 73
  (Kalles en vivo 62); ordenador: inicio 98, BFE 99; CLS 0 en todas. Los avisos de accesibilidad son la barra de vista previa, la animación
  de entrada de Dawn (falso contraste) y los fallos copiados de Kalles en la ficha.
- **Vista previa para Conor**: `https://englishlibros.com/?preview_theme_id=190080549165`. La primera visita con `?preview_theme_id` quita el `/es`
  y abre el inicio en inglés; después el español va bien (botón EN | ES de la cabecera o `/es`). Decírselo a Conor al mandar el enlace.
- **Guía en PDF de los correos de confirmación y Google Sheets** (11 dic 2026, para Pablo/Conor):
  `shopify/email/English-Libros-correos-y-Google-Sheets.pdf` (6 págs.: cómo funciona, los 3 correos en ES y EN, copia para el equipo,
  columnas de la hoja; el paso a paso se quitó el 12 dic: lo monta Pablo). Versión corta para Conor: `-Conor.pdf` (2 págs.). Se hizo con HTML + Playwright desde las vistas previas de `preview.js`.
- Envío real de formulario probado por Pablo (16 dic 2026): funciona y a Conor le llega toda la información. El español solo se ve cuando se publique el idioma ES (afecta también a la tienda en vivo: hacerlo al publicar).

- **PUBLICADA (13 dic 2026)**: Pablo publicó el tema Dawn "Nueva web EnglishLibros · Dawn · Pablo dic 2026" con el OK de Conor. Kalles
  ("Borrador Nueva Web 29/04/25") queda sin publicar como plan B. Revisión en vivo: 11 páginas EN en móvil y ordenador, todas 200, sin imágenes
  rotas ni `noindex`. El idioma ES seguía sin publicar en la tienda (`/es` daba 404 a los visitantes; el admin sí lo ve): publicarlo en
  Configuración → Idiomas (Pablo lo publicó el 13 dic: `/es` ya da 200 a todo el mundo). Envío de prueba del formulario hecho (16 dic 2026, OK).
- **Auditoría en vivo (13 dic 2026)**, ordenador 1366, iPhone 14 y Pixel 7 (emulados en Chromium: aquí no hay WebKit), EN y ES: textos iguales a la
  maqueta salvo lo previsto; capturas de página entera del mismo alto que la maqueta; todas las interacciones OK; formulario de feria validado
  y llega a enviar a `/contact` (bloqueado en la prueba, no se mandó nada); vídeos con `playsinline`/`muted` y rangos 206 para iPhone;
  151 enlaces internos sin rotos; sitemap con EN y ES; hreflang, canonical, og:image y JSON-LD (Organization, WebSite, FAQPage, Product) bien.
  Lighthouse móvil: inicio 91 (ES 89), BFE 92, Partners 92, Testimonials 81, About 91, Contact 90, Shop 73, producto 82, colección 83;
  ordenador: inicio 99, BFE 99, Contact 100. Accesibilidad y SEO 100 en las páginas de marca, CLS 0 en todas.
  Pendiente menor (datos de la tienda, con OK de Pablo): título/descripción SEO de `/pages/shop` en inglés también en `/es`, y esa página sin H1.
  En la emulación de iPhone, Shopify manda la 2.ª visita por `shop.app` (reconocimiento de Shop); el proxy de la sesión lo bloquea: usar un
  contexto nuevo por página. El tema en vivo no se puede editar por API (themeFilesUpsert bloqueado en MAIN): duplicarlo o usar el editor de código.

- **v2 del tema (13 dic 2026)**: como el tema publicado no se puede editar por API, se duplicó con `themeDuplicate` →
  "Web EnglishLibros · Dawn · v2 13 dic", `gid://shopify/OnlineStoreTheme/190151131437` (sin publicar), y se le subió el aviso
  "This book is in English" / "Este libro está en inglés" bajo el título de cada ficha (bloque `english` de `templates/product.json`,
  estilo `.elk-lang` en `el-kalles.css`). Las traducciones de las plantillas se copian solas al duplicar (comprobado con page.shop).
  Cuando Pablo publique la v2, **ese pasa a ser el tema de trabajo** (sustituir el id 190080549165 en los pasos de subida).
  Para cada cambio futuro con la web ya publicada: duplicar el tema en vivo, subir a la copia, revisar en vista previa y publicar con OK.
  SEO de `/pages/shop` en ES registrado (meta_title / meta_description de la página, `translationsRegister`).
  **14 dic 2026: Pablo borró la v2 a propósito: el aviso de libro en inglés no hace falta.** Se quitó también del repo (revert de
  `dbb05bf`), así que el tema generado vuelve a ser igual que el publicado (190080549165, que sigue siendo el tema de trabajo). Si algún día
  se quiere, el aviso está en `dbb05bf`.

- **Cobrado (14 dic 2026)**: Conor pagó toda la fase A y el dossier. Está "encantadísimo" y quiere seguir trabajando con Pablo
  (fase B, plan mensual u otros encargos: por concretar). El mes de ajustes incluido cuenta desde la publicación (13 dic 2026).
- **Fallo del formulario en vivo (14 dic 2026, lo vio Conor: "Sorry, something went wrong")**: en la tienda en vivo Shopify engancha un
  hCaptcha invisible a los formularios de contacto y, una vez enganchado, **envía el formulario con cualquier evento submit** (ignora
  `preventDefault`). El botón "Next step" del formulario de feria es de tipo submit, así que se enviaba en el paso 1 solo con colegio y ciudad
  y Shopify respondía con error. En la vista previa no pasaba porque allí no hay captcha. Arreglo (`HELPERS`/`PATCHES` de `build_theme.py`,
  commit a011526): nuestros `submit` van por `elOnSubmit` (escucha en captura que para el evento antes que Shopify) y el envío final llama a
  `form.submit()` (la función de Shopify: token del captcha y envío real); si el captcha no carga, se envía igual a los 8 s.
  Probado en la web en vivo con el código nuevo inyectado y en la copia (captcha simulado, envíos bloqueados): los 4 formularios
  (feria, rápido, pedido, otra consulta), EN y ES, ordenador y móvil: validación sin envíos, 1 solo envío con todos los campos y token,
  mensaje de gracias tras recargar. Tema copia con el arreglo: **"Web EnglishLibros · fix formulario 14 dic"**,
  `gid://shopify/OnlineStoreTheme/190173446445` (sin publicar; igual que el publicado en 22 páginas EN/ES salvo `el.js`/`el.es.js`).
  **Publicado por Pablo el 14 dic 2026** (lo renombró "NuevaWeb EnglishLibros · PABLO dic 2026"): **es el tema en vivo y el de trabajo**
  (190173446445; el 190080549165 queda sin publicar como copia de seguridad). Revisado en vivo tras publicar: los 4 formularios OK
  (EN/ES, ordenador y móvil, sin envíos reales), 48 cargas de página (12 páginas × EN/ES × ordenador/móvil) con 200, sin errores JS ni imágenes rotas.
  Pablo hizo un envío real ese día y llegó bien ("¡Gracias, PABLO!"), pero la página recargada se pintaba arriba y bajaba con scroll suave
  hasta el formulario. Arreglado (commit f872515): con `?contact_posted=true` la página queda oculta (clase `el-posted` puesta en el `<head>`
  de `layout/el.liquid`) hasta que salta al formulario con `behavior: 'instant'` (con `'auto'` manda el `scroll-behavior:smooth` de el.css).
  Copia con el arreglo: **"Web EnglishLibros · fix salto 14 dic"**, `gid://shopify/OnlineStoreTheme/190173806893` (sin publicar; probada:
  0 fotogramas de la parte de arriba, formularios OK, 22 páginas iguales a la web en vivo). **Publicada por Pablo el 14 dic 2026** (renombrada
  "NUEVA Web EnglishLibros · PABLO 14/12/2026"): **190173806893 es el tema en vivo y el de trabajo**; 190173446445 y 190080549165 quedan como copias.
  Revisado en vivo: sin salto, mensaje con nombre y colegio. Si se recarga la página de gracias sale el texto genérico ("¡Gracias, profe!" /
  "tu colegio"), porque los datos de `sessionStorage` se borran tras mostrarse: es lo previsto.
  Al duplicar, esperar a `processing: false` antes de subir archivos (si no, la copia los pisa). Probar los formularios siempre con el captcha
  simulado (`js.hcaptcha.com/1/api.js` respondido con un `window.hcaptcha` falso) y los POST a `/contact` bloqueados.

## Pendiente
1. **Dominio y correo**: **el dominio `englishlibros.com` está registrado en Shopify, en la tienda de Conor** ("Managed by Shopify", se
   renueva solo, próxima renovación 4 sep 2028; comprobado por Pablo en Configuración → Dominios el 18 dic 2026). No está en OVH (dato viejo)
   ni hay que transferirlo. El DNS se edita en Shopify: Dominios → englishlibros.com → DNS settings → Manage. El 14 dic la agencia Savour (savour.es),
   con la que trabajó Conor, le mandó una guía para Google Workspace (`bookfairs@englishlibros.com`, Business Starter) y se ofreció a poner el DNS
   y a transferir el dominio; como el dominio está en Shopify, no hace falta Savour: el correo se conecta desde la misma página del dominio
   ("Third-party email hosting" → Google Workspace) o, gratis y solo para recibir, con "Email forwarding" a `englishlibros@hotmail.com`
   (son excluyentes: los dos usan los MX). Conor crea la cuenta de Google (su tarjeta y su contraseña); Pablo le ayuda con lo del dominio
   (regalo de la fase A). DNS el 18 dic 2026 (captura de Pablo), nameservers de Shopify: A `@` y AAAA `@` (IP de Shopify), CNAME `www` y `account`
   → `shops.myshopify.com`, TXT `_provider` = `shopify` y TXT `_dmarc` = `v=DMARC1; p=none`. **No hay MX** (hoy ningún correo @englishlibros.com
   recibe nada) **ni SPF ni DKIM**, ni registros de Savour. Esos 6 no se tocan. Para Workspace se añaden: TXT `@` google-site-verification,
   MX `@` `smtp.google.com` prioridad 1, TXT `@` `v=spf1 include:_spf.google.com ~all` y, a las 24–72 h, TXT `google._domainkey` (DKIM);
   el `_dmarc` ya existe, no duplicarlo.
   Revisar si Savour tiene cuenta de colaborador o de personal en la tienda (Configuración → Usuarios) y decidir con Conor si la mantiene.
   Cuando bookfairs@ funcione: cambiar `EMAIL` del generador (y del dossier) y, si Conor quiere, el email de la tienda (los formularios llegan ahí).
2. **Pasar la maqueta al tema de Shopify de Conor** (regla 3). **Fecha prometida a Conor (9 dic 2026): vista previa entre el sábado 12 y el
   lunes 14 de diciembre, como muy tarde el jueves 17**; quiere mandar la web a Óscar (director de un colegio) en cuanto esté publicada.
   Formularios con el formulario nativo de Shopify (sin apps) y `englishlibros@hotmail.com` en la web hasta que funcione bookfairs@: añadir Dawn sin publicar (Kalles sigue publicado) →
   secciones/plantillas a partir de esta maqueta (páginas de feria, partners, testimonios, about, contacto;
   la tienda se queda como está con el header/footer nuevos y el selector EN|ES) → vista previa a Conor → publicar
   solo con su OK. Quitar el `noindex` y el aviso "Maqueta" en la versión final.
3. Logo: hay una versión vectorizada en `assets/brand/` (SVG, PDF, EPS, PNG) hecha a partir del PNG de 403 px; el texto
   está redibujado limpio y la ilustración se amplió con IA (Real-ESRGAN anime) antes de vectorizarla. Si Conor encuentra el original del diseñador, mejor ese.
   `assets/img/logo-v3.webp` (640 px) sale de esta versión.
