(() => {
  const hero = document.querySelector('#home.hero');
  if (!hero) return;

  const slides = [...hero.querySelectorAll('.hero-slide')];
  const currentLabel = hero.querySelector('.hero-current');
  const totalLabel = hero.querySelector('.hero-total');
  const progress = hero.querySelector('.hero-progress-fill');
  const controls = hero.querySelector('.hero-controls');
  const previous = hero.querySelector('.hero-prev');
  const next = hero.querySelector('.hero-next');
  const autoplay = hero.querySelector('.hero-autoplay');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 6000;

  if (!slides.length || !currentLabel || !totalLabel || !progress || !controls || !previous || !next || !autoplay) return;

  let activeIndex = 0;
  let timer = 0;
  let deadline = 0;
  let remaining = duration;
  let userPaused = false;
  let clockRunning = false;
  let heroVisible = true;
  let switchToken = 0;

  const formatIndex = index => String(index + 1).padStart(2, '0');
  const shouldRun = () => !userPaused && !reduceMotion.matches && !document.hidden && heroVisible;

  function preloadSlide(index) {
    const slide = slides[(index + slides.length) % slides.length];
    const source = slide.dataset.image;
    if (!source || slide.dataset.loaded === 'true') return Promise.resolve();
    if (slide._imagePromise) return slide._imagePromise;

    slide._imagePromise = new Promise(resolve => {
      const image = new Image();
      image.onload = async () => {
        try { if (image.decode) await image.decode(); } catch { /* Loaded image remains usable. */ }
        slide.style.backgroundImage = `url("${source}")`;
        slide.dataset.loaded = 'true';
        resolve();
      };
      image.onerror = () => resolve();
      image.src = source;
    });
    return slide._imagePromise;
  }

  function stopClock(pauseProgress = true) {
    if (clockRunning) remaining = Math.max(0, deadline - performance.now());
    window.clearTimeout(timer);
    timer = 0;
    clockRunning = false;
    if (pauseProgress) controls.classList.add('is-paused');
  }

  function syncClock() {
    if (!shouldRun()) {
      stopClock(true);
      if (reduceMotion.matches) {
        progress.classList.remove('is-running');
        progress.style.transform = 'none';
      }
      return;
    }

    if (clockRunning) return;
    if (remaining <= 0) remaining = duration;
    controls.classList.remove('is-paused');
    clockRunning = true;
    deadline = performance.now() + remaining;
    timer = window.setTimeout(() => {
      clockRunning = false;
      remaining = 0;
      activateSlide(activeIndex + 1).then(changed => { if (changed) startFreshClock(); });
    }, remaining);
  }

  function startFreshClock() {
    remaining = duration;
    progress.classList.remove('is-running');
    progress.style.removeProperty('transform');
    progress.style.setProperty('--hero-duration', `${duration}ms`);
    void progress.offsetWidth;
    if (!reduceMotion.matches) progress.classList.add('is-running');
    syncClock();
  }

  async function activateSlide(index) {
    const nextIndex = (index + slides.length) % slides.length;
    const token = ++switchToken;
    await preloadSlide(nextIndex);
    if (token !== switchToken) return false;

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === nextIndex);
      slide.setAttribute('aria-hidden', String(i !== nextIndex));
    });
    activeIndex = nextIndex;
    currentLabel.textContent = formatIndex(activeIndex);
    preloadSlide(activeIndex + 1);
    return true;
  }

  function changeSlide(index) {
    stopClock(true);
    activateSlide(index).then(changed => { if (changed) startFreshClock(); });
  }

  function setUserPaused(paused) {
    userPaused = paused;
    autoplay.setAttribute('aria-pressed', String(paused));
    autoplay.setAttribute('aria-label', paused ? 'Play automatic slideshow' : 'Pause automatic slideshow');
    syncClock();
  }

  slides.forEach((slide, index) => {
    slide.setAttribute('aria-hidden', String(index !== 0));
  });
  if (slides.length > 1) preloadSlide(1);
  totalLabel.textContent = String(slides.length).padStart(2, '0');
  currentLabel.textContent = formatIndex(0);
  previous.disabled = slides.length < 2;
  next.disabled = slides.length < 2;
  function updateAutoplayAvailability() {
    autoplay.disabled = slides.length < 2 || reduceMotion.matches;
    if (reduceMotion.matches) autoplay.setAttribute('aria-label', 'Automatic slideshow disabled by reduced motion preference');
    else if (slides.length < 2) autoplay.setAttribute('aria-label', 'Slideshow has only one slide');
    else autoplay.setAttribute('aria-label', userPaused ? 'Play automatic slideshow' : 'Pause automatic slideshow');
  }
  updateAutoplayAvailability();

  previous.addEventListener('click', () => changeSlide(activeIndex - 1));
  next.addEventListener('click', () => changeSlide(activeIndex + 1));
  autoplay.addEventListener('click', () => setUserPaused(!userPaused));

  hero.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); changeSlide(activeIndex - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); changeSlide(activeIndex + 1); }
  });
  document.addEventListener('visibilitychange', syncClock);
  if ('IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      syncClock();
    }, { threshold: 0.01 });
    visibilityObserver.observe(hero);
  }
  reduceMotion.addEventListener('change', () => {
    updateAutoplayAvailability();
    if (reduceMotion.matches) {
      stopClock(true);
      progress.classList.remove('is-running');
      progress.style.transform = 'none';
    } else {
      startFreshClock();
    }
  });

  if (!reduceMotion.matches && 'requestAnimationFrame' in window) {
    const entryItems = [...hero.querySelectorAll('.hero-eyebrow, .hero-title-line, .hero-subcopy, .hero-cta')];
    entryItems.forEach(item => item.classList.add('hero-entry-item'));
    hero.classList.add('hero-entry-pending');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      hero.classList.remove('hero-entry-pending');
      hero.classList.add('hero-entry-visible');
    }));
  }

  startFreshClock();
})();
