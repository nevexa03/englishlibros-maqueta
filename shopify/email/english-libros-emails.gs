/**
 * English Libros · confirmation emails for the website forms (Google Apps Script).
 *
 * What it does: when someone sends a form on englishlibros.com (book a fair, a question about an online
 * order, or any other question), the site sends a copy of the answers here. This script:
 *   1. emails that person a confirmation in the brand design, with everything they filled in
 *      (in English or Spanish, the language of the page they used);
 *   2. adds a row to the "Requests" sheet of the Google Sheet it is attached to (optional);
 *   3. optionally emails the team the same summary (TEAM_EMAIL), with "reply" going to the person.
 * Shopify's own contact form email to the shop keeps working as before: this is extra.
 *
 * Set-up (about 5 minutes, in the Google account that will send the emails):
 *   1. sheets.google.com > new sheet "English Libros · Website requests" > Extensions > Apps Script.
 *   2. Paste this whole file into Code.gs and save.
 *   3. Deploy > New deployment > type "Web app" > Execute as: Me · Who has access: Anyone > Deploy,
 *      allow the permissions, and copy the web app URL (it ends in /exec).
 *   4. That URL goes into MAIL_URL in shopify/build_theme.py (it is not a password, but don't post it around).
 *
 * The same file runs in Node to make the previews (shopify/email/preview.js): only the functions at the
 * bottom (doPost, logRow) use Google services.
 */

/* ------------------------------------------------------------------ settings */
var CONFIG = {
  FROM_NAME: 'English Libros',
  REPLY_TO: 'englishlibros@hotmail.com',     // where the person's reply goes (bookfairs@englishlibros.com when it works)
  SHOW_EMAIL: 'englishlibros@hotmail.com',   // email shown in the footer
  PHONE: '+34 663 069 998',
  WHATSAPP: '34663069998',
  SITE: 'https://englishlibros.com',
  FILES: 'https://englishlibros.com/cdn/shop/files/',  // photos and logo, from Shopify > Content > Files
  TEAM_EMAIL: '',          // e.g. 'englishlibros@hotmail.com' to also get a designed copy; empty = off
  SHEET_NAME: 'Requests',  // tab of the attached Google Sheet; empty = no sheet
  DAILY_LIMIT: 80          // safety cap: confirmation emails per day
};

var C = { ink: '#1B2550', ink2: '#4B5378', mist: '#F3F8FB', line: '#E3E8F0', teal: '#19B5BF', tealSoft: '#DDF5F6', tealInk: '#0A757D',
          sun: '#FFC21A', sunSoft: '#FFF3CC', pink: '#FF5C8D', pinkSoft: '#FFE3EC', pinkInk: '#C2185B', green: '#5DBB46', orange: '#FF8A2B',
          violet: '#7B5BD6', wa: '#25D366' };
var FONT_D = "'Fredoka','Baloo 2','Trebuchet MS',Arial,sans-serif";
var FONT_B = "'Nunito','Segoe UI',Helvetica,Arial,sans-serif";

/* ------------------------------------------------------------------ texts */
var T = {
  en: {
    fair: {
      subject: function (d) { return 'We’ve received your book fair request' + (d.school ? ' for ' + d.school : '') + ' 📚'; },
      pre: 'Thank you! Conor will be in touch within 24–48 hours to talk about dates.',
      badge: 'Book fair request', photo: 'fair-tour-v2.webp', photoAlt: 'A school hall set up for an English Libros book fair',
      title: function (d) { return 'Thank you, ' + first(d.name) + '!'; },
      lead: function (d) { return 'We’ve received your request for <b>' + (d.school || 'your school') + '</b>. Conor will be in touch within <b>24–48 hours</b> to talk about available dates and your school’s needs.'; },
      summary: 'Your request',
      cta: 'See the book fair experience', ctaUrl: '/pages/book-fair-experience'
    },
    order: {
      subject: function () { return 'We’ve got your message about your order 📦'; },
      pre: 'Thanks for writing to us. We’ll reply by email very soon.',
      badge: 'Question about an order', photo: 'books-picture-table.webp', photoAlt: 'A table of English picture books',
      title: function (d) { return 'Thanks, ' + first(d.name) + '!'; },
      lead: function (d) { return 'We’ve got your message' + (d.order ? ' about order <b>' + d.order + '</b>' : ' about your online order') + '. We’ll look into it and reply by email <b>within 24–48 hours</b> (working days).'; },
      summary: 'Your message',
      cta: 'Browse English books', ctaUrl: '/pages/shop'
    },
    other: {
      subject: function () { return 'Thanks for your message 💬'; },
      pre: 'We’ve received your message and we’ll get back to you very soon.',
      badge: 'Your message', photo: 'fair-picture-book-display.webp', photoAlt: 'A colourful display of English picture books',
      title: function (d) { return 'Thanks, ' + first(d.name) + '!'; },
      lead: function () { return 'We’ve received your message and we’ll get back to you by email <b>within 24–48 hours</b> (working days).'; },
      summary: 'Your message',
      cta: 'Discover our book fairs', ctaUrl: '/pages/book-fair-experience'
    },
    labels: { school: 'School', city: 'Town or city', students: 'Number of students', stages: 'Stages', name: 'Name', role: 'Role',
              email: 'Email', phone: 'Phone', month: 'Preferred month', term: 'Best time of year', order: 'Order number', message: 'Message' },
    nextTitle: 'What happens next',
    next: [
      ['A response within 24–48 hours', 'Our team will be in touch to talk about available dates and your school’s needs.'],
      ['Let’s build the excitement', 'We send promotional posters and information for families, so your school community is ready for the big day.'],
      ['Let the adventure begin', 'We bring the books, set up, run the fair and pack everything away. Your students enjoy the experience, and we take care of the rest.']
    ],
    help: 'Anything to add? Just reply to this email or message us on WhatsApp.',
    wa: 'WhatsApp us', waText: 'Hi Conor, I’ve just sent a request on your website.',
    sign: 'See you soon,', team: 'Conor and the English Libros team',
    tagline: 'Inspiring young readers, one book at a time.',
    footer: 'English book fairs for international and bilingual schools in Spain and Portugal.',
    why: 'You’re receiving this email because you filled in a form on englishlibros.com. If it wasn’t you, you can ignore it.',
    teamSubject: function (type, d) { return { fair: 'New book fair request', order: 'New question about an order', other: 'New message' }[type] + ' · ' + (d.school || d.name || d.email); },
    teamLead: 'New from the website. Reply to this email to answer them directly.',
    empty: 'Not given'
  },
  es: {
    fair: {
      subject: function (d) { return 'Hemos recibido tu solicitud de feria del libro' + (d.school ? ' para ' + d.school : '') + ' 📚'; },
      pre: '¡Gracias! Conor se pondrá en contacto contigo en 24–48 horas para hablar de fechas.',
      badge: 'Solicitud de feria', photo: 'fair-tour-v2.webp', photoAlt: 'Un salón de colegio preparado para una feria de English Libros',
      title: function (d) { return '¡Gracias, ' + first(d.name) + '!'; },
      lead: function (d) { return 'Hemos recibido tu solicitud para <b>' + (d.school || 'tu colegio') + '</b>. Conor se pondrá en contacto contigo en <b>24–48 horas</b> para hablar de las fechas disponibles y de lo que necesita tu colegio.'; },
      summary: 'Tu solicitud',
      cta: 'Descubre cómo es la feria', ctaUrl: '/es/pages/book-fair-experience'
    },
    order: {
      subject: function () { return 'Hemos recibido tu mensaje sobre tu pedido 📦'; },
      pre: 'Gracias por escribirnos. Te responderemos por email muy pronto.',
      badge: 'Consulta sobre un pedido', photo: 'books-picture-table.webp', photoAlt: 'Una mesa de álbumes ilustrados en inglés',
      title: function (d) { return '¡Gracias, ' + first(d.name) + '!'; },
      lead: function (d) { return 'Hemos recibido tu mensaje' + (d.order ? ' sobre el pedido <b>' + d.order + '</b>' : ' sobre tu pedido online') + '. Lo revisamos y te respondemos por email <b>en 24–48 horas</b> (días laborables).'; },
      summary: 'Tu mensaje',
      cta: 'Ver libros en inglés', ctaUrl: '/es/pages/shop'
    },
    other: {
      subject: function () { return 'Gracias por tu mensaje 💬'; },
      pre: 'Hemos recibido tu mensaje y te responderemos muy pronto.',
      badge: 'Tu mensaje', photo: 'fair-picture-book-display.webp', photoAlt: 'Una exposición colorida de álbumes ilustrados en inglés',
      title: function (d) { return '¡Gracias, ' + first(d.name) + '!'; },
      lead: function () { return 'Hemos recibido tu mensaje y te responderemos por email <b>en 24–48 horas</b> (días laborables).'; },
      summary: 'Tu mensaje',
      cta: 'Descubre nuestras ferias', ctaUrl: '/es/pages/book-fair-experience'
    },
    labels: { school: 'Colegio', city: 'Ciudad o localidad', students: 'Número de alumnos', stages: 'Etapas', name: 'Nombre', role: 'Cargo',
              email: 'Email', phone: 'Teléfono', month: 'Mes preferido', term: 'Mejor época del año', order: 'Número de pedido', message: 'Mensaje' },
    nextTitle: 'Próximos pasos',
    next: [
      ['Respuesta en 24–48 horas', 'Nuestro equipo se pondrá en contacto contigo para hablar de fechas y de lo que necesita tu colegio.'],
      ['Creamos ilusión', 'Te enviamos carteles e información para las familias, para que todo el colegio esté listo para el gran día.'],
      ['¡Que empiece la aventura!', 'Llevamos los libros, montamos, atendemos la feria y lo recogemos todo. Tus alumnos disfrutan de la experiencia y nosotros nos encargamos del resto.']
    ],
    help: '¿Quieres añadir algo? Responde a este email o escríbenos por WhatsApp.',
    wa: 'Escríbenos por WhatsApp', waText: 'Hola Conor, acabo de enviar una solicitud en vuestra web.',
    sign: '¡Hasta pronto!', team: 'Conor y el equipo de English Libros',
    tagline: 'Inspirando a jóvenes lectores, libro a libro.',
    footer: 'Ferias del libro en inglés para colegios internacionales y bilingües de España y Portugal.',
    why: 'Recibes este email porque has rellenado un formulario en englishlibros.com. Si no has sido tú, puedes ignorarlo.',
    teamSubject: function (type, d) { return { fair: 'Nueva solicitud de feria', order: 'Nueva consulta sobre un pedido', other: 'Nuevo mensaje' }[type] + ' · ' + (d.school || d.name || d.email); },
    teamLead: 'Nuevo desde la web. Responde a este email para contestarle directamente.',
    empty: 'Sin indicar'
  }
};

// answers that come from the form in English (option values) and read better in Spanish
var VALUES_ES = {
  'Under 200': 'Menos de 200', 'Over 1,000': 'Más de 1.000', '500–1,000': '500–1.000',
  'Infant': 'Infantil', 'Primary': 'Primaria', 'Secondary': 'Secundaria', 'Sixth form': 'Bachillerato',
  'Autumn': 'Primer trimestre', 'Before Christmas': 'Antes de Navidad', 'Spring': 'Segundo trimestre', 'Summer': 'Tercer trimestre',
  'World Book Day': 'Día Mundial del Libro',
  'September': 'Septiembre', 'October': 'Octubre', 'November': 'Noviembre', 'December': 'Diciembre', 'January': 'Enero',
  'February': 'Febrero', 'March': 'Marzo', 'April': 'Abril', 'May': 'Mayo', 'June': 'Junio'
};

// which answers each email lists, in this order
var FIELDS = {
  fair: ['school', 'city', 'students', 'stages', 'month', 'term', 'name', 'role', 'email', 'phone', 'message'],
  order: ['name', 'email', 'order', 'message'],
  other: ['name', 'email', 'message']
};

/* ------------------------------------------------------------------ helpers */
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function first(name) { return esc(String(name || '').trim().split(/\s+/)[0] || ''); }
function clean(data) {
  var out = {};
  ['school', 'city', 'students', 'stages', 'name', 'role', 'email', 'phone', 'month', 'term', 'order', 'message'].forEach(function (k) {
    var v = data[k] == null ? '' : String(data[k]).trim();
    out[k] = v.slice(0, k === 'message' ? 3000 : 200);
  });
  return out;
}
function value(lang, k, v) {
  if (!v) return '';
  if (lang === 'es') v = v.split(/,\s*/).map(function (x) { return VALUES_ES[x] || x; }).join(', ');
  if (k === 'email') return '<a href="mailto:' + esc(v) + '" style="color:' + C.tealInk + ';text-decoration:none">' + esc(v) + '</a>';
  return esc(v).replace(/\r?\n/g, '<br>');
}
function img(name, w, h) {
  return CONFIG.FILES + name + '?width=' + w + (h ? '&height=' + h + '&crop=center' : '') + '&format=jpg';
}

/* ------------------------------------------------------------------ the email */
function buildEmail(type, lang, raw, forTeam) {
  lang = lang === 'es' ? 'es' : 'en';
  type = FIELDS[type] ? type : 'other';
  var L = T[lang], K = L[type], d = clean(raw);
  var accent = { fair: C.sun, order: C.teal, other: C.pink }[type];
  var accentSoft = { fair: C.sunSoft, order: C.tealSoft, other: C.pinkSoft }[type];
  var accentInk = { fair: C.ink, order: C.tealInk, other: C.pinkInk }[type];
  var site = CONFIG.SITE + (lang === 'es' ? '/es' : '');
  var wa = 'https://wa.me/' + CONFIG.WHATSAPP + '?text=' + encodeURIComponent(L.waText);

  // escaped values for the lead texts
  var dv = {}; Object.keys(d).forEach(function (k) { dv[k] = esc(d[k]); }); dv.name = d.name;

  // short answers in two columns (stacked on phones), the message full width
  var cell = function (k, w) {
    return '<td class="col" width="' + w + '" valign="top" style="padding:12px 12px 12px 0;font-family:' + FONT_B + ';">' +
      '<div style="font-size:12px;line-height:16px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:' + C.ink2 + ';">' + L.labels[k] + '</div>' +
      '<div style="font-size:16px;line-height:24px;font-weight:700;color:' + C.ink + ';padding-top:2px;word-break:break-word;">' + (value(lang, k, d[k]) || '<span style="color:' + C.ink2 + ';font-weight:400">' + L.empty + '</span>') + '</div></td>';
  };
  var shown = FIELDS[type].filter(function (k) { return d[k] || k === 'email' || k === 'name'; });
  var short = shown.filter(function (k) { return k !== 'message'; }), rows = '';
  for (var i = 0; i < short.length; i += 2) {
    rows += '<tr><td style="border-top:' + (i ? '1px solid ' + C.line : '0') + ';"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
      cell(short[i], '50%') + (short[i + 1] ? cell(short[i + 1], '50%') : '<td class="col" width="50%"></td>') + '</tr></table></td></tr>';
  }
  if (d.message) rows += '<tr><td style="border-top:1px solid ' + C.line + ';"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' + cell('message', '100%') + '</tr></table></td></tr>';

  var stepColours = [C.teal, C.sun, C.pink];
  var next = type !== 'fair' || forTeam ? '' :
    '<tr><td style="padding:8px 32px 8px;" class="px">' +
      '<h2 style="margin:0 0 14px;font-family:' + FONT_D + ';font-size:24px;line-height:30px;font-weight:600;color:' + C.ink + ';">' + L.nextTitle + '</h2>' +
      L.next.map(function (s, i) {
        return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 12px;"><tr>' +
          '<td width="44" valign="top" style="padding-top:2px;"><div style="width:36px;height:36px;line-height:36px;border-radius:18px;background:' + stepColours[i] + ';color:' + (i === 1 ? C.ink : '#FFFFFF') + ';text-align:center;font-family:' + FONT_D + ';font-size:18px;font-weight:600;">' + (i + 1) + '</div></td>' +
          '<td valign="top" style="font-family:' + FONT_B + ';font-size:15px;line-height:22px;color:' + C.ink2 + ';"><b style="display:block;font-size:16px;color:' + C.ink + ';">' + s[0] + '</b>' + s[1] + '</td>' +
          '</tr></table>';
      }).join('') +
    '</td></tr>';

  var title = forTeam ? (L.teamSubject(type, d).split(' · ')[0]) : K.title(dv);
  var lead = forTeam ? L.teamLead : K.lead(dv);
  var pre = forTeam ? L.teamLead : K.pre;
  var subject = forTeam ? L.teamSubject(type, d) : K.subject(d);

  var html = '<!DOCTYPE html><html lang="' + lang + '" xmlns="http://www.w3.org/1999/xhtml"><head>' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">' +
    '<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only">' +
    '<title>' + esc(subject) + '</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">' +
    '<style>body{margin:0;padding:0;background:' + C.mist + ';}a{color:' + C.tealInk + ';}' +
    '@media (max-width:620px){.card{border-radius:0 !important}.px{padding-left:22px !important;padding-right:22px !important}.h1{font-size:30px !important;line-height:36px !important}.photo{border-radius:14px !important}.btn a{display:block !important}.col{display:block !important;width:100% !important}}</style>' +
    '</head><body style="margin:0;padding:0;background:' + C.mist + ';">' +
    '<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:' + C.mist + ';">' + esc(pre) + '&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + C.mist + ';"><tr><td align="center" style="padding:24px 0;">' +
    '<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#FFFFFF;border-radius:24px;overflow:hidden;border:1px solid ' + C.line + ';">' +

    // colour stripe, like the books on the fair tables
    '<tr><td style="font-size:0;line-height:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>' +
      [C.teal, C.sun, C.pink, C.green, C.orange, C.violet].map(function (c) { return '<td height="8" style="background:' + c + ';font-size:0;line-height:0;">&nbsp;</td>'; }).join('') +
    '</tr></table></td></tr>' +

    // logo
    '<tr><td align="center" style="padding:26px 32px 18px;"><a href="' + site + '" style="text-decoration:none;"><img src="' + CONFIG.FILES + 'logo-v3.webp?width=400&format=png" width="190" height="75" alt="English Libros" style="display:block;width:190px;height:auto;border:0;"></a></td></tr>' +

    // photo
    (forTeam ? '' : '<tr><td style="padding:0 32px;" class="px"><img class="photo" src="' + img(K.photo, 1072, 560) + '" width="536" alt="' + esc(K.photoAlt) + '" style="display:block;width:100%;max-width:536px;height:auto;border:0;border-radius:18px;"></td></tr>') +

    // badge, title, lead
    '<tr><td style="padding:26px 32px 6px;" class="px">' +
      '<span style="display:inline-block;background:' + accentSoft + ';color:' + accentInk + ';font-family:' + FONT_B + ';font-size:13px;line-height:18px;font-weight:800;padding:6px 14px;border-radius:40px;">' + K.badge + '</span>' +
      '<h1 class="h1" style="margin:14px 0 10px;font-family:' + FONT_D + ';font-size:36px;line-height:42px;font-weight:600;color:' + C.ink + ';">' + title + '</h1>' +
      '<p style="margin:0;font-family:' + FONT_B + ';font-size:17px;line-height:26px;color:' + C.ink2 + ';">' + lead + '</p>' +
    '</td></tr>' +

    // summary of the answers
    '<tr><td style="padding:22px 32px 18px;" class="px">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:' + C.mist + ';border-radius:18px;border-left:6px solid ' + accent + ';"><tr><td style="padding:16px 22px 8px;">' +
        '<div style="font-family:' + FONT_D + ';font-size:20px;line-height:26px;font-weight:600;color:' + C.ink + ';padding-bottom:4px;">' + K.summary + '</div>' +
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">' + rows + '</table>' +
      '</td></tr></table>' +
    '</td></tr>' +

    next +

    // buttons
    (forTeam ?
      '<tr><td style="padding:6px 32px 30px;" class="px"><table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn"><tr><td style="border-radius:40px;background:' + C.sun + ';">' +
        '<a href="mailto:' + esc(d.email) + '" style="display:inline-block;padding:14px 28px;font-family:' + FONT_B + ';font-size:16px;font-weight:800;color:' + C.ink + ';text-decoration:none;border-radius:40px;">' + (lang === 'es' ? 'Responder a ' : 'Reply to ') + first(d.name) + ' →</a>' +
      '</td></tr></table></td></tr>'
    :
      '<tr><td style="padding:10px 32px 8px;" class="px">' +
        '<table role="presentation" cellpadding="0" cellspacing="0" border="0" class="btn" style="margin:0 0 12px;"><tr><td style="border-radius:40px;background:' + C.sun + ';">' +
          '<a href="' + CONFIG.SITE + K.ctaUrl + '" style="display:inline-block;padding:14px 28px;font-family:' + FONT_B + ';font-size:16px;line-height:20px;font-weight:800;color:' + C.ink + ';text-decoration:none;border-radius:40px;">' + K.cta + ' →</a>' +
        '</td></tr></table>' +
        '<p style="margin:6px 0 0;font-family:' + FONT_B + ';font-size:15px;line-height:22px;color:' + C.ink2 + ';">' + L.help + '</p>' +
        '<p style="margin:10px 0 0;font-family:' + FONT_B + ';font-size:15px;line-height:22px;"><a href="' + wa + '" style="color:#128C4A;font-weight:800;text-decoration:none;">💬 ' + L.wa + '</a>' +
        ' &nbsp;·&nbsp; <a href="tel:' + CONFIG.PHONE.replace(/\s/g, '') + '" style="color:' + C.ink + ';font-weight:800;text-decoration:none;white-space:nowrap;">' + CONFIG.PHONE + '</a></p>' +
      '</td></tr>' +
      '<tr><td style="padding:22px 32px 30px;" class="px">' +
        '<p style="margin:0;font-family:' + FONT_B + ';font-size:16px;line-height:24px;color:' + C.ink2 + ';">' + L.sign + '<br><b style="font-family:' + FONT_D + ';font-size:19px;font-weight:600;color:' + C.ink + ';">' + L.team + '</b></p>' +
      '</td></tr>') +

    // navy footer
    '<tr><td style="background:' + C.ink + ';padding:26px 32px 28px;" class="px">' +
      '<p style="margin:0 0 6px;font-family:' + FONT_D + ';font-size:19px;line-height:26px;font-weight:600;color:' + C.sun + ';">' + L.tagline + '</p>' +
      '<p style="margin:0 0 14px;font-family:' + FONT_B + ';font-size:14px;line-height:21px;color:#D5DAEA;">' + L.footer + '</p>' +
      '<p style="margin:0 0 14px;font-family:' + FONT_B + ';font-size:14px;line-height:22px;color:#FFFFFF;">' +
        '<a href="mailto:' + CONFIG.SHOW_EMAIL + '" style="color:#FFFFFF;text-decoration:none;font-weight:700;">' + CONFIG.SHOW_EMAIL + '</a><br>' +
        '<a href="' + wa + '" style="color:#FFFFFF;text-decoration:none;font-weight:700;">WhatsApp ' + CONFIG.PHONE + '</a><br>' +
        '<a href="' + site + '" style="color:' + C.sun + ';text-decoration:none;font-weight:800;">englishlibros.com</a></p>' +
      '<p style="margin:0 0 16px;font-family:' + FONT_B + ';font-size:14px;line-height:20px;">' +
        '<a href="https://www.instagram.com/english_libros/" style="color:#FFFFFF;font-weight:700;text-decoration:none;">Instagram</a> <span style="color:#7F88AD;">&nbsp;·&nbsp;</span> ' +
        '<a href="https://www.facebook.com/englishlibros/" style="color:#FFFFFF;font-weight:700;text-decoration:none;">Facebook</a> <span style="color:#7F88AD;">&nbsp;·&nbsp;</span> ' +
        '<a href="https://www.linkedin.com/company/english-libros/" style="color:#FFFFFF;font-weight:700;text-decoration:none;">LinkedIn</a></p>' +
      '<p style="margin:0;font-family:' + FONT_B + ';font-size:12px;line-height:18px;color:#A9B0CC;">' + L.why + '</p>' +
    '</td></tr>' +
    '</table></td></tr></table></body></html>';

  // plain-text version (some email apps only show this)
  var text = (forTeam ? title : K.title(d).replace(/<[^>]+>/g, '')) + '\n\n' + lead.replace(/<[^>]+>/g, '') + '\n\n' + K.summary + ':\n' +
    FIELDS[type].filter(function (k) { return d[k]; }).map(function (k) { return '- ' + L.labels[k] + ': ' + (lang === 'es' ? d[k].split(/,\s*/).map(function (x) { return VALUES_ES[x] || x; }).join(', ') : d[k]); }).join('\n') +
    '\n\n' + (forTeam ? '' : L.help + '\nWhatsApp ' + CONFIG.PHONE + ' · ' + CONFIG.SHOW_EMAIL + '\n\n' + L.sign + '\n' + L.team + '\n' + site);

  return { subject: subject, html: html, text: text };
}

/* ------------------------------------------------------------------ web app (Google only) */
function doPost(e) {
  try {
    var p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var type = FIELDS[p.type] ? p.type : 'other';
    var lang = p.lang === 'es' ? 'es' : 'en';
    var d = clean(p.data || {});
    if (!/^[^\s@<>]+@[^\s@<>]+\.[a-z]{2,}$/i.test(d.email) || !d.name) return out('invalid');

    // safety: one confirmation per address every 10 minutes, and a daily cap
    var cache = CacheService.getScriptCache();
    var key = 'to:' + d.email.toLowerCase();
    if (cache.get(key)) return out('throttled');
    var props = PropertiesService.getScriptProperties();
    var day = Utilities.formatDate(new Date(), 'Europe/Madrid', 'yyyy-MM-dd');
    var sent = props.getProperty('day') === day ? Number(props.getProperty('sent') || 0) : 0;
    if (sent >= CONFIG.DAILY_LIMIT) return out('limit');

    var m = buildEmail(type, lang, d, false);
    MailApp.sendEmail({ to: d.email, subject: m.subject, htmlBody: m.html, body: m.text, name: CONFIG.FROM_NAME, replyTo: CONFIG.REPLY_TO });
    cache.put(key, '1', 600);
    props.setProperties({ day: day, sent: String(sent + 1) });

    if (CONFIG.TEAM_EMAIL) {
      var t = buildEmail(type, lang, d, true);
      MailApp.sendEmail({ to: CONFIG.TEAM_EMAIL, subject: t.subject, htmlBody: t.html, body: t.text, name: 'English Libros web', replyTo: d.email });
    }
    logRow(type, lang, d, p.page);
    return out('ok');
  } catch (err) {
    console.error(err);
    return out('error');
  }
}
function logRow(type, lang, d, page) {
  if (!CONFIG.SHEET_NAME) return;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME) || ss.insertSheet(CONFIG.SHEET_NAME);
  var cols = ['Date', 'Type', 'Language', 'School', 'Town or city', 'Students', 'Stages', 'Name', 'Role', 'Email', 'Phone', 'Preferred month', 'Term', 'Order number', 'Message', 'Page'];
  if (sh.getLastRow() === 0) { sh.appendRow(cols); sh.setFrozenRows(1); sh.getRange(1, 1, 1, cols.length).setFontWeight('bold').setBackground(C.sun); }
  sh.appendRow([new Date(), { fair: 'Book a fair', order: 'Online order', other: 'Other' }[type], lang.toUpperCase(),
    d.school, d.city, d.students, d.stages, d.name, d.role, d.email, d.phone, d.month, d.term, d.order, d.message, String(page || '').slice(0, 200)]);
}
function out(s) { return ContentService.createTextOutput(s); }

// Run this once from the editor (select "testEmail" > Run) to receive the three designs in your own inbox.
function testEmail() {
  var me = Session.getActiveUser().getEmail();
  var demo = { school: 'Colegio Demo', city: 'Valencia', students: '200–500', stages: 'Infant, Primary', name: 'Ana García', role: 'Librarian',
               email: me, phone: '600 000 000', month: 'March', term: 'Spring, World Book Day', order: '#1024', message: 'Test message.' };
  ['fair', 'order', 'other'].forEach(function (type) {
    var m = buildEmail(type, 'es', demo, false);
    MailApp.sendEmail({ to: me, subject: '[TEST] ' + m.subject, htmlBody: m.html, body: m.text, name: CONFIG.FROM_NAME, replyTo: CONFIG.REPLY_TO });
  });
}

if (typeof module !== 'undefined') module.exports = { buildEmail: buildEmail, CONFIG: CONFIG };
