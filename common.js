// Theme, language and mobile menu, shared by every page.
(() => {
  const root = document.documentElement;
  Lang.apply();
  document.getElementById('lang-btn')?.addEventListener('click', () => Lang.set(Lang.get() === 'am' ? 'en' : 'am'));
  document.getElementById('theme-btn')?.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch { /* storage blocked */ }
  });
  const menu = document.getElementById('menu-btn'), nav = document.getElementById('nav');
  if (menu && nav) {
    menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
    nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
  }
})();
