(() => {
  const trackIds = ['rec6581430401', 'rec6588865901'];
  const hidePresentationIds = [
    'rec6580571501',
    'rec6581430401',
    'rec6584241801',
    'rec6588865901',
  ];

  function prepareBackgrounds() {
    const backgrounds = document.querySelectorAll(
      '#rec6581430401 [data-elem-id="1796562492706"], '
      + '#rec6588865901 :is([data-elem-id="1796582897305"], [data-elem-id="1796582937547"]), '
      + '#rec6589254301 [data-elem-id="1796584032468"]',
    );
    for (const layer of backgrounds) {
      const image = layer.querySelector('img[data-original]');
      if (!image?.dataset.original) continue;
      layer.classList.remove('t-animate', 't396__elem--anim-hidden');
      layer.removeAttribute('data-animate-style');
      layer.removeAttribute('data-animate-sbs-event');
      layer.classList.add('point-static-scroll-photo');
      // Tilda's lazy loader can leave a horizontal slide at its 20 px preview.
      image.classList.remove('t-img');
      image.src = image.dataset.original;
    }
  }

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

  function connectApartmentScroll(track, update) {
    if (!track) return;
    const { section, artboard } = track;
    let touch;

    function move(amount, event) {
      if (!track.distance || !amount || !event.cancelable) return;
      const start = window.scrollY + section.getBoundingClientRect().top - track.top;
      // A partially visible board must not pull the page back into its pinned range.
      const offset = window.scrollY - start;
      if (offset < -0.5 || offset > track.distance + 0.5) return;
      const current = Math.max(0, Math.min(track.distance, offset));
      const next = Math.max(0, Math.min(track.distance, current + amount));
      if (next === current) return;
      event.preventDefault();
      document.dispatchEvent(new Event('point:horizontal-scroll'));
      window.scrollTo({ top: start + next, behavior: 'instant' });
      update();
    }

    artboard.addEventListener('wheel', (event) => {
      if (event.ctrlKey || event.defaultPrevented) return;
      const side = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX;
      if (!event.shiftKey && Math.abs(side) <= Math.abs(event.deltaY)) return;
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? artboard.clientWidth : 1;
      move(side * scale, event);
    }, { passive: false });

    artboard.addEventListener('touchstart', (event) => {
      touch = track.distance && event.touches.length === 1
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY, sideways: false } : null;
    }, { passive: true });

    artboard.addEventListener('touchmove', (event) => {
      if (!touch || event.touches.length !== 1) return;
      const finger = event.touches[0];
      const dx = touch.x - finger.clientX;
      const dy = touch.y - finger.clientY;
      if (!touch.sideways) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
        if (Math.abs(dx) <= Math.abs(dy)) {
          touch = null;
          return;
        }
        touch.sideways = true;
      }
      touch.x = finger.clientX;
      move(dx, event);
    }, { passive: false });

    for (const type of ['touchend', 'touchcancel']) {
      artboard.addEventListener(type, () => { touch = null; }, { passive: true });
    }
  }

  function historyArtwork(artboard) {
    const panel = artboard?.querySelector('[data-elem-id="1796562490061"]');
    const layer = artboard?.querySelector('[data-elem-id="1796562492316"]');
    const image = layer?.querySelector('img');
    const body = artboard?.querySelector('[data-elem-id="1796562500516"]');
    const introBottom = artboard?.querySelector('[data-elem-id="1796562496696"]');
    const titles = [...artboard?.querySelectorAll(':is([data-elem-id="1796562498416"], [data-elem-id="1796562499647"])') ?? []];
    if (!panel || !image || !body) return () => {};

    const original = 'https://raw.githubusercontent.com/MyCode07/Point-codex/c3383906d6cb55ec3722c0f2c3aad8bc81489b0d/assets/history/history-illustration.gif';
    image.dataset.original = original;
    image.src = original;
    layer.classList.add('point-history-artwork');

    return () => {
      const board = artboard.getBoundingClientRect();
      const orange = panel.getBoundingClientRect();
      const zoom = board.width / artboard.offsetWidth || 1;
      const desktop = window.innerWidth >= 1440;
      const scale = orange.width / (desktop ? 960 : 360) / zoom;
      if (introBottom) artboard.style.setProperty('--point-history-bottom-copy-height', introBottom.offsetHeight + 'px');
      const panelLeft = (orange.left - board.left) / zoom + artboard.scrollLeft;
      artboard.parentElement.style.setProperty('--point-history-panel-left', `${panelLeft}px`);
      artboard.parentElement.style.setProperty('--point-history-panel-width', `${orange.width / zoom}px`);
      const titleEnd = Math.max(0, ...titles.filter((title) => title.offsetWidth)
        .map((title) => title.offsetTop + title.offsetHeight));
      const storyBox = body.querySelector('.tn-atom');
      const story = (storyBox || body).getBoundingClientRect();
      // The source GIF has transparent margins above and below the character.
      const head = 214 / 1200;
      const feet = 1000 / 1200;
      if (!desktop) {
        const ratio = 924 / 1200;
        const storyTop = body.offsetTop;
        const gap = Math.max(24, Math.min(32, window.innerWidth * .03));
        const visibleHeight = Math.max(0, storyTop - titleEnd - gap * 2);
        const fittedHeight = Math.min(260 * Math.min(scale, 1.65), visibleHeight / (feet - head));
        const fittedWidth = fittedHeight * ratio;
        artboard.parentElement.style.setProperty('--point-artwork-left', `${panelLeft - fittedWidth * 200 / 924}px`);
        artboard.parentElement.style.setProperty('--point-artwork-top', `${(titleEnd + storyTop - fittedHeight * (head + feet)) / 2}px`);
        artboard.parentElement.style.setProperty('--point-artwork-width', `${fittedWidth}px`);
        artboard.parentElement.style.setProperty('--point-artwork-height', `${fittedHeight}px`);
        return;
      }
      const ratio = 924 / 1200;
      const hand = 200 / 924;
      const figureWidth = (700 - 200) / 924;
      const copyLeft = (story.left - board.left) / zoom + artboard.scrollLeft;
      const copyBottom = body.offsetTop + body.offsetHeight;
      const preferredHeight = (copyLeft - panelLeft - 20) / ratio;
      const fittedHeight = Math.max(0, Math.min(
        preferredHeight * 1.34,
        (copyBottom - titleEnd - 12) / (feet - head),
        (copyLeft - panelLeft - 12) / (figureWidth * ratio),
      ));
      const fittedWidth = fittedHeight * ratio;
      artboard.parentElement.style.setProperty('--point-artwork-left', (panelLeft - fittedWidth * hand) + 'px');
      artboard.parentElement.style.setProperty('--point-artwork-top', (copyBottom - fittedHeight * feet) + 'px');
      artboard.parentElement.style.setProperty('--point-artwork-width', fittedWidth + 'px');
      artboard.parentElement.style.setProperty('--point-artwork-height', fittedHeight + 'px');
    };
  }

  function init() {
    prepareBackgrounds();
    initializeSliders();
    const nativeScroll = matchMedia('(pointer: coarse)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const presentation = document.getElementById('rec6581157301');
    const presentationParts = presentation?.querySelectorAll(
      'a[href="#point-presentation"], [data-elem-id="1796562271597"]',
    );
    const sliderSelector = '[data-group-organism-role-value="slider-arrow-prev"], '
      + '[data-group-organism-role-value="slider-arrow-next"], .point-amenity-nav button, .point-stationary-arrow';
    function collectSliderArrows() {
      const bySection = new Map();
      for (const arrow of document.querySelectorAll(sliderSelector)) {
        const section = arrow.closest('.t-rec');
        if (!bySection.has(section)) bySection.set(section, []);
        bySection.get(section).push(arrow);
      }
      return bySection;
    }

    let sliderArrows = collectSliderArrows();
    const compactPresentationTargets = [...document.querySelectorAll(
      '#rec6583351001 [data-elem-id="1796567318417"], #rec6587461801 [data-elem-type="video"], '
      + '#rec6589402801 :is(a[href], [data-elem-id="1796584484932"])',
    )];
    const comfort = document.getElementById('rec6583464201');
    const amenities = document.getElementById('rec6586161101');
    const amenitiesBoard = amenities?.querySelector('.t396__artboard');
    const cellars = amenities?.querySelector('[data-elem-id="1796578182779"]');
    const cellarsLabels = amenities?.querySelectorAll(':is([data-elem-id="1796578184693"], [data-elem-id="1796578185817"])');
    const construction = document.getElementById('rec6587461801');
    const fixedHeader = document.querySelector('#rec6581015701 .t396__artboard');

    function sizeCellarsTail() {
      if (!amenitiesBoard || !cellarsLabels?.length) return;
      const boardHeight = amenitiesBoard.offsetHeight;
      if (!boardHeight) return;
      // Use the layout positions so the labels' entrance transforms cannot move the scene.
      const lastLabel = Math.max(...[...cellarsLabels].map((label) => {
        const style = getComputedStyle(label);
        return parseFloat(style.top) + (parseFloat(style.marginTop) || 0) + label.offsetHeight;
      }));
      if (!Number.isFinite(lastLabel) || lastLabel < boardHeight / 2 || lastLabel > boardHeight + 240) return;
      const tail = Math.max(0, Math.ceil(lastLabel + 60 - boardHeight));
      amenities.style.setProperty('--point-cellars-tail', `${tail}px`);
      amenities.style.setProperty('--point-cellars-sticky-top', `min(0px, calc(100svh - ${boardHeight + tail}px))`);
    }
    const hideSections = hidePresentationIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const tracks = trackIds.flatMap((id) => {
      const section = document.getElementById(id);
      const artboard = section?.querySelector(':scope > .t396 > .t396__artboard');
      return artboard ? [{ section, artboard, distance: 0, top: 0 }] : [];
    });
    const history = tracks.find(({ section }) => section.id === 'rec6581430401');
    const placeHistoryArtwork = historyArtwork(history?.artboard);
    const headerLayers = [...document.querySelectorAll('#rec6581015701 .t396__elem')];
    const historyHeadings = history ? [...history.artboard.querySelectorAll(
      '[data-elem-id="1796562493114"], [data-elem-id="1796562494093"], [data-elem-id="1796562498416"], [data-elem-id="1796562499647"]',
    )] : [];
    const architecture = document.getElementById('rec6581628901');
    let historyScene;
    if (history && history.section.nextElementSibling === architecture) {
      // The shared scroll scene owns Architecture's motion at every breakpoint.
      for (const layer of architecture.querySelectorAll('[data-animate-sbs-event]')) {
        layer.removeAttribute('data-animate-sbs-event');
        layer.classList.remove('t396__elem--anim-hidden');
      }
      historyScene = document.createElement('div');
      historyScene.className = 'point-history-scene';
      history.section.before(historyScene);
      historyScene.append(history.section, architecture);
    }
    let frame = 0;
    let needsMeasure = true;
    let presentationHidden = false;
    let priorInert = false;
    let historyOverlay;
    let measuredViewport;
    let lastScrollY = window.scrollY;

    function fitHistoryHeadings() {
      if (!history || !historyHeadings.length) return;
      history.section.style.setProperty('--point-history-clearance', '0px');
      if (!history.distance) return;
      const headerBottom = Math.max(0, ...headerLayers.filter((layer) => layer.offsetWidth)
        .map((layer) => layer.getBoundingClientRect().bottom));
      const boardTop = history.artboard.getBoundingClientRect().top;
      const headingTop = Math.min(...historyHeadings.filter((layer) => layer.offsetWidth)
        .map((layer) => layer.getBoundingClientRect().top - boardTop));
      const gap = window.innerWidth >= 1024
        ? Math.min(86, Math.max(18, (window.innerHeight - 640) / 3))
        : 16;
      const shift = Math.max(0, headerBottom + gap - history.top - headingTop);
      history.section.style.setProperty('--point-history-clearance', `${shift}px`);
    }

    function measure() {
      for (const track of tracks) {
        const { section, artboard } = track;
        const height = artboard.getBoundingClientRect().height;
        track.height = height;
        const distance = Math.max(0, artboard.scrollWidth - artboard.clientWidth);
        const waitingForHistory = track === history && window.innerWidth < 768 && distance < artboard.clientWidth;
        const enabled = !reducedMotion.matches && height > 0 && distance > 0 && !waitingForHistory;
        section.classList.toggle('point-scroll-section', enabled);
        track.distance = enabled ? distance : 0;
        track.top = window.innerWidth < 768 ? 0 : Math.min(0, window.innerHeight - height);
        track.after = track === history && historyScene && enabled
          ? Math.round(Math.max(260, Math.min(650, height * .65))) : 0;
        if (track === history && historyScene) {
          historyScene.classList.toggle('point-history-scene--pending', waitingForHistory && !reducedMotion.matches);
          historyScene.classList.toggle('point-history-scene--active', !!track.after);
        }
        if (track.distance > 0) {
          section.style.setProperty('--point-scroll-height', `${height + track.distance + track.after}px`);
          section.style.setProperty('--point-scroll-top', `${track.top}px`);
          section.style.setProperty('--point-scroll-background', getComputedStyle(artboard).backgroundColor);
        }
      }
      fitHistoryHeadings();
      placeHistoryArtwork();
    }

    function updateHistoryOverlay() {
      if (!historyScene) return;
      if (!history.after || history.offset <= history.distance
          || history.artboard.scrollLeft < history.distance - 1
          || history.offset >= history.height + history.distance + history.after) {
        if (historyOverlay) {
          historyScene.classList.remove('point-history-card-in');
          historyOverlay = undefined;
        }
        return;
      }
      const board = history.artboard.getBoundingClientRect();
      const sceneTop = historyScene.getBoundingClientRect().top;
      const progress = Math.min(1, (history.offset - history.distance) / history.after);
      const rise = (1 - progress) ** 2 * board.height;
      const offset = board.top - sceneTop + Math.max(0, board.height - architecture.offsetHeight);
      if (historyOverlay && Math.abs(historyOverlay.rise - rise) < .1
          && Math.abs(historyOverlay.offset - offset) < .1) return;
      historyScene.style.setProperty('--point-architecture-offset', `${offset}px`);
      historyScene.style.setProperty('--point-architecture-rise', `${rise}px`);
      if (!historyOverlay) historyScene.classList.add('point-history-card-in');
      historyOverlay = { offset, rise };
    }

    function coversPageContent() {
      if (!presentationParts?.length) return false;
      const boxes = [...presentationParts].map((part) => part.getBoundingClientRect())
        .filter((box) => box.width > 0 && box.height > 0);
      const height = window.visualViewport?.height ?? window.innerHeight;
      const width = window.visualViewport?.width ?? window.innerWidth;
      const wouldCover = (element) => {
        if (element.closest('[inert]')) return false;
        const box = element.getBoundingClientRect();
        if (!box.width || !box.height || box.bottom <= 0 || box.top >= height
            || box.right <= 0 || box.left >= width) return false;

        return boxes.some((panel) => panel.left < box.right && panel.right > box.left
          && panel.top < box.bottom && panel.bottom > box.top)
          && getComputedStyle(element).visibility !== 'hidden';
      };
      for (const [section, arrows] of sliderArrows) {
        const bounds = section?.getBoundingClientRect();
        if (bounds && !boxes.some((panel) => panel.top < bounds.bottom + 64 && panel.bottom > bounds.top - 64)) continue;
        if (arrows.some(wouldCover)) return true;
      }
      return window.innerWidth < 1440 && compactPresentationTargets.some(wouldCover);
    }

    function update() {
      frame = 0;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const resizedVertically = measuredViewport?.width === width && measuredViewport.height !== height;
      if (needsMeasure || (width >= 768 && resizedVertically)) {
        needsMeasure = false;
        const pinned = resizedVertically && width < 768 && tracks.find((track) =>
          track.distance > 0 && track.offset >= 0 && track.offset <= track.distance);
        measure();
        measuredViewport = { width, height };
        if (pinned?.distance) {
          const offset = pinned.top - pinned.section.getBoundingClientRect().top;
          // Preserve the user's movement since the last frame during toolbar resize.
          const expected = pinned.offset + (window.scrollY - lastScrollY);
          const correction = expected - offset;
          if (Math.abs(correction) > 12) window.scrollBy({ top: correction, behavior: 'instant' });
        }
      }

      lastScrollY = window.scrollY;
      const positions = tracks.filter((track) => track.distance > 0).map((track) => {
        track.offset = track.top - track.section.getBoundingClientRect().top;
        return [track.artboard, Math.max(0, Math.min(track.distance, track.offset))];
      });
      const comfortBounds = window.innerWidth >= 1024 && window.innerWidth < 1920
        ? comfort?.getBoundingClientRect() : null;
      const overComfort = comfortBounds && comfortBounds.top < window.innerHeight && comfortBounds.bottom > 0;
      const cellarsTop = cellars?.getBoundingClientRect().top;
      const readingCellars = cellarsTop < height - 90
        && construction?.getBoundingClientRect().top > (fixedHeader?.getBoundingClientRect().bottom || 0);
      const hidden = Boolean(overComfort) || readingCellars || hideSections.some((section) => {
        if (section.id === 'rec6580571501') {
          const intro = section.closest('.point-intro--active');
          if (intro) return intro.classList.contains('point-intro--hide-presentation');
        }
        const { top, bottom } = section.getBoundingClientRect();
        const fillsMobileScreen = window.innerWidth < 1024
          && (section === history?.section || section.id === 'rec6588865901');
        const header = fillsMobileScreen ? document.querySelector('#rec6581015701 .t396__artboard') : null;
        const threshold = header ? Math.max(0, header.getBoundingClientRect().bottom) + 1 : 0;
        return top <= threshold && bottom > threshold;
      }) || coversPageContent();

      for (const [artboard, left] of positions) {
        if (Math.abs(artboard.scrollLeft - left) >= 0.5) artboard.scrollLeft = left;
      }
      updateHistoryOverlay();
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

    document.fonts?.ready.then(() => {
      sizeCellarsTail();
      resize();
    });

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
      if (amenitiesBoard && cellarsLabels?.length) {
        const cellarsResize = new ResizeObserver(sizeCellarsTail);
        cellarsResize.observe(amenitiesBoard);
        for (const label of cellarsLabels) cellarsResize.observe(label);
      }
      for (const layer of history?.artboard.querySelectorAll(
        ':is([data-elem-id="1796562498416"], [data-elem-id="1796562499647"], [data-elem-id="1796562500516"], [data-elem-id="1796562496696"])',
      ) || []) observer.observe(layer);
    }
    const layoutObserver = new MutationObserver(resize);
    for (const { artboard } of tracks) {
      // Tilda can position slides after their dimensions have already settled.
      layoutObserver.observe(artboard, { childList: true, attributes: true, attributeFilter: ['class'] });
      for (const layer of artboard.querySelectorAll(
        ':is([data-elem-id="1796562492706"], [data-elem-id="1796582896279"], [data-elem-id="1796582937547"])',
      )) layoutObserver.observe(layer, { attributes: true, attributeFilter: ['style'] });
    }
    if (window.ScrollTrigger && !nativeScroll) {
      window.ScrollTrigger.create({ start: 0, end: 'max', onUpdate: queue, onRefresh: queue });
    } else window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', () => {
      if (window.innerWidth !== measuredViewport?.width || window.innerWidth >= 768) resize();
      else queue();
    }, { passive: true });
    window.visualViewport?.addEventListener('resize', queue, { passive: true });
    window.addEventListener('load', () => {
      sizeCellarsTail();
      resize();
    }, { once: true });
    window.addEventListener('pageshow', resize);
    document.addEventListener('point:intro-visibility', queue);
    document.addEventListener('point:slider-visibility', () => {
      sliderArrows = collectSliderArrows();
      queue();
    });
    reducedMotion.addEventListener('change', resize);
    connectApartmentScroll(tracks.find(({ section }) => section.id === 'rec6588865901'), queue);
    sizeCellarsTail();
    resize();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
