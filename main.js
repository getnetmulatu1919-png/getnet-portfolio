const $ = (id) => document.getElementById(id);
const S = window.SITE;

const PROJECTS = [
  { status: 'st_live', featured: true, img: 'images/zemen.svg', title: 'Zemen Calendar', tags: ['JavaScript', 'HTML', 'CSS'], href: 'zemen.html',
    en: ['An Ethiopian smart calendar in Amharic and English. It shows holidays, fasting seasons and saints\' days, includes a date converter, and a smart assistant that tells you what today is.', 'Open calendar'],
    am: ['በአማርኛ እና በእንግሊዝኛ የሚሠራ የኢትዮጵያ ብልህ የቀን መቁጠሪያ። በዓላትን፣ የጾም ወቅቶችን እና የቅዱሳን መታሰቢያዎችን ያሳያል፤ የቀን መቀየሪያ እና የዛሬን ቀን የሚነግር ብልህ ረዳት አለው።', 'ካሌንደሩን ክፈት'] },
  { status: 'st_concept', title: 'Electronics Trading System', tags: ['Information system', 'Database design'],
    en: ['Information system concept with a digital catalog by category: phones, computers, accessories and audio. Live demo coming soon.', 'Demo coming soon'],
    am: ['በምድብ የተከፋፈለ ዲጂታል ካታሎግ ያለው የኢንፎርሜሽን ሲስተም ሐሳብ፦ ስልኮች፣ ኮምፒውተሮች፣ መለዋወጫዎች እና የድምጽ መሣሪያዎች። የቀጥታ ማሳያ በቅርቡ ይመጣል።', 'ማሳያ በቅርቡ'] },
  { status: 'st_concept', title: 'Web Chat Application', tags: ['HTML', 'CSS', 'JavaScript'],
    en: ['Registration, login and a messaging dashboard. Front-end concept in HTML, CSS and JavaScript. The repository will be linked when ready.', 'Repository coming soon'],
    am: ['ምዝገባ፣ መግቢያ እና የመልዕክት ዳሽቦርድ። በHTML፣ CSS እና JavaScript የተሠራ የፊት ገጽ ሐሳብ። ሲዘጋጅ ሪፖዚተሪው ይያያዛል።', 'ሪፖዚተሪ በቅርቡ'] },
  { status: 'st_published', title: 'Nagenawiw Channel Design', tags: ['Visual identity', 'YouTube'], href: S.youtube, external: true,
    en: ['Visual identity and content presentation for the Nagenawiw Begena music channel on YouTube.', 'Watch on YouTube'],
    am: ['ለNagenawiw የቤገና ሙዚቃ ቻናል በዩቲዩብ የምስል መለያ እና የይዘት አቀራረብ።', 'በዩቲዩብ ይመልከቱ'] },
  { status: 'st_live', title: 'Date Converter', tags: ['JavaScript', 'Ethiopian calendar'], href: 'zemen.html#convert',
    en: ['Convert dates between the Ethiopian and Gregorian calendars. Part of the Zemen Calendar.', 'Try the converter'],
    am: ['በኢትዮጵያ እና በግሪጎሪያን ዘመን አቆጣጠር መካከል ቀኖችን ይቀይሩ። የዘመን የቀን መቁጠሪያ አካል ነው።', 'መቀየሪያውን ይሞክሩ'] },
];

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function renderProjects() {
  const l = Lang.get(), box = $('project-list');
  box.replaceChildren();
  for (const p of PROJECTS) {
    const card = el('article', 'glass project' + (p.featured ? ' featured' : ''));
    if (p.img) { const i = el('img'); i.src = p.img; i.alt = ''; i.width = 320; i.height = 240; i.loading = 'lazy'; card.append(i); }
    const body = el('div');
    body.append(el('span', 'badge', Lang.t(p.status)), el('h3', '', p.title), el('p', '', p[l][0]));
    const tags = el('ul', 'chips');
    for (const t of p.tags) tags.append(el('li', '', t));
    body.append(tags);
    if (p.href) {
      const a = el('a', 'btn primary', p[l][1]); a.href = p.href;
      if (p.external) { a.target = '_blank'; a.rel = 'noopener'; }
      body.append(a);
    } else body.append(el('p', 'soon', p[l][1]));
    card.append(body);
    box.append(card);
  }
}

function setupLinks() {
  $('l-mail').href = 'mailto:' + S.email; $('l-mail').textContent = S.email;
  $('l-linkedin').href = S.linkedin; $('l-github').href = S.github; $('l-youtube').href = S.youtube;
  $('yt-open').href = S.youtube;
  const m = /channel\/(UC[\w-]{22})/.exec(S.youtube);
  if (m) $('yt-frame').src = 'https://www.youtube-nocookie.com/embed/videoseries?list=UU' + m[1].slice(2);
  else $('videos').hidden = true;
}

// Contact form: Formspree if configured, Netlify Forms on netlify.app, otherwise opens the visitor's email app.
$('contact-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget, status = $('form-status'), btn = form.querySelector('button');
  const d = Object.fromEntries(new FormData(form));
  if (d['bot-field']) return;
  if (!d.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email || '') || !d.message?.trim()) { status.textContent = Lang.t('f_err'); return; }
  status.textContent = Lang.t('f_sending'); btn.disabled = true;
  const mailFallback = () => {
    const body = `${d.message}\n\n${d.name} <${d.email}>`;
    location.href = `mailto:${S.email}?subject=${encodeURIComponent('Portfolio message from ' + d.name)}&body=${encodeURIComponent(body)}`;
    status.textContent = Lang.t('f_mail');
  };
  try {
    if (S.formEndpoint) {
      const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: d.name, email: d.email, message: d.message }) });
      if (!r.ok) throw new Error('send failed');
    } else if (location.hostname.endsWith('netlify.app')) {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(d).toString() });
      if (!r.ok) throw new Error('send failed');
    } else { mailFallback(); return; }
    form.reset(); status.textContent = Lang.t('f_sent');
  } catch { mailFallback(); } finally { btn.disabled = false; }
});

$('year').textContent = new Date().getFullYear();
$('stat-count').textContent = PROJECTS.length;
setupLinks();
renderProjects();
document.addEventListener('langchange', renderProjects);
