// Theme follows the system until the visitor flips it.
const themeBtn = document.getElementById('theme');
const isDark = () => (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
const labelTheme = () => (themeBtn.textContent = isDark() ? 'Light theme' : 'Dark theme');
themeBtn.addEventListener('click', () => { document.documentElement.dataset.theme = isDark() ? 'light' : 'dark'; labelTheme(); });
labelTheme();
