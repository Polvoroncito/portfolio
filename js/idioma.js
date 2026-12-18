/* Idioma: español (original) / inglés.
   El texto de la libreta se escribe en español (también desde el editor). Aquí
   vive la traducción al inglés, indexada por el texto en español: si un texto
   se cambia en el editor y ya no coincide, se queda en español hasta que se
   agregue su traducción. El editor siempre trabaja en español. */
(() => {
  const KEY = 'libreta-idioma';
  const SEL = [
    '.page__head span', '.page__body h2', '.page__body h3', '.page__body p',
    '.page__body li', '.page__body dt', '.page__body dd',
    '.toc span', '.cats span', '.page__body .btn', '.contact__list li > *',
    '.piece figcaption', '.jn', '.jlabel', '.channels span', '.stats b', '.stats span',
    '.chips span', '.cover__label strong', '.cover__label span', '.cover--back p',
  ].map((s) => `#book ${s}`).join(',');

  const EN = {
    'portafolio mkt': 'marketing portfolio',
    'toca para abrir ↗': 'tap to open ↗',
    'INICIO': 'HOME',
    'PORTAFOLIO': 'PORTFOLIO',
    'Hola!!! Me presento:': 'Hi!!! Let me introduce myself:',
    'Mercadólogo con casi 8 años entre contenido, campañas pagadas y <em>marketing automation</em> en Salesforce Marketing Cloud.':
      'Marketer with almost 8 years across content, paid campaigns and <em>marketing automation</em> in Salesforce Marketing Cloud.',
    'He hecho más de 50 customer journeys para + de 10 clientes y campañas de hasta 1M de contactos.':
      'I’ve built 50+ customer journeys for 10+ clients and campaigns of up to 1M contacts.',
    'Ver proyectos': 'See projects',
    'Contáctame': 'Contact me',
    'ÍNDICE': 'CONTENTS',
    '¿Qué hay en este portafolio?': 'What’s in this portfolio?',
    'Sobre mí': 'About me',
    'Habilidades y herramientas': 'Skills and tools',
    'Proyectos': 'Projects',
    'Experiencia': 'Experience',
    'Certificaciones': 'Certifications',
    'Contacto': 'Contact',
    'pasa la página →': 'turn the page →',
    'SOBRE MÍ': 'ABOUT ME',
    'Conóceme:': 'Get to know me:',
    'Nombre': 'Name',
    'Rol': 'Role',
    'Base': 'Based in',
    'Veracruz, MX': 'Veracruz, MX',
    'diseño + contenido': 'design + content',
    'Estudié': 'I studied',
    'Lic. Mercadotecnia y Neg. Internacionales · UADY': 'B.A. Marketing and International Business · UADY',
    'Idiomas': 'Languages',
    'Español nativo · Inglés avanzado': 'Native Spanish · Advanced English',
    'En mi tiempo libre': 'In my free time',
    'Ilustración digital y diseño': 'Digital illustration and design',
    'Hiperfijación actual': 'Current hyperfixation',
    'diseño y tecnología!': 'design and tech!',
    'HABILIDADES': 'SKILLS',
    'Habilidades <span class="hand">&amp; herramientas</span>': 'Skills <span class="hand">&amp; tools</span>',
    'Meta Ads y LinkedIn Ads': 'Meta Ads and LinkedIn Ads',
    'Email y WhatsApp marketing': 'Email and WhatsApp marketing',
    'Contenido, SEO y copy': 'Content, SEO and copy',
    'Formularios y QR para leads': 'Forms and QR codes for leads',
    'KPI, reportes y dashboards': 'KPIs, reports and dashboards',
    'Capacitación a clientes': 'Client training',
    'Mi stack ↓': 'My stack ↓',
    'PROYECTOS': 'PROJECTS',
    'Proyectos.': 'Projects.',
    'Organizados por categoría. Toca una para ir directo.': 'Sorted by category. Tap one to jump straight there.',
    'Correos en HTML': 'HTML emails',
    'Carruseles para Instagram': 'Instagram carousels',
    'Publicaciones 1:1': '1:1 posts',
    'Pauta pagada': 'Paid ads',
    'Verticales y stories': 'Vertical posts and stories',
    'Ilustración y video': 'Illustration and video',
    'Fotografía': 'Photography',
    'Proceso creativo': 'Creative process',
    'Journeys en Salesforce Marketing Cloud que llevan a un contacto desde que deja sus datos hasta que vuelve a comprar.':
      'Journeys in Salesforce Marketing Cloud that take a contact from the moment they leave their details to their next purchase.',
    'Formulario o QR': 'Form or QR code',
    'Bienvenida': 'Welcome',
    'Nutrición': 'Nurture',
    'abre ✓': 'opens ✓',
    'Oferta personalizada': 'Personalized offer',
    'no abre': 'doesn’t open',
    'Recordatorio por WhatsApp': 'WhatsApp reminder',
    'Win-back o cumpleaños': 'Win-back or birthday',
    '+50 journeys como este en Journey Builder': '50+ journeys like this one in Journey Builder',
    'Escritos a mano en HTML y CSS en línea, sin plantillas de arrastrar y soltar. Ya enviados y funcionando en bandejas reales.':
      'Hand-coded in HTML and inline CSS, no drag-and-drop templates. Already sent and working in real inboxes.',
    'CSS en línea': 'Inline CSS',
    'Tablas': 'Tables',
    'Contenido educativo y de servicios para Instrumental.': 'Educational and service content for Instrumental.',
    'Posts para feed: tecnología B2B y una marca de cosméticos.': 'Feed posts: B2B tech and a cosmetics brand.',
    'Anuncios 1:1 para campañas pagadas en redes: promos de verano para NutriHelp.':
      '1:1 ads for paid social campaigns: summer promos for NutriHelp.',
    'Formatos 4:5 y 9:16 para feed y stories.': '4:5 and 9:16 formats for feed and stories.',
    'Ilustración digital en mi tiempo libre y mi demo reel.': 'Digital illustration in my free time, plus my demo reel.',
    'dale play ▶': 'hit play ▶',
    'Sesión en clínica para NutriHelp: fisioterapia, aparatología y consulta. Revelado y corrección de color.':
      'Clinic shoot for NutriHelp: physiotherapy, treatment devices and consultations. Editing and color correction.',
    'Naming e identidad para Casa Curare, de la primera referencia a dos propuestas de marca.':
      'Naming and identity for Casa Curare, from the first references to two brand proposals.',
    '2 · Personalidad': '2 · Personality',
    '3 · Valores: cuidado, empatía, dedicación': '3 · Values: care, empathy, dedication',
    '4 · Etimología': '4 · Etymology',
    'casa + curare: / trabajo en conjunto con Amorativa Studio!': 'casa + curare: / made together with Amorativa Studio!',
    'PROCESO CREATIVO': 'CREATIVE PROCESS',
    'Propuesta 1': 'Proposal 1',
    'Propuesta 2': 'Proposal 2',
    'Dos “c” que forman a dos personas tomadas de la mano: acompañamiento en el proceso de sanar. Minúsculas para sentirse cercana y curvas sin picos para transmitir calma.':
      'Two “c”s that form two people holding hands: companionship through the healing process. Lowercase to feel close, and soft curves with no sharp points to convey calm.',
    'La forma literal de una casa hecha de rayos de esperanza, con la persona al centro. Tipografía dinámica y jovial que combina con los colores de la marca.':
      'The literal shape of a house made of rays of hope, with the person at the center. A lively, cheerful typeface that matches the brand colors.',
    'Logotipo principal': 'Main logo',
    'Variaciones': 'Variations',
    'Sistema de color': 'Color system',
    'Tarjetas': 'Business cards',
    'Uniforme': 'Uniform',
    'Exterior': 'Outdoor ad',
    'EXPERIENCIA': 'EXPERIENCE',
    'Experiencia.': 'Experience.',
    'Abr 2024 → Dic 2026': 'Apr 2024 → Dec 2026',
    '+ asesoría técnico-funcional desde nov 2025': '+ technical-functional consulting since Nov 2025',
    'clientes en MX, CA y EE. UU.': 'clients in MX, CA and the US',
    'contactos por campaña': 'contacts per campaign',
    'Journeys de bienvenida, nutrición, recuperación, win-back, cumpleaños y eventos en Journey Builder.':
      'Welcome, nurture, recovery, win-back, birthday and event journeys in Journey Builder.',
    'Administración de +10 Business Units y WhatsApp Business Messaging para +5 clientes.':
      'Managed 10+ Business Units and WhatsApp Business Messaging for 5+ clients.',
    'Campañas de email, WhatsApp, SMS y push; HTML/CSS y AMPscript para personalización.':
      'Email, WhatsApp, SMS and push campaigns; HTML/CSS and AMPscript for personalization.',
    'Formularios y experiencias QR para captar leads; reportes de engagement y entregabilidad.':
      'Forms and QR experiences to capture leads; engagement and deliverability reports.',
    'Capacitación y onboarding de equipos de clientes.': 'Training and onboarding for client teams.',
    'Jul 2022 → Nov 2023': 'Jul 2022 → Nov 2023',
    'Implementador de Inbound Marketing &amp; Content Specialist': 'Inbound Marketing Implementer &amp; Content Specialist',
    'Campañas pagadas en Meta Ads y LinkedIn Ads con segmentación por objetivo. Inbound y email marketing en HubSpot. Artículos, redes, email y landing pages con SEO editorial y copywriting.':
      'Paid campaigns on Meta Ads and LinkedIn Ads with goal-based targeting. Inbound and email marketing in HubSpot. Articles, social, email and landing pages with editorial SEO and copywriting.',
    'Dic 2020 → Jun 2022': 'Dec 2020 → Jun 2022',
    'Creativo Jr.': 'Junior Creative',
    'Conceptos creativos y copy publicitario para redes sociales y campañas digitales.':
      'Creative concepts and ad copy for social media and digital campaigns.',
    'Ene 2020 → Jun 2020': 'Jan 2020 → Jun 2020',
    'Practicante de Marketing': 'Marketing Intern',
    'Creación de contenido, actividades comerciales y tareas en CRM.': 'Content creation, sales activities and CRM tasks.',
    'código + marketing = automation ✶': 'code + marketing = automation ✶',
    'CERTIFICACIONES': 'CERTIFICATIONS',
    'Estoy certificado!!': 'I’m certified!!',
    '<b>Salesforce Marketing Cloud Email Specialist</b><span class="mono">dic 2025</span>':
      '<b>Salesforce Marketing Cloud Email Specialist</b><span class="mono">dec 2025</span>',
    'y en HubSpot Academy:': 'and from HubSpot Academy:',
    'Software de marketing <span>nov 2022</span>': 'Marketing Software <span>nov 2022</span>',
    'CMS Hub para marketers <span>nov 2022</span>': 'CMS Hub for Marketers <span>nov 2022</span>',
    'Social Media Marketing <span>ago 2022</span>': 'Social Media Marketing <span>aug 2022</span>',
    'Marketing de Contenidos <span>mar 2022</span>': 'Content Marketing <span>mar 2022</span>',
    'Digital Marketing <span>ene 2022</span>': 'Digital Marketing <span>jan 2022</span>',
    'CONTACTO': 'CONTACT',
    'Trabajamos juntos?': 'Shall we work together?',
    'Disponible para colaborar presencial o remoto. Escríbeme y platicamos.':
      'Available to collaborate on-site or remotely. Write to me and let’s talk.',
    'Correo': 'Email',
    'Veracruz, México': 'Veracruz, Mexico',
    'Mandar correo': 'Send an email',
  };
  // textos fuera de la libreta (atributos y etiquetas de la interfaz)
  const UI = {
    'Cerrar libreta': 'Close notebook',
    'Ir al índice': 'Go to contents',
    'Índice': 'Contents',
    'Sonido de páginas': 'Page sounds',
    'Contacto': 'Contact',
    'Página anterior': 'Previous page',
    'Página siguiente': 'Next page',
    'Navegación de páginas': 'Page navigation',
    'portafolio': 'portfolio',
    'Pieza en grande': 'Enlarged piece',
    'Cerrar': 'Close',
    'Anterior': 'Previous',
    'Siguiente': 'Next',
  };
  // nombres del paso de página (main.js)
  const NAMES = {
    Portada: 'Cover', Contraportada: 'Back cover', Inicio: 'Home', 'Sobre mí': 'About me', Proyectos: 'Projects',
    Carruseles: 'Carousels', Verticales: 'Vertical', Experiencia: 'Experience', Certificaciones: 'Certifications',
    Contacto: 'Contact', 'Índice': 'Contents', Habilidades: 'Skills', Automation: 'Automation',
    Publicaciones: 'Posts', 'Ilustración': 'Illustration', 'Correos HTML': 'HTML emails',
    'Pauta pagada': 'Paid ads', 'Fotografía': 'Photography', 'Proceso creativo': 'Creative process',
  };
  const TITLE = { es: 'Portafolio ✦ Irving del Carmen', en: 'Portfolio ✦ Irving del Carmen' };

  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const pageNum = (k) => { const m = k.match(/^PÁG\. (\d+)$/); return m && `P. ${m[1]}`; };
  const toEN = (k) => (k in EN ? EN[k] : pageNum(k));

  const orig = new Map(); // elemento -> HTML en español
  const origAttr = new Map(); // elemento -> {atributo: valor en español}
  let lang = 'es';
  const btn = document.getElementById('btnLang');

  function translateBook(to) {
    const done = [];
    document.querySelectorAll(SEL).forEach((el) => {
      if (done.some((d) => d.contains(el))) return;
      if (to === 'en') {
        const en = toEN(norm(el.innerHTML));
        if (en == null) return;
        orig.set(el, el.innerHTML);
        el.innerHTML = en;
        done.push(el);
      } else if (orig.has(el)) {
        el.innerHTML = orig.get(el);
        done.push(el);
      }
    });
    if (to === 'es') orig.clear();
  }

  function translateUI(to) {
    const els = document.querySelectorAll('.toolbar [aria-label], .toolbar [title], .pager, .pager [aria-label], .visor, .visor [aria-label], .toolbar__title p');
    els.forEach((el) => {
      if (to === 'en') {
        const saved = {};
        ['aria-label', 'title'].forEach((a) => {
          const v = el.getAttribute(a);
          if (v && UI[v]) { saved[a] = v; el.setAttribute(a, UI[v]); }
        });
        if (el.matches('.toolbar__title p') && UI[norm(el.textContent)]) { saved.text = el.textContent; el.textContent = UI[norm(el.textContent)]; }
        if (Object.keys(saved).length) origAttr.set(el, saved);
      } else if (origAttr.has(el)) {
        const saved = origAttr.get(el);
        Object.entries(saved).forEach(([a, v]) => (a === 'text' ? (el.textContent = v) : el.setAttribute(a, v)));
      }
    });
    if (to === 'es') origAttr.clear();
  }

  function set(to, keep = true) {
    if (to !== 'es' && to !== 'en') return;
    if (to === 'en' && document.body.classList.contains('editing')) return; // se edita en español
    if (to === lang) return;
    translateBook(to);
    translateUI(to);
    lang = to;
    document.documentElement.lang = to;
    document.title = TITLE[to];
    if (btn) {
      btn.querySelector('span').textContent = to === 'es' ? 'EN' : 'ES';
      btn.setAttribute('aria-label', to === 'es' ? 'Read in English' : 'Ver en español');
      btn.title = btn.getAttribute('aria-label');
    }
    if (keep) { try { localStorage.setItem(KEY, to); } catch (e) {} }
    window.libreta?.refresh?.();
  }

  window.libretaIdioma = {
    set,
    get lang() { return lang; },
    name: (s) => (lang === 'en' && NAMES[s]) || s,
  };

  btn?.addEventListener('click', () => set(lang === 'es' ? 'en' : 'es'));

  // idioma inicial: ?lang=en|es, lo elegido antes, o el del navegador
  let start = new URLSearchParams(location.search).get('lang');
  if (!start) { try { start = localStorage.getItem(KEY); } catch (e) {} }
  if (!start) start = /^es\b/i.test(navigator.language || 'es') ? 'es' : 'en';
  set(start, false);
})();
