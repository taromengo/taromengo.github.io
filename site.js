// Apply the reader's choice before the first paint, including after a Back navigation.
const preference = 'joel-portfolio-theme';
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');

function restoreTheme() {
  try {
    const saved = localStorage.getItem(preference);
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {
    // Storage can be blocked. The switch still works on this page.
  }
}

restoreTheme();
addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('theme');
  if (!button) return; // Mengo has a fixed palette.
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches;
  function labelTheme() {
    button.textContent = isDark() ? 'Light theme' : 'Dark theme';
  }
  button.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    labelTheme();
    try {
      localStorage.setItem(preference, root.dataset.theme);
    } catch {
      // Keep the in-page choice when storage is blocked.
    }
  });
  systemDark.addEventListener('change', labelTheme);
  addEventListener('pageshow', event => {
    if (event.persisted) restoreTheme();
    labelTheme();
  });
  labelTheme();
});

// Keep the reader's place in this visit, even if the browser discards the page.
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || link.origin !== location.origin || link.pathname === location.pathname) return;
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  history.replaceState({
    link: [...document.links].indexOf(link),
    offset: link.getBoundingClientRect().top,
    pan: document.querySelector('.frame')?.scrollLeft,
    ticket: document.querySelector('[data-plot][aria-pressed="true"]')?.dataset.plot
  }, '');
});

addEventListener('pageshow', () => {
  const place = history.state;
  if (place?.link == null) return;
  // A later reload should keep the reader's new position.
  history.replaceState(null, '');
  const link = document.links[place.link];
  if (!link) return;
  // Wait for native fragment navigation (especially #work) to finish first.
  requestAnimationFrame(() => {
    scrollBy(0, link.getBoundingClientRect().top - place.offset);
    link.focus({ preventScroll: true });
  });
});
