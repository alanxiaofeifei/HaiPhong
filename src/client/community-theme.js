const theme = document.querySelector('#theme-toggle');
const meta = document.querySelector('meta[name="color-scheme"]');
const preference = window.matchMedia('(prefers-color-scheme: dark)');
const dark = () => meta.content === 'dark' || (meta.content === 'light dark' && preference.matches);
function drawTheme() {
  theme.textContent = dark() ? '☀' : '☾';
  theme.setAttribute('aria-label', dark() ? theme.dataset.light : theme.dataset.dark);
  theme.hidden = false;
}
theme.onclick = () => {
  const next = dark() ? 'light' : 'dark';
  const auto = preference.matches === (next === 'dark');
  meta.content = auto ? 'light dark' : next;
  try {
    if (auto) localStorage.removeItem('color-scheme');
    else localStorage.setItem('color-scheme', next);
  } catch { /* 仅本页切换 */ }
  drawTheme();
};
preference.addEventListener('change', drawTheme);
drawTheme();
document.querySelectorAll('[data-lang]').forEach((link) => {
  link.addEventListener('click', () => {
    try { localStorage.setItem('guide-lang', link.dataset.lang); } catch { /* 按网址浏览 */ }
  });
});
