(() => {
  const header = document.querySelector('.topbar');
  const toggle = header?.querySelector('.menu-icon');
  const drawer = document.querySelector('#sideMenu');
  const backdrop = document.querySelector('.side-menu-backdrop');
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let savedScrollY = 0;
  let menuScrollLocked = false;
  let focusBeforeOpen = null;
  let bodyPosition = '', bodyTop = '', bodyWidth = '', bodyOverflow = '', rootScrollbarGutter = '';
  const updateHeader = (scrollPosition = window.scrollY) => {
    const effectiveScrollY = menuScrollLocked ? savedScrollY : scrollPosition;
    header?.classList.toggle('is-scrolled', window.innerWidth >= 768 && effectiveScrollY > 24);
    if (header) {
      const height = `${header.getBoundingClientRect().height}px`;
      header.style.setProperty('--site-header-height', height);
      document.documentElement.style.setProperty('--site-header-height', height);
    }
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader, { passive: true });

  const navLinks = [...document.querySelectorAll('.topbar .nav a')];
  const setCurrent = (link, value = 'page') => {
    navLinks.forEach(item => { item.removeAttribute('aria-current'); item.classList.remove('is-selected'); });
    drawer?.querySelectorAll('.side-menu-item').forEach(item => item.removeAttribute('aria-current'));
    if (link) {
      link.setAttribute('aria-current', value); link.classList.add('is-selected');
      drawer?.querySelector(`.side-menu-item[href="${link.getAttribute('href')}"]`)?.setAttribute('aria-current', 'page');
    }
  };
  const routeNav = name => navLinks.find(link => link.textContent.trim().toUpperCase() === name);
  const path = location.pathname.toLowerCase();
  if (path.endsWith('/keyword.html')) setCurrent(routeNav('GOT,'));
  else if (path.endsWith('/product.html')) setCurrent(routeNav('PRODUCT'));
  else if (document.querySelector('.page-home')) {
    const sections = ['home', 'keyword', 'stay', 'promotion', 'product', 'moments', 'contact']
      .map(id => document.getElementById(id)).filter(Boolean);
    const activeById = new Map([
      ['stay', 'STAY'], ['promotion', 'PROMOTION'], ['product', 'PRODUCT']
    ]);
    let activeFrame = 0;
    const updateHomeCurrent = () => {
      activeFrame = 0;
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        setCurrent(null);
        return;
      }
      const probe = Math.max((header?.getBoundingClientRect().height || 0) + 24, window.innerHeight * .34);
      const containing = sections.find(section => {
        const rect = section.getBoundingClientRect();
        return rect.top <= probe && rect.bottom > probe;
      });
      const passedSections = sections.filter(section => section.getBoundingClientRect().top <= probe);
      const currentSection = containing || passedSections[passedSections.length - 1] || null;
      setCurrent(routeNav(activeById.get(currentSection?.id)), activeById.has(currentSection?.id) ? 'location' : 'page');
    };
    const scheduleHomeCurrent = () => {
      if (!activeFrame) activeFrame = requestAnimationFrame(updateHomeCurrent);
    };
    scheduleHomeCurrent();
    window.addEventListener('scroll', scheduleHomeCurrent, { passive: true });
    window.addEventListener('resize', scheduleHomeCurrent, { passive: true });
    window.addEventListener('hashchange', scheduleHomeCurrent);
  }
  window.addEventListener('hashchange', () => {
    if (!document.querySelector('.page-home')) return;
    if (location.hash === '#stay') setCurrent(routeNav('STAY'), 'location');
    else if (location.hash === '#promotion') setCurrent(routeNav('PROMOTION'), 'location');
  });

  const searchTrigger = document.querySelector('.header-search');
  const searchPanel = document.querySelector('#siteSearch');
  const searchInput = document.querySelector('#siteSearchInput');
  const searchClose = searchPanel?.querySelector('[data-search-close]');
  const cartTrigger = document.querySelector('#cartTrigger');
  const cartPanel = document.querySelector('#cartPanel');
  const closePanel = (panel, trigger) => {
    if (!panel || panel.hidden) return;
    trigger?.setAttribute('aria-expanded', 'false');
    panel.classList.remove('is-open');
    panel.inert = true;
    window.setTimeout(() => {
      if (trigger?.getAttribute('aria-expanded') !== 'true') panel.hidden = true;
    }, 240);
  };
  const closeSearch = () => closePanel(searchPanel, searchTrigger);
  const closeCart = () => closePanel(cartPanel, cartTrigger);

  if (searchTrigger && searchPanel && searchInput) {
    const searchSelectors = 'h1,h2,h3,p,.keyword-list button,.stay-card .meta,.product-card,.product-code,.exhibition-card-category';
    const normalizeSearch = value => value.normalize('NFC').toLocaleLowerCase('ko-KR').replace(/\s+/g, ' ');
    const searchData = window.GOT_SEARCH_DATA;
    const catalogEntries = searchData ? [
      ...searchData.keywords.map(item => ({ kind: 'keyword', name: item.name, href: `keyword.html?keyword=${encodeURIComponent(item.name)}`, terms: [item.name, item.title, item.desc, item.feature] })),
      ...searchData.products.map((item, index) => ({ kind: 'product', name: item.name, index, href: `product.html?item=${index}`, terms: [item.name, item.category, item.tagline, item.description, `${item.price}원`] })),
      ...searchData.stays.map(item => ({ kind: 'stay', name: item.name, href: 'index.html#stay', terms: [item.name, item.place, item.description, item.price] })),
      ...searchData.promotions.map(item => ({ kind: 'promotion', name: item.headline, href: 'index.html#promotion', terms: [item.date, item.headline, item.benefit] }))
    ] : [];
    const findCatalogMatch = query => {
      let best = null, bestScore = 0;
      catalogEntries.forEach(entry => entry.terms.filter(Boolean).forEach(term => {
        const normalized = normalizeSearch(term);
        const score = normalized === query ? 2 : normalized.includes(query) ? 1 : 0;
        if (score > bestScore) { best = entry; bestScore = score; }
      }));
      return best;
    };
    const isSearchable = (node, currentDocument) => {
      if (node.closest('[hidden],[inert],[aria-hidden="true"],[data-home-excluded]')) return false;
      if (node.closest('[style*="display:none"],[style*="display: none"]')) return false;
      return !currentDocument || getComputedStyle(node).display !== 'none';
    };
    const resultHref = (node, page, sourceDocument) => {
      const keywordTab = node.closest('.keyword-list button[data-index]');
      if (keywordTab) {
        const name = keywordTab.querySelector('.keyword-name')?.textContent.trim() || keywordTab.textContent.trim();
        return `keyword.html?keyword=${encodeURIComponent(name)}`;
      }
      const homeProduct = node.closest('#product .product-card');
      if (homeProduct) {
        const index = [...sourceDocument.querySelectorAll('#product .product-card')].indexOf(homeProduct);
        if (index >= 0) return `product.html?item=${index}`;
      }
      const exhibition = node.closest('.exhibition-card');
      const exhibitionButton = exhibition?.querySelector('[data-product-select]');
      if (exhibitionButton) return `product.html?item=${exhibitionButton.dataset.productSelect}`;
      const section = node.closest('section[id],main [id]');
      return section?.id ? `${page}#${encodeURIComponent(section.id)}` : page;
    };
    const findSearchMatch = (sourceDocument, query, currentDocument = false) => {
      const candidates = [...sourceDocument.querySelectorAll(searchSelectors)];
      return candidates.find(node => isSearchable(node, currentDocument) && normalizeSearch(node.textContent || '').includes(query));
    };
    searchTrigger.addEventListener('click', () => {
      if (!searchPanel.hidden) { closeSearch(); return; }
      searchPanel.hidden = false;
      searchPanel.inert = false;
      searchTrigger.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(() => searchPanel.classList.add('is-open'));
      searchInput.focus();
    });
    searchClose?.addEventListener('click', () => { closeSearch(); searchTrigger.focus(); });
    searchPanel.addEventListener('submit', async event => {
      event.preventDefault();
      const query = normalizeSearch(searchInput.value.trim());
      const status = searchPanel.querySelector('.search-status');
      if (!query) { searchInput.focus(); return; }
      if (status) status.textContent = '검색 중…';
      searchPanel.setAttribute('aria-busy', 'true');
      try {
        const catalogMatch = findCatalogMatch(query);
        if (catalogMatch) {
          if (status) status.textContent = '검색 결과로 이동합니다.';
          closeSearch();
          const currentPath = location.pathname.toLowerCase();
          if (catalogMatch.kind === 'keyword' && currentPath.endsWith('/keyword.html')) {
            window.dispatchEvent(new CustomEvent('got:select-keyword', { detail: { name: catalogMatch.name } }));
            searchTrigger.focus({ preventScroll: true });
          } else if (catalogMatch.kind === 'product' && currentPath.endsWith('/product.html')) {
            window.dispatchEvent(new CustomEvent('got:select-product', { detail: { index: catalogMatch.index } }));
            searchTrigger.focus({ preventScroll: true });
          } else if ((catalogMatch.kind === 'stay' || catalogMatch.kind === 'promotion') && document.querySelector('.page-home')) {
            const target = document.querySelector(catalogMatch.kind === 'stay' ? '#stay' : '#promotion');
            if (target) {
              const hash = `#${target.id}`;
              history.replaceState(null, '', `${location.pathname}${location.search}${hash}`);
              target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
            }
          } else {
            location.href = new URL(catalogMatch.href, location.href).href;
          }
          return;
        }
        const currentMatch = findSearchMatch(document, query, true);
        if (currentMatch) {
          if (status) status.textContent = '검색 결과로 이동합니다.';
          closeSearch();
          currentMatch.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'center' });
          return;
        }
        for (const page of ['index.html', 'keyword.html', 'product.html']) {
          if (location.pathname.toLowerCase().endsWith('/' + page)) continue;
          try {
            const response = await fetch(new URL(page, location.href), { credentials: 'same-origin' });
            if (!response.ok) continue;
            const markup = await response.text();
            const remoteDocument = new DOMParser().parseFromString(markup, 'text/html');
            const match = findSearchMatch(remoteDocument, query);
            if (!match) continue;
            if (status) status.textContent = '검색 결과로 이동합니다.';
            location.href = new URL(resultHref(match, page, remoteDocument), location.href).href;
            return;
          } catch {}
        }
        if (status) status.textContent = '일치하는 내용을 찾지 못했어요.';
      } finally {
        searchPanel.removeAttribute('aria-busy');
      }
    });
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('.header-search,#cartTrigger,.menu-icon');
    if ((target?.matches('.header-search,#cartTrigger')) && toggle?.getAttribute('aria-expanded') === 'true') toggle.click();
    if (searchPanel && !searchPanel.hidden && !searchPanel.contains(event.target) && !searchTrigger?.contains(event.target)) closeSearch();
    if (target?.matches('.header-search') && searchTrigger?.getAttribute('aria-expanded') === 'true') closeCart();
    if (target?.matches('#cartTrigger') && cartTrigger?.getAttribute('aria-expanded') === 'true') {
      closeSearch();
      requestAnimationFrame(() => cartPanel?.querySelector('#closeCart')?.focus({ preventScroll: true }));
    }
    if (target?.matches('#closeCart,#continueShopping') && cartTrigger) cartTrigger.focus({ preventScroll: true });
    if (target?.matches('.menu-icon') && toggle?.getAttribute('aria-expanded') === 'true') { closeSearch(); closeCart(); }
    if (target?.matches('.header-search') && !searchPanel?.hidden && toggle?.getAttribute('aria-expanded') !== 'true') searchInput?.focus();
  });
  [searchPanel, cartPanel].filter(Boolean).forEach(panel => {
    const syncInert = () => { panel.inert = panel.hidden || !panel.classList.contains('is-open'); };
    syncInert();
    new MutationObserver(syncInert).observe(panel, { attributes: true, attributeFilter: ['hidden', 'class'] });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || searchPanel?.hidden) return;
    closeSearch();
    searchTrigger?.focus();
  });

  if (header && toggle && drawer) {
    const closeMenu = ({ restoreFocus = true, restoreScroll = true } = {}) => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      header.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', '메뉴 열기');
      drawer.setAttribute('aria-hidden', 'true'); drawer.inert = true; body.classList.remove('side-menu-open');
      body.style.position = bodyPosition; body.style.top = bodyTop; body.style.width = bodyWidth; body.style.overflow = bodyOverflow;
      document.documentElement.style.scrollbarGutter = rootScrollbarGutter;
      menuScrollLocked = false;
      if (restoreScroll) window.scrollTo({ top: savedScrollY, behavior: 'auto' });
      updateHeader(savedScrollY);
      if (restoreFocus && focusBeforeOpen?.isConnected) focusBeforeOpen.focus({ preventScroll: true });
    };
    const openMenu = () => {
      focusBeforeOpen = document.activeElement; savedScrollY = window.scrollY;
      const root = document.documentElement;
      bodyPosition = body.style.position; bodyTop = body.style.top; bodyWidth = body.style.width; bodyOverflow = body.style.overflow;
      rootScrollbarGutter = root.style.scrollbarGutter;
      const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);
      if (scrollbarWidth > 0) root.style.scrollbarGutter = 'stable';
      const lockedWidth = root.clientWidth;
      body.style.position = 'fixed'; body.style.top = '-' + savedScrollY + 'px'; body.style.width = `${lockedWidth}px`; body.style.overflow = 'hidden';
      menuScrollLocked = true;
      body.classList.add('side-menu-open'); header.classList.add('menu-open');
      updateHeader(savedScrollY);
      toggle.setAttribute('aria-expanded', 'true'); toggle.setAttribute('aria-label', '메뉴 닫기'); drawer.inert = false; drawer.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => drawer.querySelector('a')?.focus({ preventScroll: true }));
    };
    toggle.addEventListener('click', () => toggle.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu());
    backdrop?.addEventListener('click', () => closeMenu());
    drawer.querySelectorAll('a,[data-side-menu-close]').forEach(item => item.addEventListener('click', () => closeMenu({ restoreFocus: false, restoreScroll: false })));
    document.addEventListener('keydown', event => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return; }
      if (event.key !== 'Tab') return;
      const focusables = [...drawer.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(item => !item.hidden);
      if (!focusables.length) { event.preventDefault(); return; }
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', () => {
      if (menuScrollLocked) body.style.width = `${document.documentElement.clientWidth}px`;
      updateHeader(menuScrollLocked ? savedScrollY : window.scrollY);
    }, { passive: true });
  }

  const cursor = document.querySelector('.custom-cursor');
  if (cursor && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    body.classList.add('has-custom-cursor');
    const interactive = 'a,button,[role="button"],input,select,textarea,.tab-image,.stay-image img,.product-card img,.feature-image-frame,.recommend-image,.product-index,.gallery-main img,.exhibition-card';
    window.addEventListener('pointermove', event => {
      if (event.target.closest('input,textarea,[contenteditable]:not([contenteditable="false"])')) {
        cursor.classList.remove('is-visible', 'is-hover', 'is-down');
        return;
      }
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
      cursor.classList.add('is-visible');
      cursor.classList.toggle('is-hover', Boolean(event.target.closest(interactive)));
    }, { passive: true });
    window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
    window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
    window.addEventListener('pointerleave', () => cursor.classList.remove('is-visible', 'is-hover', 'is-down'));
  }

  document.querySelector('.footer-back-to-top')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' }));
})();
