(() => {
  const section = document.querySelector('#stay');
  const viewport = section?.querySelector('.stay-window');
  const track = section?.querySelector('.stay-track');
  const cards = track ? [...track.querySelectorAll('.stay-card')] : [];
  const previous = section?.querySelector('#stayPrev');
  const next = section?.querySelector('#stayNext');
  const currentLabel = section?.querySelector('#stayCurrent');
  const totalLabel = section?.querySelector('#stayTotal');
  const progressFill = section?.querySelector('.stay-progress-fill');
  if (!section || !viewport || !track || !cards.length || !previous || !next || !currentLabel || !totalLabel || !progressFill) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let snapOffsets = [0];
  let activeSnap = 0;
  let requestedSnap = 0;
  let scrollFrame = 0;
  let resizeFrame = 0;
  let settleTimer = 0;

  function measureSnaps() {
    const viewportWidth = viewport.clientWidth;
    const maxOffset = Math.max(0, viewport.scrollWidth - viewportWidth);
    const firstCardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const cardsPerView = Math.max(1, Math.floor((viewportWidth + gap + 1) / (firstCardWidth + gap)));
    const viewportLeft = viewport.getBoundingClientRect().left;
    const starts = cards.map(card => card.getBoundingClientRect().left - viewportLeft + viewport.scrollLeft);
    const offsets = [0];

    for (let index = cardsPerView; index < starts.length; index += cardsPerView) {
      const start = Math.min(starts[index], maxOffset);
      if (start > offsets[offsets.length - 1] + 1) offsets.push(start);
    }
    if (maxOffset > offsets[offsets.length - 1] + 1) offsets.push(maxOffset);
    snapOffsets = offsets;
    return maxOffset;
  }

  function nearestSnap() {
    let index = 0;
    let distance = Infinity;
    snapOffsets.forEach((offset, candidate) => {
      const nextDistance = Math.abs(offset - viewport.scrollLeft);
      if (nextDistance < distance) {
        index = candidate;
        distance = nextDistance;
      }
    });
    return index;
  }

  function renderControls() {
    const index = nearestSnap();
    activeSnap = index;
    const total = Math.max(1, snapOffsets.length);
    if (currentLabel.textContent !== String(index + 1).padStart(2, '0')) {
      currentLabel.textContent = String(index + 1).padStart(2, '0');
    }
    if (totalLabel.textContent !== String(total).padStart(2, '0')) {
      totalLabel.textContent = String(total).padStart(2, '0');
    }
    previous.disabled = requestedSnap === 0;
    next.disabled = requestedSnap >= total - 1;
    progressFill.style.transform = `scaleX(${total > 1 ? index / (total - 1) : 0})`;
  }

  function refresh() {
    const maxOffset = measureSnaps();
    if (viewport.scrollLeft > maxOffset) viewport.scrollLeft = maxOffset;
    requestedSnap = nearestSnap();
    renderControls();
  }

  function goTo(index) {
    const target = Math.max(0, Math.min(snapOffsets.length - 1, index));
    requestedSnap = target;
    renderControls();
    viewport.scrollTo({ left: snapOffsets[target] || 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }

  function finishScroll() {
    window.clearTimeout(settleTimer);
    requestedSnap = nearestSnap();
    renderControls();
  }

  previous.addEventListener('click', () => goTo(requestedSnap - 1));
  next.addEventListener('click', () => goTo(requestedSnap + 1));
  viewport.addEventListener('scroll', () => {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(finishScroll, 160);
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      renderControls();
    });
  }, { passive: true });
  viewport.addEventListener('scrollend', finishScroll);
  viewport.addEventListener('pointerdown', () => { requestedSnap = nearestSnap(); }, { passive: true });
  viewport.addEventListener('touchstart', () => { requestedSnap = nearestSnap(); }, { passive: true });
  viewport.addEventListener('wheel', event => {
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) requestedSnap = nearestSnap();
  }, { passive: true });
  viewport.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(activeSnap + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(activeSnap - 1);
    }
  });
  window.addEventListener('resize', () => {
    if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(() => {
      resizeFrame = 0;
      refresh();
    });
  }, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(refresh);
    observer.observe(viewport);
    observer.observe(cards[0]);
  }
  reducedMotion.addEventListener?.('change', renderControls);
  refresh();
})();
