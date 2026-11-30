document.documentElement.classList.add('js');

let savedTheme;
try {
  savedTheme = localStorage.getItem('portfolio-theme');
} catch {
  // Dark mode is the default when storage is restricted.
}
document.documentElement.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';
