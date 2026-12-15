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
    const board = viewport.closest('.t396__artboard');
    const heading = section.querySelector('[data-elem-id="1796580968117"]');
    const header = document.querySelector('#rec6581015701 .t396__artboard');
    let points = [];
    let navShift = 0;

    function updateCounter() {
      if (!points.length) return;
      const position = viewport.scrollLeft;
      const index = points.reduce((nearest, point, i) =>
        Math.abs(point - position) < Math.abs(points[nearest] - position) ? i : nearest, 0);
      counter.dataset.pointPurchaseCounter = `${index + 1}/${points.length}`;
    }

    function measure() {
      document.documentElement.style.setProperty('--point-purchase-scrollbar', `${window.innerWidth - document.documentElement.clientWidth}px`);
      if (window.innerWidth < 1920 && board && cards.length) {
        const clearance = Math.max(0, header?.getBoundingClientRect().bottom || 0);
        const nav = counter.getBoundingClientRect();
        const controls = nav.height || 50;
        const originalHeight = Math.max(1, ...cards.map((card) => card.offsetHeight));
        const tablet = window.innerWidth >= 768 && window.innerWidth < 1024;
        const available = tablet ? 370 : Math.max(100, window.innerHeight - clearance - controls - 64);
        const scale = window.innerWidth < 360
          ? Math.min(1, available / originalHeight, (window.innerWidth - 32) / Math.max(1, ...cards.map((card) => card.offsetWidth)))
          : Math.min(1, available / originalHeight);
        const viewHeight = Math.ceil(originalHeight * scale) + 24;
        const boardTop = board.getBoundingClientRect().top;
        const top = viewport.getBoundingClientRect().top - boardTop;
        const navTop = nav.top - boardTop - navShift;
        navShift = Math.round((tablet ? 675 : top + viewHeight + 12) - navTop);
        section.style.setProperty('--point-purchase-card-scale', scale.toFixed(5));
        section.style.setProperty('--point-purchase-card-row', `${viewHeight}px`);
        section.style.setProperty('--point-purchase-nav-shift', `${navShift}px`);
        const mobile = window.innerWidth < 768;
        const topSpacing = heading ? Math.max(0, heading.getBoundingClientRect().top - boardTop) : 48;
        const bottomSpacing = mobile ? topSpacing : window.innerWidth >= 1440 ? 92 : 64;
        const end = mobile ? navTop + navShift + controls : top + viewHeight + 12 + controls;
        section.style.setProperty('--point-purchase-board-height', `${Math.ceil(end + bottomSpacing)}px`);
        section.classList.add('point-purchase-fit');
      } else {
        navShift = 0;
      }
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
