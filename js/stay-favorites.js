(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'got-favorites';
  const getId = button => button.dataset.stayId ||
    (button.getAttribute('aria-label') || '').replace(/\s+(?:찜하기|찜\s해제)$/, '').trim();

  function readFavorites() {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return new Set(Array.isArray(stored) ? stored.filter(value => typeof value === 'string') : []);
    } catch {
      return new Set();
    }
  }

  function updateButton(button, favorites) {
    const id = getId(button);
    if (!id) return;
    const selected = favorites.has(id);
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `${id} ${selected ? '찜 해제' : '찜하기'}`);
  }

  function syncAll() {
    const favorites = readFavorites();
    document.querySelectorAll('.stay-favorite').forEach(button => updateButton(button, favorites));
  }

  syncAll();
  document.addEventListener('click', event => {
    const button = event.target.closest('.stay-favorite');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();

    const id = getId(button);
    if (!id) return;
    const favorites = readFavorites();
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); } catch {}

    document.querySelectorAll('.stay-favorite').forEach(item => {
      if (getId(item) === id) updateButton(item, favorites);
    });

    button.classList.remove('is-heart-popping');
    if (!reduceMotion.matches) {
      void button.getBoundingClientRect();
      button.classList.add('is-heart-popping');
      window.setTimeout(() => button.classList.remove('is-heart-popping'), 280);
    }
  });

  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) syncAll();
  });

  if ('MutationObserver' in window) {
    const observer = new MutationObserver(records => {
      const addedButtons = records.flatMap(record => [...record.addedNodes])
        .flatMap(node => node.nodeType === Node.ELEMENT_NODE
          ? [...(node.matches('.stay-favorite') ? [node] : []), ...node.querySelectorAll('.stay-favorite')]
          : []);
      if (!addedButtons.length) return;
      const favorites = readFavorites();
      addedButtons.forEach(button => updateButton(button, favorites));
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
})();
