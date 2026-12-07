(() => {
  const product = document.querySelector('#product');
  const siteHeader = document.querySelector('.topbar');
  const productHeading = product?.querySelector('.product-heading');

  const syncStickyMeasurements = () => {
    if (!product || !siteHeader || !productHeading) return;
    const headerHeight = siteHeader.getBoundingClientRect().height;
    const headingHeight = productHeading.getBoundingClientRect().height;
    product.style.setProperty('--home-sticky-header-height', `${Math.round(headerHeight)}px`);
    product.style.setProperty('--product-heading-sticky-height', `${Math.round(headingHeight)}px`);
  };

  syncStickyMeasurements();
  if ('ResizeObserver' in window && siteHeader && productHeading) {
    const stickyResizeObserver = new ResizeObserver(syncStickyMeasurements);
    stickyResizeObserver.observe(siteHeader);
    stickyResizeObserver.observe(productHeading);
  }
  window.addEventListener('resize', syncStickyMeasurements, { passive: true });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const revealTargets = document.querySelectorAll(
    '#product .product-heading, #product .collection-intro, #moments .moments-heading, #moments .moments-title-wrap, #moments .moment-grid, #moments .moment-brand-message'
  );

  if ('IntersectionObserver' in window && !reducedMotion.matches && revealTargets.length) {
    document.documentElement.classList.add('pm-motion-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('pm-is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -4% 0px' });

    revealTargets.forEach((element) => {
      element.classList.add('pm-reveal-item');
      observer.observe(element);
    });
  }

})();
