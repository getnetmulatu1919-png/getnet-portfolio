(() => {
  const E = Ethiopic, Z = ZemenData, $ = (id) => document.getElementById(id);
  const WD_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const GM = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const todayJdn = E.gregToJdn(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const t0 = E.jdnToEth(todayJdn);
  let view = { y: t0.year, m: t0.month };
  let sel = todayJdn;

  const am = () => Lang.get() === 'am';
  const name = (e) => (am() ? e.am : e.en);
  const mName = (m) => (am() ? E.MONTHS_AM : E.MONTHS)[m - 1];
  const fmtG = (g) => `${g.day} ${GM[g.month - 1]} ${g.year}`;
  const fmtE = (e) => (am() ? `${mName(e.month)} ${e.day} ቀን ${e.year} ዓ.ም` : `${mName(e.month)} ${e.day}, ${e.year}`);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const label = (e) => (e.type === 'holiday' ? (e.pub ? 't_public' : 't_feast') : e.type === 'fast' ? (e.major ? 't_fast' : 't_fastlight') : 't_saint');

  function renderStudent() {
    const st = window.SITE.student, ul = $('s-info');
    ul.replaceChildren();
    for (const t of [`${Lang.t('s_id')} ${st.id}`, am() ? 'ኢንፎርሜሽን ሲስተምስ' : st.department, Lang.t('s_year'), `${Lang.t('s_section')} ${st.section}`]) ul.append(el('li', '', t));
  }

  function renderHeads() {
    const h = $('heads'); h.replaceChildren();
    for (let i = 0; i < 7; i++) h.append(el('div', '', am() ? E.DAYS_AM[i].slice(0, 3) : WD_EN[i].slice(0, 3)));
  }

  function renderAssist() {
    const ul = $('assist'); ul.replaceChildren();
    const eth = t0, g = E.jdnToGreg(todayJdn), wd = E.weekday(todayJdn), evs = Z.eventsFor(todayJdn);
    const add = (s) => ul.append(el('li', '', s));
    add(am() ? `ዛሬ ${E.DAYS_AM[wd]}፣ ${fmtE(eth)} ነው (${fmtG(g)})።` : `Today is ${WD_EN[wd]}, ${fmtE(eth)} (${fmtG(g)}).`);
    for (const e of evs.filter((x) => x.type === 'holiday')) add(am() ? `ዛሬ በዓል ነው፦ ${e.am}።` : `Today is a celebration: ${e.en}.`);
    const fasts = evs.filter((x) => x.type === 'fast');
    add(fasts.length ? (am() ? `ጾም፦ ${fasts.map(name).join('፣ ')}።` : `Fasting: ${fasts.map(name).join('; ')}.`) : (am() ? 'ዛሬ የጾም ቀን አይደለም።' : 'No fasting today.'));
    const saints = evs.filter((x) => x.type === 'saint');
    if (saints.length) add(am() ? `የቅዱሳን መታሰቢያ፦ ${saints.map(name).join('፣ ')}።` : `Saint's day: ${saints.map(name).join('; ')}.`);
    const n = Z.nextHoliday(todayJdn);
    if (n) {
      const when = fmtE(E.jdnToEth(n.jdn));
      add(am() ? `የሚቀጥለው ሕዝባዊ በዓል፦ ${n.ev.am} በ${n.days} ቀን ውስጥ (${when})።` : `Next public holiday: ${n.ev.en} in ${n.days} ${n.days === 1 ? 'day' : 'days'} (${when}).`);
    }
  }

  function renderMonth() {
    $('month-title').textContent = am() ? `${mName(view.m)} ${view.y} ዓ.ም` : `${mName(view.m)} ${view.y}`;
    const grid = $('grid'); grid.replaceChildren();
    const first = E.weekday(E.ethToJdn(view.y, view.m, 1));
    for (let i = 0; i < first; i++) grid.append(el('div', 'cell blank'));
    for (let d = 1; d <= E.daysInMonth(view.y, view.m); d++) {
      const jdn = E.ethToJdn(view.y, view.m, d), evs = Z.eventsFor(jdn), g = E.jdnToGreg(jdn);
      const b = el('button', 'cell' + (jdn === todayJdn ? ' today' : '') + (jdn === sel ? ' sel' : '') + (evs.some((e) => e.type === 'fast' && e.major) ? ' fastday' : ''));
      b.type = 'button';
      b.setAttribute('aria-label', `${d} ${mName(view.m)}${evs.length ? ': ' + evs.map(name).join(', ') : ''}`);
      b.append(el('b', '', d), el('small', '', `${g.day} ${GM[g.month - 1]}`));
      const dots = el('span', 'dots');
      if (evs.some((e) => e.type === 'holiday')) dots.append(el('i', 'i-h'));
      if (evs.some((e) => e.type === 'saint')) dots.append(el('i', 'i-s'));
      b.append(dots);
      b.addEventListener('click', () => { sel = jdn; renderMonth(); renderSelected(); });
      grid.append(b);
    }
  }

  function renderSelected() {
    const eth = E.jdnToEth(sel), g = E.jdnToGreg(sel), wd = E.weekday(sel);
    $('sel-title').textContent = `${am() ? E.DAYS_AM[wd] : WD_EN[wd]}, ${fmtE(eth)} · ${fmtG(g)}`;
    const ul = $('sel-list'); ul.replaceChildren();
    const evs = Z.eventsFor(sel);
    if (!evs.length) ul.append(el('li', '', Lang.t('no_events')));
    for (const e of evs) {
      const li = el('li', e.type); li.append(el('strong', '', name(e)), el('small', '', Lang.t(label(e))));
      ul.append(li);
    }
  }

  function renderUpcoming() {
    const ul = $('upcoming'); ul.replaceChildren();
    let found = 0;
    for (let i = 0; i < 500 && found < 5; i++) {
      const jdn = todayJdn + i, h = Z.eventsFor(jdn).find((e) => e.type === 'holiday' && e.pub);
      if (!h) continue;
      found++;
      const li = el('li'); const left = el('span', '', `${name(h)} · ${fmtE(E.jdnToEth(jdn))}`);
      li.append(left, el('b', '', i === 0 ? Lang.t('today') : `${i} ${Lang.t('days_in')}`));
      ul.append(li);
    }
  }

  function step(n) {
    let m = view.m + n, y = view.y;
    if (m > 13) { m = 1; y++; } else if (m < 1) { m = 13; y--; }
    view = { y, m }; renderMonth();
  }
  $('prev').addEventListener('click', () => step(-1));
  $('next').addEventListener('click', () => step(1));
  $('go-today').addEventListener('click', () => { view = { y: t0.year, m: t0.month }; sel = todayJdn; renderMonth(); renderSelected(); });

  // Converter
  function fillMonths() {
    const s = $('e-m'), cur = s.value || String(t0.month);
    s.replaceChildren();
    for (let i = 1; i <= 13; i++) { const o = el('option', '', mName(i)); o.value = i; s.append(o); }
    s.value = cur;
  }
  function g2e() {
    const [y, m, d] = $('g-in').value.split('-').map(Number);
    $('g-out').textContent = y ? fmtE(E.fromGregorian(y, m, d)) : Lang.t('conv_pick');
  }
  function e2g() {
    const y = Number($('e-y').value), m = Number($('e-m').value), d = Number($('e-d').value);
    if (!y || !d) { $('e-out').textContent = ''; return; }
    const max = E.daysInMonth(y, m);
    $('e-out').textContent = d < 1 || d > max ? `${mName(m)} ${y}: 1 – ${max}` : fmtG(E.toGregorian(y, m, d));
  }
  $('g-in').addEventListener('input', g2e);
  for (const id of ['e-y', 'e-m', 'e-d']) $(id).addEventListener('input', e2g);
  $('e-y').value = t0.year; $('e-d').value = t0.day;
  const gt = E.jdnToGreg(todayJdn);
  $('g-in').value = `${gt.year}-${String(gt.month).padStart(2, '0')}-${String(gt.day).padStart(2, '0')}`;

  function renderAll() {
    renderStudent(); renderHeads(); renderAssist(); renderMonth(); renderSelected(); renderUpcoming(); fillMonths(); g2e(); e2g();
  }
  document.addEventListener('langchange', renderAll);
  renderAll();
})();
