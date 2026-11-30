document.documentElement.classList.add('js');

const systemTheme = window.matchMedia('(prefers-color-scheme: light)');
let savedTheme;
try {
  savedTheme = localStorage.getItem('portfolio-theme');
} catch {
  // The system preference still works when storage is restricted.
}
document.documentElement.dataset.theme = ['dark', 'light'].includes(savedTheme)
  ? savedTheme
  : systemTheme.matches ? 'light' : 'dark';
