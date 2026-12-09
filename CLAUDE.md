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
3. **Nunca publiques un tema** en la tienda de Conor sin su aprobación: duplica el tema activo, trabaja en una
   **copia sin publicar**, manda el enlace de vista previa y publica solo cuando Conor diga que sí.
4. No pidas contraseñas por chat. Acceso a Shopify por **staff/colaborador** con el email de Pablo; si hace falta una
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
  About Us es ahora "At the fair · Moments from our fairs." con fotos de ferias con niños y esas fotos se han borrado del repo. Se mantienen arriba de About Us
  los retratos de John y Conor con camiseta blanca (`john.webp`, `conor.webp`), como en su web actual.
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

## Pendiente
1. **Dominio y correo**: ver en el Shopify de Conor si `englishlibros.com` está gestionado por Shopify o por otro
   proveedor (DNS/registrador), para montar el correo profesional `bookfairs@englishlibros.com`.
2. **Pasar la maqueta al tema de Shopify de Conor** (regla 3): duplicar tema activo → copia sin publicar →
   secciones/plantillas a partir de esta maqueta (páginas de feria, partners, testimonios, about, contacto;
   la tienda se queda como está con el header/footer nuevos y el selector EN|ES) → vista previa a Conor → publicar
   solo con su OK. Quitar el `noindex` y el aviso "Maqueta" en la versión final.
3. Logo: hay una versión vectorizada en `assets/brand/` (SVG, PDF, EPS, PNG) hecha a partir del PNG de 403 px; el texto
   está redibujado limpio y la ilustración se amplió con IA (Real-ESRGAN anime) antes de vectorizarla. Si Conor encuentra el original del diseñador, mejor ese.
   `assets/img/logo-v3.webp` (640 px) sale de esta versión.
