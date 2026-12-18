(function () {
  try {
    var th = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = th;
    document.documentElement.lang = localStorage.getItem('lang') === 'am' ? 'am' : 'en';
  } catch (e) { document.documentElement.dataset.theme = 'dark'; }
})();
