(() => {
  const products = window.GOT_SEARCH_DATA.products;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const money = value => `${Number(value).toLocaleString('ko-KR')}원`;
  const params = new URLSearchParams(location.search);
  const requested = Number(params.get('item'));
  let selected = Number.isInteger(requested) && requested >= 0 && requested < products.length ? requested : 0;
  let quantity = 1;
  let imageRequest = 0;
  const index = $('#productIndex'), productGrid = $('#productGrid'), viewport = $('#exhibitionViewport');
  const progress = $('#exhibitionProgress'), progressBar = $('#exhibitionProgressBar');
  const select = $('#productSelect'), selectWrap = $('.product-select-wrap'), selectTrigger = $('#productSelectTrigger'), selectList = $('#productSelectList'), orderSummary = $('#orderSummary');
  const getCart = () => { try { return JSON.parse(localStorage.getItem('got-cart') || '{}'); } catch { return {}; } };

  function renderIndexes() {
    index.innerHTML = products.map((item, i) => `<button type="button" data-product-index="${i}" aria-label="${String(i + 1).padStart(2, '0')} ${item.name} 선택" aria-current="${i === selected}"${i === selected ? ' class="active"' : ''}><img src="assets/${item.image}" alt=""${i ? ' loading="lazy" decoding="async"' : ''}></button>`).join('');
  }
  function renderOptions() {
    selectList.innerHTML = products.map((item, i) => `<button class="product-select-option" type="button" role="option" aria-selected="${i === selected}" data-index="${i}"><span>${item.name}</span><span class="product-select-option-price">${money(item.price)}</span></button>`).join('');
  }
  function renderExhibition() {
    productGrid.innerHTML = products.map((item, i) => `<article class="exhibition-card"><button class="exhibition-card-image" type="button" data-product-select="${i}" aria-label="${item.name} 선택"><img src="assets/${item.image}" alt="GOT ${item.name}"${i < 2 ? ' loading="eager"' : ' loading="lazy"'} decoding="async"></button><div class="exhibition-card-info"><h3 class="exhibition-card-title"><span class="exhibition-card-number">0${i + 1}</span>${item.name}</h3><span class="exhibition-card-category">${item.category}</span><span class="exhibition-card-price">${money(item.price)}</span><button class="exhibition-card-select" type="button" data-product-select="${i}" aria-label="${item.name} 선택 후 상품 정보 보기"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></button></div></article>`).join('');
  }
  function updateOrderTotal() { $('#quantity').textContent = String(quantity); $('#totalPrice').textContent = money(products[selected].price * quantity); }
  function renderProduct(indexValue) {
    selected = (indexValue + products.length) % products.length;
    const item = products[selected], image = $('#mainProductImage'), nextSrc = `assets/${item.image}`, preload = new Image(), request = ++imageRequest;
    image.style.opacity = '.35';
    preload.onload = () => { if (request !== imageRequest) return; image.src = nextSrc; image.alt = `GOT ${item.name}`; image.style.opacity = '1'; };
    preload.onerror = () => { if (request !== imageRequest) return; image.src = nextSrc; image.alt = `GOT ${item.name}`; image.style.opacity = '1'; };
    preload.src = nextSrc;
    $('#productCode').textContent = `OBJECT 0${selected + 1} · ${item.category}`;
    $('#productName').textContent = item.name; $('#productTagline').textContent = item.tagline; $('#productDescription').textContent = item.description;
    $('#productPrice').textContent = money(item.price); $('#selectedProductName').textContent = item.name; $('#selectedProductPrice').textContent = money(item.price);
    $('#galleryCount').textContent = `0${selected + 1} / 0${products.length}`; select.value = String(selected);
    $$('.product-index [data-product-index]').forEach(button => { const active = Number(button.dataset.productIndex) === selected; button.classList.toggle('active', active); button.setAttribute('aria-current', String(active)); });
    $$('.product-select-option').forEach((option, i) => option.setAttribute('aria-selected', String(i === selected)));
    updateOrderTotal();
  }
  window.addEventListener('got:select-product', event => {
    const indexValue = Number(event.detail?.index);
    if (!Number.isInteger(indexValue) || indexValue < 0 || indexValue >= products.length) return;
    renderProduct(indexValue);
    $('#order').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  });
  function setQuantity(value) { quantity = Math.max(1, Math.min(20, value)); updateOrderTotal(); }
  function closeSelectList() { selectList.hidden = true; selectWrap.classList.remove('is-open'); selectTrigger.setAttribute('aria-expanded', 'false'); }
  function toggleSelectList() { const open = selectList.hidden; selectList.hidden = !open; selectWrap.classList.toggle('is-open', open); selectTrigger.setAttribute('aria-expanded', String(open)); }
  function renderCart() {
    const items = Object.entries(getCart()).filter(([, item]) => item && Number(item.quantity) > 0);
    const count = items.reduce((sum, [, item]) => sum + Number(item.quantity), 0), total = items.reduce((sum, [, item]) => sum + Number(item.price || 0) * Number(item.quantity), 0);
    $('#cartPanelCount').textContent = String(count).padStart(2, '0') + (count === 1 ? ' ITEM' : ' ITEMS'); $('#cartPanelTotal').textContent = `${total.toLocaleString('ko-KR')}\uC6D0`;
    const list = $('#cartPanelItems'); list.replaceChildren();
    if (!items.length) { const empty = document.createElement('p'); empty.className = 'cart-empty'; empty.textContent = '\uC7A5\uBC14\uAD6C\uB2C8\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.'; list.append(empty); return; }
    items.forEach(([cartKey, item]) => {
      const row = document.createElement('article'); row.className = 'cart-panel-row';
      row.dataset.cartKey = cartKey;
      const image = document.createElement('img'); image.src = `assets/${item.image}`; image.alt = '';
      const info = document.createElement('div'); info.className = 'cart-item-info'; const name = document.createElement('div'); name.className = 'cart-item-name'; name.textContent = item.name;
      const meta = document.createElement('div'); meta.className = 'cart-item-meta'; meta.textContent = `${Number(item.price).toLocaleString('ko-KR')}\uC6D0`; info.append(name, meta);
      const quantityControl = document.createElement('div'); quantityControl.className = 'cart-quantity-control'; quantityControl.setAttribute('role', 'group'); quantityControl.setAttribute('aria-label', `${item.name} 수량`); quantityControl.innerHTML = '<button type="button" data-cart-quantity="-1" aria-label="수량 줄이기">−</button><span class="cart-item-quantity" aria-live="polite"></span><button type="button" data-cart-quantity="1" aria-label="수량 늘리기">+</button>'; quantityControl.querySelector('.cart-item-quantity').textContent = String(item.quantity); quantityControl.querySelector('[data-cart-quantity="-1"]').disabled = Number(item.quantity) <= 1;
      const price = document.createElement('strong'); price.className = 'cart-item-price'; price.textContent = `${(Number(item.price) * Number(item.quantity)).toLocaleString('ko-KR')}\uC6D0`;
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'cart-remove'; remove.dataset.cartKey = cartKey; remove.dataset.cartRemove = item.name; remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'; remove.setAttribute('aria-label', `${item.name} 삭제`);
      row.append(image, info, quantityControl, price, remove); list.append(row);
    });
  }
  function updateCartBadge() { const count = Object.values(getCart()).reduce((sum, item) => sum + Number(item?.quantity || 0), 0); const badge = $('.cart-count'); badge.textContent = String(count); badge.classList.toggle('visible', count > 0); renderCart(); }
  function openCart() { const panel = $('#cartPanel'); panel.hidden = false; renderCart(); requestAnimationFrame(() => panel.classList.add('is-open')); $('#cartTrigger').setAttribute('aria-expanded', 'true'); }
  function closeCart() { const panel = $('#cartPanel'); panel.classList.remove('is-open'); $('#cartTrigger').setAttribute('aria-expanded', 'false'); window.setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 240); }
  function notify(message) { const toast = $('#toast'); toast.textContent = message; toast.classList.add('show'); window.setTimeout(() => toast.classList.remove('show'), 2200); }
  function updateProgress() {
    const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const previous = $('[data-exhibition-step="-1"]'), next = $('[data-exhibition-step="1"]');
    if (previous) previous.disabled = viewport.scrollLeft <= 1 || max <= 1;
    if (next) next.disabled = viewport.scrollLeft >= max - 1 || max <= 1;
    if (max <= 1) { progress.hidden = true; progressBar.style.width = '100%'; progressBar.style.transform = 'none'; progress.setAttribute('aria-valuenow', '0'); return; }
    progress.hidden = false;
    const ratio = viewport.clientWidth / viewport.scrollWidth, travel = 1 - ratio, position = travel ? (viewport.scrollLeft / max) * travel : 0;
    progressBar.style.width = `${ratio * 100}%`; progressBar.style.transform = `translateX(${position * 100 / ratio}%)`;
    progress.setAttribute('aria-valuenow', String(Math.round((viewport.scrollLeft / max) * 100)));
  }
  function scrollExhibition(direction) { const card = $('.exhibition-card'); if (!card) return; const gap = parseFloat(getComputedStyle(productGrid).columnGap) || 0; viewport.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  function chooseFromExhibition(event) {
    const target = event.target.closest('[data-product-select]'); if (!target) return;
    if (viewport.dataset.dragged === 'true') { event.preventDefault(); event.stopPropagation(); return; }
    renderProduct(Number(target.dataset.productSelect)); $('#order').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }
  function installMouseDrag() {
    let startX = 0, startScroll = 0, dragging = false, moved = false;
    viewport.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse' || event.button !== 0) return; startX = event.clientX; startScroll = viewport.scrollLeft; dragging = true; moved = false; });
    viewport.addEventListener('pointermove', event => { if (!dragging) return; const delta = event.clientX - startX; if (!moved && Math.abs(delta) > 7) { moved = true; viewport.classList.add('is-dragging'); viewport.dataset.dragged = 'true'; } if (moved) { event.preventDefault(); viewport.scrollLeft = startScroll - delta; } });
    const end = () => { if (!dragging) return; dragging = false; viewport.classList.remove('is-dragging'); if (moved) window.setTimeout(() => { viewport.dataset.dragged = 'false'; }, 0); };
    viewport.addEventListener('pointerup', end); viewport.addEventListener('pointercancel', end); viewport.addEventListener('pointerleave', end);
    viewport.addEventListener('click', event => { if (viewport.dataset.dragged === 'true') { event.preventDefault(); event.stopImmediatePropagation(); viewport.dataset.dragged = 'false'; } }, true);
  }

  renderIndexes(); renderOptions(); renderExhibition(); renderProduct(selected); updateCartBadge(); updateProgress();
  selectTrigger.addEventListener('click', toggleSelectList);
  selectTrigger.addEventListener('keydown', event => { if (event.key === 'ArrowDown') { event.preventDefault(); if (selectList.hidden) toggleSelectList(); $('.product-select-option', selectList)?.focus(); } else if (event.key === 'Escape') closeSelectList(); });
  selectList.addEventListener('click', event => { const option = event.target.closest('.product-select-option'); if (!option) return; renderProduct(Number(option.dataset.index)); closeSelectList(); selectTrigger.focus(); });
  selectList.addEventListener('keydown', event => { const options = $$('.product-select-option', selectList), current = options.indexOf(document.activeElement); if (event.key === 'Escape') { closeSelectList(); selectTrigger.focus(); } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); options[(current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length]?.focus(); } else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); document.activeElement.click(); } });
  document.addEventListener('click', event => { if (!selectWrap.contains(event.target)) closeSelectList(); });
  select.addEventListener('change', () => renderProduct(Number(select.value)));
  index.addEventListener('click', event => { const button = event.target.closest('[data-product-index]'); if (button) renderProduct(Number(button.dataset.productIndex)); });
  $$('[data-product-step]').forEach(button => button.addEventListener('click', () => renderProduct(selected + Number(button.dataset.productStep))));
  $('#quantityMinus').addEventListener('click', () => setQuantity(quantity - 1)); $('#quantityPlus').addEventListener('click', () => setQuantity(quantity + 1));
  $('#addToCart').addEventListener('click', () => { const cart = getCart(), item = products[selected]; cart[item.name] = { name: item.name, price: item.price, quantity: Number(cart[item.name]?.quantity || 0) + quantity, image: item.image }; localStorage.setItem('got-cart', JSON.stringify(cart)); updateCartBadge(); notify(`${item.name} 상품을 장바구니에 담았습니다.`); });
  $('#orderNow').addEventListener('click', () => { const item = products[selected], total = item.price * quantity; $('#summaryName').textContent = `${item.name} · ${quantity}개`; $('#summaryPrice').textContent = money(total); $('#summaryTotal').textContent = money(total); orderSummary.hidden = false; orderSummary.classList.add('show'); });
  $('#closeSummary').addEventListener('click', () => { orderSummary.classList.remove('show'); orderSummary.hidden = true; });
  $('#cartTrigger').addEventListener('click', () => $('#cartPanel').hidden ? openCart() : closeCart()); $('#closeCart').addEventListener('click', closeCart); $('#continueShopping').addEventListener('click', closeCart);
  $('#cartPanelItems').addEventListener('click', event => { const button = event.target.closest('[data-cart-remove]'); if (!button) return; const cart = getCart(); delete cart[button.dataset.cartKey || button.dataset.cartRemove]; localStorage.setItem('got-cart', JSON.stringify(cart)); updateCartBadge(); });
  document.addEventListener('click', event => { const panel = $('#cartPanel'); if (!panel.hidden && !panel.contains(event.target) && !$('#cartTrigger').contains(event.target)) closeCart(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { if (!selectList.hidden) closeSelectList(); if (!$('#cartPanel').hidden) closeCart(); if (!orderSummary.hidden) { orderSummary.hidden = true; orderSummary.classList.remove('show'); } } });
  window.addEventListener('storage', event => { if (event.key === 'got-cart') updateCartBadge(); });
  productGrid.addEventListener('click', chooseFromExhibition);
  $$('[data-exhibition-step]').forEach(button => button.addEventListener('click', () => scrollExhibition(Number(button.dataset.exhibitionStep))));
  viewport.addEventListener('keydown', event => { if (event.key === 'ArrowRight') { event.preventDefault(); scrollExhibition(1); } else if (event.key === 'ArrowLeft') { event.preventDefault(); scrollExhibition(-1); } });
  viewport.addEventListener('scroll', () => requestAnimationFrame(updateProgress), { passive: true }); window.addEventListener('resize', updateProgress, { passive: true }); installMouseDrag();
})();
