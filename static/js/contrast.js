(() => {
  const root = document.documentElement;
  const buttons = Array.from(document.querySelectorAll('[data-edu-contrast]'));
  function apply(on) {
    root.classList.toggle('edu-high-contrast', on);
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(on));
      button.setAttribute('aria-label', on ? 'Desativar alto contraste' : 'Ativar alto contraste');
      button.title = button.getAttribute('aria-label');
    }
  }
  apply(root.classList.contains('edu-high-contrast'));
  for (const button of buttons) button.addEventListener('click', () => {
    const on = !root.classList.contains('edu-high-contrast');
    try { localStorage.setItem('edu-high-contrast', on ? '1' : '0'); } catch (_) {}
    apply(on);
  });
})();
