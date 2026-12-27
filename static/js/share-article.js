(() => {
  for (const button of document.querySelectorAll('.journal-copy-link')) {
    button.addEventListener('click', async () => {
      const status = button.closest('.journal-share').querySelector('.journal-share-status');
      const url = button.dataset.link;
      try {
        if (!navigator.clipboard) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(url);
        status.textContent = 'Link copiado!';
      } catch (_) {
        window.prompt('Copie o link desta matéria:', url);
        status.textContent = 'Link disponível para copiar.';
      }
    });
  }
})();
