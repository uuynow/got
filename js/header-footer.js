(() => {
  const header = document.querySelector('.topbar');
  const toggle = header?.querySelector('.menu-icon');
  const drawer = document.querySelector('#sideMenu');
  const backdrop = document.querySelector('.side-menu-backdrop');
  const body = document.body;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let savedScrollY = 0;
  let menuScrollLocked = false;
  let savedHeaderScrolled = false;
  let focusBeforeOpen = null;
  let rootOverflow = { value: '', priority: '' };
  let bodyPaddingRight = { value: '', priority: '' };
  const syncHeaderGeometry = () => {
    if (!header) return;
    const headerBottom = Math.max(0, header.getBoundingClientRect().bottom);
    const headerOffset = `${headerBottom}px`;
    header.style.setProperty('--site-header-height', headerOffset);
    document.documentElement.style.setProperty('--site-header-height', headerOffset);
  };
  const updateHeader = (scrollPosition = window.scrollY) => {
    const effectiveScrollY = menuScrollLocked ? savedScrollY : scrollPosition;
    const shouldBeScrolled = menuScrollLocked
      ? savedHeaderScrolled
      : window.innerWidth >= 768 && effectiveScrollY > 24;
    header?.classList.toggle('is-scrolled', shouldBeScrolled);
    syncHeaderGeometry();
  };
  updateHeader();
  if (header && 'ResizeObserver' in window) new ResizeObserver(syncHeaderGeometry).observe(header);
  header?.addEventListener('transitionend', syncHeaderGeometry);
  window.addEventListener('scroll', () => updateHeader(window.scrollY), { passive: true });
  window.addEventListener('resize', () => {
    if (menuScrollLocked) savedHeaderScrolled = window.innerWidth >= 768 && savedScrollY > 24;
    updateHeader(menuScrollLocked ? savedScrollY : window.scrollY);
  }, { passive: true });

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
  cartPanel?.addEventListener('click', event => {
    const button = event.target.closest('[data-cart-quantity]');
    if (!button) return;
    const row = button.closest('.cart-panel-row');
    const cartKey = row?.dataset.cartKey;
    if (!cartKey) return;
    let cart = {};
    try { cart = JSON.parse(localStorage.getItem('got-cart') || '{}'); } catch {}
    if (!cart || typeof cart !== 'object' || Array.isArray(cart) || !Object.prototype.hasOwnProperty.call(cart, cartKey)) return;
    const item = cart[cartKey];
    if (!item || typeof item !== 'object') return;
    const currentQuantity = Math.max(1, Number(item.quantity) || 1);
    const nextQuantity = Math.max(1, currentQuantity + Number(button.dataset.cartQuantity));
    if (nextQuantity === currentQuantity) return;
    item.quantity = nextQuantity;
    localStorage.setItem('got-cart', JSON.stringify(cart));

    row.querySelector('.cart-item-quantity').textContent = String(nextQuantity);
    const minus = row.querySelector('[data-cart-quantity="-1"]');
    if (minus) minus.disabled = nextQuantity <= 1;
    const price = Number(item.price) || 0;
    row.querySelector('.cart-item-price').textContent = `${(price * nextQuantity).toLocaleString('ko-KR')}원`;

    const items = Object.values(cart).filter(entry => entry && Number(entry.quantity) > 0);
    const itemCount = items.reduce((sum, entry) => sum + Number(entry.quantity), 0);
    const total = items.reduce((sum, entry) => sum + (Number(entry.price) || 0) * Number(entry.quantity), 0);
    document.querySelectorAll('.cart-count').forEach(badge => {
      badge.textContent = String(itemCount);
      badge.classList.toggle('visible', itemCount > 0);
    });
    const panelCount = document.querySelector('#cartPanelCount');
    const panelTotal = document.querySelector('#cartPanelTotal');
    if (panelCount) panelCount.textContent = String(itemCount).padStart(2, '0') + (itemCount === 1 ? ' ITEM' : ' ITEMS');
    if (panelTotal) panelTotal.textContent = `${total.toLocaleString('ko-KR')}원`;
  });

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
      drawer.setAttribute('aria-hidden', 'true'); drawer.inert = true;
      const root = document.documentElement;
      const restoreInlineProperty = (style, property, saved) => {
        if (saved.value) style.setProperty(property, saved.value, saved.priority);
        else style.removeProperty(property);
      };
      restoreInlineProperty(root.style, 'overflow', rootOverflow);
      restoreInlineProperty(body.style, 'padding-right', bodyPaddingRight);
      menuScrollLocked = false;
      updateHeader(window.scrollY);
      if (restoreScroll) {
        const maxScrollY = Math.max(0, root.scrollHeight - window.innerHeight);
        const restoreTargetY = Math.min(savedScrollY, maxScrollY);
        if (Math.abs(window.scrollY - restoreTargetY) > 1) {
          const previousScrollBehavior = root.style.scrollBehavior;
          root.style.scrollBehavior = 'auto';
          window.scrollTo(0, restoreTargetY);
          root.style.scrollBehavior = previousScrollBehavior;
          updateHeader(window.scrollY);
        }
      }
      if (restoreFocus && focusBeforeOpen?.isConnected) focusBeforeOpen.focus({ preventScroll: true });
    };
    const openMenu = () => {
      focusBeforeOpen = document.activeElement; savedScrollY = window.scrollY;
      savedHeaderScrolled = header.classList.contains('is-scrolled');
      menuScrollLocked = true;
      const root = document.documentElement;
      rootOverflow = { value: root.style.getPropertyValue('overflow'), priority: root.style.getPropertyPriority('overflow') };
      const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);
      bodyPaddingRight = { value: body.style.getPropertyValue('padding-right'), priority: body.style.getPropertyPriority('padding-right') };
      const supportsStableGutter = window.CSS?.supports?.('scrollbar-gutter: stable') ?? false;
      if (scrollbarWidth > 0 && !supportsStableGutter) {
        const currentPaddingRight = parseFloat(getComputedStyle(body).paddingRight) || 0;
        body.style.setProperty('padding-right', `${currentPaddingRight + scrollbarWidth}px`);
      }
      root.style.setProperty('overflow', 'hidden');
      header.classList.add('menu-open');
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
