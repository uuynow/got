(() => {
  const section = document.querySelector('#promotion');
  if (!section) return;

  const slides = window.GOT_SEARCH_DATA.promotions;
  const layers = [...section.querySelectorAll('.promo-media-layer')];
  const event = section.querySelector('.promo-event');
  const period = section.querySelector('#promoPeriod');
  const title = section.querySelector('#promoEventTitle');
  const benefit = section.querySelector('#promoEventBenefit');
  const currentLabel = section.querySelector('#promoCurrent');
  const totalLabel = section.querySelector('#promoTotal');
  const progress = section.querySelector('.promo-progress-fill');
  const previous = section.querySelector('#promoPrev');
  const next = section.querySelector('#promoNext');
  const toggle = section.querySelector('#promoToggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!layers.length || !event || !period || !title || !benefit || !progress || !previous || !next || !toggle) return;

  let index = 0;
  let activeLayer = 0;
  let timer = 0;
  let busy = false;
  let queuedIndex = null;
  let userPaused = reducedMotion.matches;
  const duration = 6000;
  totalLabel.textContent = String(slides.length).padStart(2, '0');

  const setProgress = (running) => {
    progress.classList.remove('is-running');
    progress.style.animationDuration = `${duration}ms`;
    if (running) {
      void progress.offsetWidth;
      progress.classList.add('is-running');
    }
  };

  const canPlay = () => !userPaused && !document.hidden && !section.matches(':hover') && (!section.contains(document.activeElement) || document.activeElement === toggle) && !reducedMotion.matches;

  const stop = () => {
    window.clearTimeout(timer);
    timer = 0;
    setProgress(false);
  };

  const schedule = () => {
    stop();
    if (!canPlay()) return;
    setProgress(true);
    timer = window.setTimeout(() => change(index + 1), duration);
  };

  const syncToggle = () => {
    const playing = !userPaused;
    toggle.setAttribute('aria-pressed', String(userPaused));
    toggle.setAttribute('aria-label', reducedMotion.matches ? '자동 전환은 감소된 모션 설정으로 일시 정지됨' : playing ? '자동 전환 일시 정지' : '자동 전환 재생');
    toggle.querySelector('span').textContent = playing ? 'Ⅱ' : '▶';
  };

  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    section.classList.add('promo-motion-ready');
    const reveal = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        section.classList.add('is-in-view');
        reveal.disconnect();
      }
    }, { threshold: 0.12 });
    reveal.observe(section);
  }

  const updateEvent = (slide) => {
    event.classList.add('is-changing');
    window.setTimeout(() => {
      period.textContent = slide.date;
      title.textContent = slide.headline;
      benefit.textContent = slide.benefit;
      currentLabel.textContent = String(index + 1).padStart(2, '0');
      event.classList.remove('is-changing');
    }, reducedMotion.matches ? 0 : 180);
  };

  const change = (nextIndex) => {
    if (busy) return;
    busy = true;
    stop();
    const targetIndex = (nextIndex + slides.length) % slides.length;
    const slide = slides[targetIndex];
    const image = new Image();
    image.src = `assets/${slide.image}`;
    image.onload = async () => {
      try {
        if (typeof image.decode === 'function') await image.decode();
      } catch {}
      const incomingIndex = 1 - activeLayer;
      const incoming = layers[incomingIndex];
      let incomingImage = incoming.querySelector('img');
      if (!incomingImage) {
        incomingImage = document.createElement('img');
        incomingImage.alt = '';
        incomingImage.loading = 'eager';
        incoming.append(incomingImage);
      }
      incomingImage.src = image.src;
      incomingImage.alt = slide.alt;
      incomingImage.style.objectPosition = slide.position;
      incomingImage.classList.toggle('promo-image--edge-crop', targetIndex === 4);
      try {
        if (typeof incomingImage.decode === 'function') await incomingImage.decode();
      } catch {}
      incoming.setAttribute('aria-hidden', 'false');
      const outgoing = layers[activeLayer];
      outgoing.setAttribute('aria-hidden', 'true');
      requestAnimationFrame(() => {
        incoming.classList.add('is-active');
        outgoing.classList.remove('is-active');
      });
      activeLayer = incomingIndex;
      index = targetIndex;
      updateEvent(slide);
      busy = false;
      if (queuedIndex !== null) {
        const queued = queuedIndex;
        queuedIndex = null;
        change(queued);
      } else schedule();
    };
    image.onerror = () => {
      busy = false;
      if (queuedIndex !== null) {
        const queued = queuedIndex;
        queuedIndex = null;
        change(queued);
      } else schedule();
    };
  };

  const requestStep = (step) => {
    if (busy) {
      queuedIndex = ((queuedIndex ?? index) + step + slides.length) % slides.length;
      return;
    }
    change(index + step);
  };

  previous.addEventListener('click', () => requestStep(-1));
  next.addEventListener('click', () => requestStep(1));
  toggle.addEventListener('click', () => {
    if (reducedMotion.matches) return;
    userPaused = !userPaused;
    syncToggle();
    schedule();
  });
  section.addEventListener('pointerenter', stop);
  section.addEventListener('pointerleave', schedule);
  section.addEventListener('focusin', stop);
  section.addEventListener('focusout', () => window.setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener?.('change', () => {
    if (reducedMotion.matches) userPaused = true;
    syncToggle();
    schedule();
  });
  section.addEventListener('keydown', (event) => {
    if (event.target.closest('a,button')) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); requestStep(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); requestStep(1); }
  });

  syncToggle();
  schedule();
})();
