const keywordData = [['천천히', '조금 느려도 괜찮은 하루', '빠르게 흐르는 일상에서 잠시 벗어나,\n오래 머물수록 좋은 공간을 소개합니다.', '경기도 동두천시', '1박 620,000원 ~', 'keyword-1.png'], ['너머', '익숙한 풍경 너머의 쉼', '낯선 길 끝에서 새로운 풍경을 만나고,\n온전한 나만의 시간을 발견해 보세요.', '경상북도 포항시', '1박 350,000원 ~', 'keyword-2.png'], ['여백', '비워 둔 자리의 여백', '아무것도 하지 않아도 괜찮은 곳에서\n넉넉한 여백과 함께 마음을 쉬어가세요.', '강원도 홍천군', '1박 1,000,000원 ~', 'keyword-3.png'], ['사이', '자연과 공간 사이', '나무와 빛, 건축이 조용히 이어지는 곳에서\n특별한 하루를 경험합니다.', '경상북도 경주시', '1박 350,000원 ~', 'keyword-4.png'], ['발견', '작은 발견이 있는 여행', '천천히 걷다 보면 만나는 소소한 기쁨으로\n오늘의 여행에 새로운 장면을 더해보세요.', '제주도 제주시', '1박 650,000원 ~', 'keyword-5.png']];
(() => {
  const section = document.querySelector('#keyword');
  if (!section) return;
  const tabs = [...section.querySelectorAll('[role="tab"]')];
  const panel = section.querySelector('[role="tabpanel"]');
  const image = panel && panel.querySelector('.tab-image');
  const region = panel && panel.querySelector('.keyword-current-name');
  const number = panel && panel.querySelector('.region-number');
  const title = panel && panel.querySelector('.tab-copy h3');
  const description = panel && panel.querySelector('.tab-copy p:not(.region)');
  const place = panel && panel.querySelector('.keyword-place span');
  const price = panel && panel.querySelector('.keyword-price-line span:last-child');
  const link = panel && panel.querySelector('.keyword-cta');
  const currentIndex = section.querySelector('.keyword-current-index');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!tabs.length || !panel || !image || !region || !number || !title || !description || !place || !price || !link || !currentIndex) return;

  let selected = 0;
  let transitionToken = 0;
  const imagePromises = new Map();
  const imagePath = item => 'assets/' + encodeURIComponent(item[5]).replaceAll('%2F', '/');

  function preloadImage(source) {
    if (imagePromises.has(source)) return imagePromises.get(source);
    const promise = new Promise(resolve => {
      const preload = new Image();
      preload.onload = () => {
        const decoded = typeof preload.decode === 'function' ? preload.decode().catch(() => {}) : Promise.resolve();
        decoded.then(() => resolve(true));
      };
      preload.onerror = () => resolve(false);
      preload.src = source;
      if (preload.complete && preload.naturalWidth > 0) preload.onload();
    });
    imagePromises.set(source, promise);
    promise.then(loaded => { if (!loaded) imagePromises.delete(source); });
    return promise;
  }

  function setTabState(index) {
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === index;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[index].id);
    currentIndex.textContent = String(index + 1).padStart(2, '0') + ' / ' + String(keywordData.length).padStart(2, '0');
  }

  async function selectKeyword(index) {
    const nextIndex = (index + keywordData.length) % keywordData.length;
    if (nextIndex === selected) {
      transitionToken++;
      panel.classList.remove('is-changing');
      panel.setAttribute('aria-busy', 'false');
      return;
    }
    const token = ++transitionToken;
    const item = keywordData[nextIndex];
    panel.setAttribute('aria-busy', 'true');
    const loaded = await preloadImage(imagePath(item));
    if (token !== transitionToken) return;
    if (!loaded) {
      panel.classList.remove('is-changing');
      panel.setAttribute('aria-busy', 'false');
      return;
    }

    if (!reduceMotion.matches) {
      panel.classList.add('is-changing');
      await new Promise(resolve => window.setTimeout(resolve, 420));
    }
    if (token !== transitionToken) return;

    selected = nextIndex;
    setTabState(selected);
    region.textContent = item[0];
    number.textContent = String(selected + 1).padStart(2, '0');
    title.textContent = item[1];
    description.textContent = item[2];
    place.textContent = item[3];
    price.textContent = item[4];
    image.src = imagePath(item);
    image.alt = item[0] + ' · ' + item[1];
    link.href = 'keyword.html?keyword=' + encodeURIComponent(item[0]);
    panel.classList.remove('is-changing');
    panel.setAttribute('aria-busy', 'false');
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectKeyword(index));
    tab.addEventListener('pointerenter', () => preloadImage(imagePath(keywordData[index])));
    tab.addEventListener('focus', () => preloadImage(imagePath(keywordData[index])));
    tab.addEventListener('keydown', event => {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      if (nextIndex === null) return;
      event.preventDefault();
      tabs[nextIndex].focus();
    });
  });

  if (!reduceMotion.matches && 'IntersectionObserver' in window) {
    const revealItems = [...section.querySelectorAll('.keyword-reveal')];
    revealItems.forEach((item, index) => item.dataset.revealOrder = String(index + 1));
    section.classList.add('keyword-reveal-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealItems.forEach(item => observer.observe(item));
  }
})();
