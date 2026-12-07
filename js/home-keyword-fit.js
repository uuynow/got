(() => {
  const section = document.querySelector('#keyword');
  const header = document.querySelector('.topbar');
  const label = section?.querySelector('.keyword-section-label');
  const panel = section?.querySelector('.tab-panel');
  const frame = section?.querySelector('.keyword-image-frame');
  const copy = section?.querySelector('.tab-copy');
  const footer = section?.querySelector('.keyword-footer');
  if (!section || !header || !label || !panel || !frame || !copy || !footer) return;

  let frameRequest = 0;
  const schedule = () => {
    if (frameRequest) return;
    frameRequest = window.requestAnimationFrame(fitSectionToViewport);
  };

  function fitSectionToViewport() {
    frameRequest = 0;
    const headerHeight = header.getBoundingClientRect().height;
    section.style.setProperty('--home-sticky-header-height', `${Math.round(headerHeight)}px`);

    if (window.innerWidth < 1200) {
      frame.style.removeProperty('height');
      frame.style.removeProperty('aspect-ratio');
      return;
    }

    const naturalHeight = frame.clientWidth * 2 / 3;
    const frameHeight = frame.getBoundingClientRect().height;
    const panelHeight = panel.getBoundingClientRect().height;
    const contentSpan = footer.getBoundingClientRect().bottom - label.getBoundingClientRect().top;
    // Keep sizing independent of scroll position. This is the internal section
    // space available after the sticky header and the fixed top/bottom breathing room.
    const availableSpan = window.innerHeight - headerHeight - 38;
    const projectedPanel = Math.max(copy.getBoundingClientRect().height, naturalHeight);
    const projectedSpan = contentSpan + (projectedPanel - panelHeight);

    if (projectedSpan <= availableSpan || naturalHeight <= 0) {
      frame.style.removeProperty('height');
      frame.style.removeProperty('aspect-ratio');
      return;
    }

    const nonPanelSpan = projectedSpan - projectedPanel;
    const availablePanel = availableSpan - nonPanelSpan;
    const targetHeight = Math.max(copy.getBoundingClientRect().height, Math.min(naturalHeight, availablePanel));
    if (Math.abs(frameHeight - targetHeight) > 1) {
      frame.style.height = `${Math.floor(targetHeight)}px`;
      frame.style.aspectRatio = 'auto';
    }
  }

  const observer = 'ResizeObserver' in window ? new ResizeObserver(schedule) : null;
  [header, section.querySelector('.keyword-heading'), section.querySelector('.keyword-tabs'), panel, copy, footer]
    .filter(Boolean)
    .forEach(element => observer?.observe(element));

  window.addEventListener('resize', schedule, { passive: true });
  document.fonts?.ready.then(schedule);
  schedule();
})();
