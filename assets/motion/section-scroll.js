(() => {
  const trackIds = ['rec6581430401', 'rec6588865901'];
  const hidePresentationIds = [
    'rec6580571501',
    'rec6581430401',
    'rec6584241801',
    'rec6588865901',
  ];

  function initializeSliders() {
    const sliders = document.querySelectorAll('#allrecords [data-group-organism-role-value="slider"]');
    // Tilda loads the Zero Block and slider libraries asynchronously.
    window.t_onFuncLoad?.('t_zeroSlider__init', () => {
      for (const slider of sliders) {
        const board = slider.closest('.t396__artboard');
        if (!board || slider.querySelector('.t-zero-slider__viewport')) continue;
        window.t_zeroSlider__init(slider.id || slider.dataset.groupId, board);
      }
    });
  }

  function init() {
    initializeSliders();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const presentation = document.getElementById('rec6581157301');
    const presentationParts = presentation?.querySelectorAll(
      'a[href="#point-presentation"], [data-elem-id="1796562271597"]',
    );
    const sliderArrows = [...document.querySelectorAll(
      '[data-group-organism-role-value="slider-arrow-prev"], [data-group-organism-role-value="slider-arrow-next"]',
    )];
    const hideSections = hidePresentationIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const tracks = trackIds.flatMap((id) => {
      const section = document.getElementById(id);
      const artboard = section?.querySelector(':scope > .t396 > .t396__artboard');
      return artboard ? [{ section, artboard, distance: 0, top: 0 }] : [];
    });
    let frame = 0;
    let needsMeasure = true;
    let presentationHidden = false;
    let priorInert = false;

    function measure() {
      for (const track of tracks) {
        const { section, artboard } = track;
        const height = artboard.getBoundingClientRect().height;
        const enabled = !reducedMotion.matches && height > 0 && artboard.scrollWidth > artboard.clientWidth;
        section.classList.toggle('point-scroll-section', enabled);
        track.distance = enabled ? Math.max(0, artboard.scrollWidth - artboard.clientWidth) : 0;
        track.top = Math.min(0, window.innerHeight - height);
        if (track.distance > 0) {
          section.style.setProperty('--point-scroll-height', `${height + track.distance}px`);
          section.style.setProperty('--point-scroll-top', `${track.top}px`);
          section.style.setProperty('--point-scroll-background', getComputedStyle(artboard).backgroundColor);
        }
      }
    }

    function coversSliderArrows() {
      if (!presentationParts?.length) return false;
      const boxes = [...presentationParts].map((part) => part.getBoundingClientRect())
        .filter((box) => box.width > 0 && box.height > 0);
      const height = window.visualViewport?.height ?? window.innerHeight;
      const width = window.visualViewport?.width ?? window.innerWidth;
      return sliderArrows.some((arrow) => {
        if (arrow.closest('[inert]')) return false;
        const box = arrow.getBoundingClientRect();
        if (!box.width || !box.height || box.bottom <= 0 || box.top >= height
            || box.right <= 0 || box.left >= width) return false;

        return boxes.some((panel) => panel.left < box.right && panel.right > box.left
          && panel.top < box.bottom && panel.bottom > box.top)
          && getComputedStyle(arrow).visibility !== 'hidden';
      });
    }

    function update() {
      frame = 0;
      if (needsMeasure) {
        needsMeasure = false;
        measure();
      }

      const positions = tracks.filter((track) => track.distance > 0).map((track) => {
        const offset = track.top - track.section.getBoundingClientRect().top;
        return [track.artboard, Math.max(0, Math.min(track.distance, offset))];
      });
      const hidden = hideSections.some((section) => {
        if (section.id === 'rec6580571501') {
          const intro = section.closest('.point-intro--active');
          if (intro) return intro.classList.contains('point-intro--hide-presentation');
        }
        const { top, bottom } = section.getBoundingClientRect();
        return top <= 0 && bottom > 0;
      }) || coversSliderArrows();

      for (const [artboard, left] of positions) {
        if (Math.abs(artboard.scrollLeft - left) >= 0.5) artboard.scrollLeft = left;
      }
      if (presentation && hidden !== presentationHidden) {
        if (hidden) priorInert = presentation.inert;
        presentation.classList.toggle('point-presentation-hidden', hidden);
        presentation.inert = hidden || priorInert;
        presentationHidden = hidden;
      }
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function resize() {
      needsMeasure = true;
      queue();
    }

    function revealFocus(track, element) {
      if (!track.distance || document.activeElement !== element) return;
      const { left, right } = element.getBoundingClientRect();
      const visible = track.artboard.getBoundingClientRect();
      const boardLeft = track.artboard.scrollLeft - visible.left;
      const offset = track.section.getBoundingClientRect().top - track.top;
      const current = Math.max(0, Math.min(track.distance, -offset));
      const first = boardLeft + left;
      const last = boardLeft + right - visible.width;
      const target = first < current ? first : Math.max(current, last);
      const x = Math.max(0, Math.min(track.distance, target));
      if (Math.abs(x - current) >= 0.5) {
        window.scrollTo({ top: window.scrollY + offset + x, behavior: 'instant' });
      }
    }

    for (const track of tracks) {
      track.artboard.addEventListener('focusin', (event) => {
        window.requestAnimationFrame(() => revealFocus(track, event.target));
      }, true);
    }

    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(resize);
      for (const { artboard } of tracks) observer.observe(artboard);
    }
    const layoutObserver = new MutationObserver(resize);
    for (const { artboard } of tracks) {
      layoutObserver.observe(artboard, {
        attributes: true,
        attributeFilter: ['class', 'style'],
        childList: true,
        subtree: true,
      });
    }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    window.visualViewport?.addEventListener('resize', queue, { passive: true });
    window.addEventListener('load', resize, { once: true });
    window.addEventListener('pageshow', resize);
    document.addEventListener('point:intro-visibility', queue);
    document.addEventListener('point:slider-visibility', queue);
    reducedMotion.addEventListener('change', resize);
    resize();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
