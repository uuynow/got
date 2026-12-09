(() => {
  const panel = document.querySelector('#cartPanel');
  const trigger = document.querySelector('#cartTrigger');
  if (!panel || !trigger) return;

  const countLabel = document.querySelector('#cartPanelCount');
  const totalLabel = document.querySelector('#cartPanelTotal');
  const itemsList = document.querySelector('#cartPanelItems');
  const money = value => Number(value || 0).toLocaleString('ko-KR') + '\uC6D0';
  const readCart = () => {
    try { return JSON.parse(localStorage.getItem('got-cart') || '{}'); }
    catch { return {}; }
  };
  const writeCart = cart => localStorage.setItem('got-cart', JSON.stringify(cart));

  function renderCart() {
    const items = Object.entries(readCart()).filter(([, item]) => item && Number(item.quantity) > 0);
    const count = items.reduce((sum, [, item]) => sum + Number(item.quantity), 0);
    const total = items.reduce((sum, [, item]) => sum + Number(item.price || 0) * Number(item.quantity), 0);
    countLabel.textContent = String(count).padStart(2, '0') + (count === 1 ? ' ITEM' : ' ITEMS');
    totalLabel.textContent = money(total);
    itemsList.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'cart-empty';
      empty.textContent = '\uC7A5\uBC14\uAD6C\uB2C8\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4.';
      itemsList.append(empty);
      return;
    }
    items.forEach(([cartKey, item]) => {
      const row = document.createElement('article');
      row.className = 'cart-panel-row';
      row.dataset.cartKey = cartKey;
      const image = document.createElement('img');
      image.src = 'assets/' + item.image;
      image.alt = '';
      const info = document.createElement('div');
      info.className = 'cart-item-info';
      const name = document.createElement('div');
      name.className = 'cart-item-name';
      name.textContent = item.name;
      const meta = document.createElement('div');
      meta.className = 'cart-item-meta';
      meta.textContent = money(item.price);
      info.append(name, meta);
      const quantity = document.createElement('div');
      quantity.className = 'cart-quantity-control';
      quantity.setAttribute('role', 'group');
      quantity.setAttribute('aria-label', item.name + ' 수량');
      quantity.innerHTML = '<button type="button" data-cart-quantity="-1" aria-label="수량 줄이기">−</button><span class="cart-item-quantity" aria-live="polite"></span><button type="button" data-cart-quantity="1" aria-label="수량 늘리기">+</button>';
      quantity.querySelector('.cart-item-quantity').textContent = String(item.quantity);
      quantity.querySelector('[data-cart-quantity="-1"]').disabled = Number(item.quantity) <= 1;
      const price = document.createElement('strong');
      price.className = 'cart-item-price';
      price.textContent = money(Number(item.price || 0) * Number(item.quantity));
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'cart-remove';
      remove.dataset.cartKey = cartKey;
      remove.dataset.cartRemove = item.name;
      remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
      remove.setAttribute('aria-label', item.name + ' 삭제');
      row.append(image, info, quantity, price, remove);
      itemsList.append(row);
    });
  }

  function updateBadge() {
    const count = Object.values(readCart()).reduce((sum, item) => sum + Number(item?.quantity || 0), 0);
    const badge = document.querySelector('.cart-count');
    badge.textContent = count;
    badge.classList.toggle('visible', count > 0);
    renderCart();
  }
  function openCart() {
    panel.hidden = false;
    renderCart();
    requestAnimationFrame(() => panel.classList.add('is-open'));
    trigger.setAttribute('aria-expanded', 'true');
  }
  function closeCart() {
    panel.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    window.setTimeout(() => { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 240);
  }

  trigger.addEventListener('click', () => panel.hidden ? openCart() : closeCart());
  document.querySelector('#closeCart').addEventListener('click', closeCart);
  document.querySelector('#continueShopping').addEventListener('click', closeCart);
  panel.addEventListener('click', event => {
    const remove = event.target.closest('[data-cart-remove]');
    if (!remove) return;
    const cart = readCart();
    delete cart[remove.dataset.cartKey || remove.dataset.cartRemove];
    writeCart(cart);
    updateBadge();
  });
  document.addEventListener('click', event => {
    if (!panel.hidden && !panel.contains(event.target) && !trigger.contains(event.target)) closeCart();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { closeCart(); trigger.focus(); }
  });
  window.addEventListener('storage', event => { if (event.key === 'got-cart') updateBadge(); });
  updateBadge();
})();
