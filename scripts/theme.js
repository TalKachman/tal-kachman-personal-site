(() => {
  const storageKey = 'tal-kachman-theme';
  const root = document.documentElement;

  function readStoredTheme() {
    try {
      const storedTheme = window.localStorage.getItem(storageKey);
      return storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : null;
    } catch {
      return null;
    }
  }

  function updateToggle(toggle) {
    const currentTheme = root.dataset.theme;
    const nextTheme = currentTheme === 'light' ? 'dark' : 'light';
    toggle.hidden = false;
    toggle.title = `Switch to ${nextTheme} theme`;
    toggle.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
  }

  function applyTheme(theme, persist = false) {
    root.dataset.theme = theme;

    if (persist) {
      try {
        window.localStorage.setItem(storageKey, theme);
      } catch {
        // The selected theme still applies for this page if storage is unavailable.
      }
    }

    document.querySelectorAll('[data-theme-toggle]').forEach(updateToggle);
  }

  applyTheme(readStoredTheme() || 'dark');

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-theme-toggle]').forEach((toggle) => {
      updateToggle(toggle);
      toggle.addEventListener('click', () => {
        applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true);
      });
    });
  });
})();
