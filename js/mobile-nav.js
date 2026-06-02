(function () {
  function replaceIcons() {
    if (window.feather && typeof window.feather.replace === 'function') {
      window.feather.replace();
    }
  }

  function setMenuOpen(nav, open) {
    const button = nav.querySelector('[data-mobile-menu-button]');
    const menu = nav.querySelector('[data-mobile-menu]');
    const icon = nav.querySelector('[data-mobile-menu-icon]');
    const label = nav.querySelector('[data-mobile-menu-label]');

    if (!button || !menu) return;

    menu.classList.toggle('hidden', !open);
    menu.setAttribute('aria-hidden', String(!open));
    button.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('overflow-hidden', open);

    if (label) label.textContent = open ? 'Close main menu' : 'Open main menu';
    if (icon) icon.setAttribute('data-feather', open ? 'x' : 'menu');
    replaceIcons();
  }

  function setupMobileNav() {
    document.querySelectorAll('[data-site-nav]').forEach((nav) => {
      const button = nav.querySelector('[data-mobile-menu-button]');
      const menu = nav.querySelector('[data-mobile-menu]');
      if (!button || !menu || button.dataset.mobileNavReady === 'true') return;

      button.dataset.mobileNavReady = 'true';
      button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        setMenuOpen(nav, !isOpen);
      });

      menu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(nav, false));
      });

      document.addEventListener('click', (event) => {
        if (button.getAttribute('aria-expanded') !== 'true') return;
        if (!nav.contains(event.target)) setMenuOpen(nav, false);
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setMenuOpen(nav, false);
      });

      window.addEventListener('resize', () => {
        if (window.innerWidth >= 1024) setMenuOpen(nav, false);
      });
    });
  }

  setupMobileNav();
  document.addEventListener('DOMContentLoaded', setupMobileNav);
})();
