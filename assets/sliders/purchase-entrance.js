(() => {
  const section = document.getElementById('rec6588058701');
  if (!section) return;
  const slide = '[data-group-organism-role-value="slider-slide"]';
  const cards = [...section.querySelectorAll(slide)];
  for (const card of cards) {
    if (card.dataset.animateStyle !== 'fadeinup') continue;
    card.classList.remove('t-animate', 't396__group--anim-hidden');
    for (const attribute of card.getAttributeNames()) {
      if (attribute.startsWith('data-animate-')) card.removeAttribute(attribute);
    }
  }

  const viewportSelector = '.t-zero-slider__viewport';

  function watchViewport() {
    const viewport = section.querySelector(viewportSelector);
    if (!viewport) return false;
    const counter = section.querySelector('[data-group-organism-role-value="slider-arrows-container"]');
    if (!counter) return false;
    let points = [];

    function updateCounter() {
      if (!points.length) return;
      const position = viewport.scrollLeft;
      const index = points.reduce((nearest, point, i) =>
        Math.abs(point - position) < Math.abs(points[nearest] - position) ? i : nearest, 0);
      counter.dataset.pointPurchaseCounter = `${index + 1}/${points.length}`;
    }

    function measure() {
      document.documentElement.style.setProperty('--point-purchase-scrollbar', `${window.innerWidth - document.documentElement.clientWidth}px`);
      const left = viewport.getBoundingClientRect().left;
      const max = viewport.scrollWidth - viewport.clientWidth;
      const padding = parseFloat(getComputedStyle(viewport).scrollPaddingLeft) || 0;
      points = [];
      for (const card of cards) {
        const offset = card.getBoundingClientRect().left + viewport.scrollLeft - left - padding;
        const point = Math.max(0, Math.min(max, offset));
        if (!points.length || point - points.at(-1) > 2) points.push(point);
      }
      updateCounter();
    }

    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    for (const card of cards) resize.observe(card);
    window.addEventListener('resize', measure, { passive: true });
    viewport.addEventListener('scroll', updateCounter, { passive: true });
    measure();
    return true;
  }

  if (!watchViewport()) {
    const observer = new MutationObserver(() => {
      if (watchViewport()) observer.disconnect();
    });
    observer.observe(section, { childList: true, attributes: true, attributeFilter: ['class'], subtree: true });
  }
})();
