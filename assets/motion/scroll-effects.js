(() => {
  const clamp = (value) => Math.max(0, Math.min(1, value));

  function photoRounding(sectionId, selector, radius, arch = false) {
    const section = document.getElementById(sectionId);
    if (!section) return null;

    const photos = [...section.querySelectorAll(selector)];
    if (!photos.length) return null;
    for (const photo of photos) {
      photo.classList.add('point-rounded-photo');
      if (arch) photo.classList.add('point-rounded-photo--arch');
    }
    const radii = new WeakMap();

    return {
      update(height) {
        const endRadius = window.innerWidth < 1024 ? radius[0] : radius[1];
        for (const photo of photos) {
          const box = photo.getBoundingClientRect();
          if (!box.height) continue;

          const progress = clamp((height * 0.94 - box.top) / (height * (arch ? 0.44 : 0.66)));
          const capsule = arch ? Math.min(box.width * 500 / 1920, box.height) : Math.min(box.width, box.height) / 2;
          const rounding = capsule + (endRadius - capsule) * progress;
          const value = rounding.toFixed(2);
          if (radii.get(photo) === value) continue;
          radii.set(photo, value);
          photo.style.setProperty('--point-photo-radius', `${value}px`);
        }
      },
    };
  }

  function residentsEffect() {
    const section = document.getElementById('rec6583351001');
    const board = section?.querySelector(':scope > .t396 > .t396__artboard');
    const photo = board?.querySelector('[data-elem-id="1796567313837"]');
    const pin = board?.querySelector('[data-elem-id="1796567318129"]');
    const atom = photo?.querySelector('.tn-atom');
    const original = atom?.querySelector('img');
    const source = original?.dataset.original || original?.getAttribute('src');
    if (!source || !pin) return null;

    const pinPath = "M16.7871 0.00195312C19.0706 -0.0255652 21.3358 0.394861 23.4424 1.2373C25.5489 2.07973 27.4521 3.32607 29.0342 4.89941C30.6164 6.47299 31.844 8.34073 32.6406 10.3857C33.4372 12.4306 33.666 14.4276 33.666 16.5273C33.666 27.0858 23.4012 40.001 16.9834 40.001C10.7152 40.0004 0.333008 26.6934 0.333008 16.6553C0.333032 13.6406 0.78568 11.1599 2.17773 8.59766C3.56981 6.0354 5.66437 3.88276 8.2373 2.36914C10.8103 0.855521 13.7657 0.0379316 16.7871 0.00390625V0.00195312Z";
    const pinWidth = 33.666;
    const pinHeight = 40.0003;
    const svgNamespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNamespace, 'svg');
    const clip = document.createElementNS(svgNamespace, 'clipPath');
    const outline = document.createElementNS(svgNamespace, 'path');
    const image = document.createElementNS(svgNamespace, 'image');
    svg.classList.add('point-residents-mask');
    svg.setAttribute('aria-hidden', 'true');
    clip.id = 'point-residents-outline';
    clip.setAttribute('clipPathUnits', 'userSpaceOnUse');
    outline.setAttribute('d', pinPath);
    clip.append(outline);
    image.setAttribute('href', source);
    image.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', source);
    image.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    image.setAttribute('clip-path', 'url(#point-residents-outline)');
    svg.append(clip, image);
    atom.append(svg);
    let geometry;
    let lastProgress;
    photo.classList.add('point-residents-photo');

    function measure(height) {
      section.classList.remove('point-residents');
      const pinBox = pin.getBoundingClientRect();
      const photoBox = photo.getBoundingClientRect();
      const boardBox = board.getBoundingClientRect();
      if (!pinBox.width || !photoBox.width || !photoBox.height) return null;

      // Zero Block can still report the previous breakpoint during a device switch.
      const imageWidth = document.documentElement.clientWidth;
      const imageHeight = Math.max(height, window.innerWidth >= 1024 ? Math.round(imageWidth * 1800 / 1920) : 0);
      const renderedWidth = Math.max(imageWidth, imageHeight * 1680 / 1730);
      const imageX = window.innerWidth < 768
        ? Math.max(imageWidth - renderedWidth, Math.min(0, imageWidth * .54 - renderedWidth * .74))
        : (imageWidth - renderedWidth) / 2;
      const distance = Math.round(window.innerWidth < 1024 ? height * .45 : Math.max(360, height * 1.05));
      const fromScale = Math.min(pinBox.width / pinWidth, pinBox.height / pinHeight);
      const toScale = Math.max(imageWidth / pinWidth, imageHeight / pinHeight) * 2.7;
      const fromX = pinBox.left - photoBox.left + pinBox.width / 2;
      const fromY = pinBox.top - boardBox.top + pinBox.height / 2;
      svg.setAttribute('viewBox', `0 0 ${imageWidth} ${imageHeight}`);
      image.setAttribute('x', imageX);
      image.setAttribute('width', renderedWidth);
      image.setAttribute('height', imageHeight);
      section.style.setProperty('--point-residents-height', Math.round(imageHeight) + 'px');
      section.style.setProperty('--point-residents-distance', distance + 'px');
      section.classList.add('point-residents');
      return { width: window.innerWidth, height, distance, imageWidth, imageHeight,
        fromScale, toScale, fromX, fromY };
    }

    return {
      update(height) {
        if (!geometry || geometry.width !== window.innerWidth || geometry.height !== height) {
          geometry = measure(height);
          lastProgress = undefined;
        }
        if (!geometry) return;

        const progress = clamp((-section.getBoundingClientRect().top - 2) / (geometry.distance - 2));
        if (progress === lastProgress) return;
        // Zero Block can finish changing the pin position after the resize event.
        if (progress < 1) {
          const box = pin.getBoundingClientRect();
          // The SVG viewport may include the scrollbar gutter. Convert CSS pixels
          // to viewBox units, including the xMidYMid offset of the rendered SVG.
          const matrix = svg.getScreenCTM();
          if (!matrix || !matrix.a || !matrix.d) return;
          geometry.fromX = (box.left + box.width / 2 - matrix.e) / matrix.a;
          geometry.fromY = (box.top + box.height / 2 - matrix.f) / matrix.d;
          geometry.fromScale = Math.min(box.width / pinWidth / matrix.a, box.height / pinHeight / matrix.d);
        }
        lastProgress = progress;
        const eased = progress * progress * (3 - 2 * progress);
        const scale = geometry.fromScale * (geometry.toScale / geometry.fromScale) ** eased;
        const x = geometry.fromX;
        const y = geometry.fromY + (geometry.imageHeight / 2 - geometry.fromY) * eased * eased;
        outline.setAttribute('transform', `translate(${x} ${y}) scale(${scale}) translate(${-pinWidth / 2} ${-pinHeight / 2})`);
        section.classList.toggle('point-residents--expanding', progress > 0);
      },
      resize() {
        geometry = null;
        lastProgress = undefined;
      },
      disable() {
        section.classList.remove('point-residents', 'point-residents--expanding');
        geometry = null;
        lastProgress = undefined;
      },
    };
  }

  function overlapScene(beforeId, afterId) {
    const before = document.getElementById(beforeId);
    const after = document.getElementById(afterId);
    if (!before || !after || before.nextElementSibling !== after) return null;

    const scene = document.createElement('div');
    before.before(scene);
    scene.append(before, after);
    before.classList.add('point-scroll-underlay');
    after.classList.add('point-scroll-overlay');
    let stickyTop;
    return {
      before,
      after,
      progress(height) {
        const nextTop = Math.min(0, height - before.offsetHeight);
        if (stickyTop !== nextTop) {
          stickyTop = nextTop;
          scene.style.setProperty('--point-scene-top', nextTop + 'px');
        }
        return clamp(1 - after.getBoundingClientRect().top / height);
      },
    };
  }

  function constructionEffect() {
    const scene = overlapScene('rec6586161101', 'rec6587461801');
    if (!scene) return null;
    let lastRadius;

    return {
      update(height) {
        const progress = scene.progress(height);
        const radius = scene.after.clientWidth * (500 / 1920);
        const remaining = clamp((1 - progress) / .55);
        const nextRadius = Math.min(500, radius) * remaining;
        if (lastRadius === nextRadius) return;
        lastRadius = nextRadius;
        scene.after.style.setProperty('--point-construction-radius', nextRadius + 'px');
      },
    };
  }

  function complexCurtain() {
    const mask = document.getElementById('rec6581883801');
    const complex = document.getElementById('rec6582012001');
    const board = complex?.querySelector(':scope > .t396');
    const render = board?.querySelector('[data-elem-id="1796563760618"]');
    if (!mask || !render || mask.nextElementSibling !== complex) return null;

    const image = render.querySelector('img');
    const mobileLayout = matchMedia('(max-width: 1023px)');
    const tabletLayout = matchMedia('(min-width: 768px) and (max-width: 1023px)');
    const desktopPhoto = image?.dataset.original || image?.getAttribute('src');
    const mobilePhoto = 'https://static.tildacdn.com/tila6236-3636-4863-a336-313464613133/complex-storyboard-t.jpg';
    if (image && desktopPhoto) {
      const selectPhoto = () => {
        const source = mobileLayout.matches ? mobilePhoto : desktopPhoto;
        if (image.dataset.original === source && image.getAttribute('src') === source) return;
        image.dataset.original = source;
        image.src = source;
      };
      mobileLayout.addEventListener('change', selectPhoto);
      selectPhoto();
    }

    const scene = document.createElement('div');
    const curtain = document.createElement('div');
    scene.className = 'point-complex-curtain-scene';
    curtain.className = 'point-complex-curtain';
    const initialInert = board.inert;
    for (const layer of board.querySelectorAll('.t-animate, [data-animate-style], [data-animate-sbs-event]')) {
      layer.classList.remove('t-animate', 't396__elem--anim-hidden');
      layer.removeAttribute('data-animate-style');
      layer.removeAttribute('data-animate-sbs-event');
    }
    mask.before(scene);
    scene.append(complex);
    complex.prepend(curtain);
    curtain.append(mask);
    let lastGeometry;
    let mobileGeometry;
    let tabletGeometry;

    function showDetails(progress, rise) {
      scene.style.setProperty('--point-complex-details', progress);
      scene.style.setProperty('--point-complex-card-rise', (1 - progress) * rise + 'px');
      const ready = progress >= 1;
      scene.classList.toggle('point-complex-interactive', ready);
      const covered = initialInert || !ready;
      if (board.inert !== covered) board.inert = covered;
    }

    function updateMobile(height) {
      const travel = Math.max(260, height * .66);
      const offset = -scene.getBoundingClientRect().top;
      const reveal = clamp(offset / travel);
      const details = clamp((offset - travel) / Math.max(100, height * .20));
      const geometry = [height, reveal, details];
      if (mobileGeometry?.every((value, index) => value === geometry[index])) return;
      mobileGeometry = geometry;
      const photoTop = 111;
      const photoHeight = 331;
      const closedEdge = Math.max(height, photoTop + photoHeight);
      const edge = closedEdge + (photoTop - closedEdge) * reveal;
      const photoInset = Math.min(photoHeight, edge - photoTop);
      scene.style.setProperty('--point-curtain-travel', (travel + height * .48) + 'px');
      scene.style.setProperty('--point-curtain-edge', edge + 'px');
      scene.style.setProperty('--point-curtain-cover', photoInset + 'px');
      scene.style.setProperty('--point-curtain-title-shift', -291 * reveal + 'px');
      scene.style.setProperty('--point-complex-card-shift', '0px');
      showDetails(details, 80);
      lastGeometry = undefined;
    }

    function updateTablet(height) {
      const distance = Math.max(240, height * .62);
      const offset = -scene.getBoundingClientRect().top;
      const reveal = clamp(offset / distance);
      const details = clamp((offset - distance) / Math.max(100, height * .18));
      const geometry = [height, reveal, details];
      if (tabletGeometry?.every((value, index) => value === geometry[index])) return;
      tabletGeometry = geometry;
      const photoTop = 57;
      // The visible photograph is fixed while its upper edge is uncovered.
      const closedEdge = 1024;
      const edge = closedEdge + (photoTop - closedEdge) * reveal;
      // Figma's intermediate frame shows 410 px of photo below the mask.
      const intermediate = (closedEdge - 614) / (closedEdge - photoTop);
      scene.style.setProperty('--point-curtain-travel', distance + Math.round(height * 1.05) + 'px');
      scene.style.setProperty('--point-curtain-edge', edge + 'px');
      scene.style.setProperty('--point-curtain-cover', Math.min(707, edge - photoTop) + 'px');
      scene.style.setProperty('--point-curtain-title-shift', -352 * clamp(reveal / intermediate) + 'px');
      scene.style.setProperty('--point-complex-card-shift', '0px');
      showDetails(details, 40);
    }

    return {
      update(height) {
        if (tabletLayout.matches) {
          updateTablet(height);
          return;
        }
        tabletGeometry = undefined;
        if (window.innerWidth < 1024) {
          updateMobile(height);
          return;
        }
        mobileGeometry = undefined;
        const distance = Math.max(240, Math.min(height, board.offsetHeight) * .62);
        const offset = -scene.getBoundingClientRect().top;
        const progress = clamp(offset / distance);
        const details = clamp((offset - distance) / Math.max(100, height * .18));
        const photo = render.getBoundingClientRect();
        const photoTop = photo.top - board.getBoundingClientRect().top;
        const boardHeight = board.offsetHeight;
        const geometry = [height, distance, progress, details, photoTop, photo.height, boardHeight];
        if (lastGeometry && geometry.every((value, index) => Math.abs(value - lastGeometry[index]) < .01)) return;
        lastGeometry = geometry;
        const edge = (photoTop + photo.height) * (1 - progress);
        scene.style.setProperty('--point-curtain-travel', `${distance + Math.round(height * 1.05)}px`);
        scene.style.setProperty('--point-curtain-edge', edge + 'px');
        scene.style.setProperty('--point-curtain-cover', 100 * clamp((edge - photoTop) / Math.max(1, photo.height)) + '%');
        scene.style.setProperty('--point-curtain-title-shift', -boardHeight * progress + 'px');
        scene.style.setProperty('--point-complex-card-shift', Math.max(0, boardHeight - height) + 'px');
        showDetails(details, 40);
      },
      disable() {
        lastGeometry = undefined;
        mobileGeometry = undefined;
        tabletGeometry = undefined;
        board.inert = initialInert;
      },
    };
  }

  function finishingEffect() {
    const gallery = document.getElementById('rec6585118001');
    const card = document.getElementById('rec6585458701');
    if (!gallery || !card) return null;

    const carousel = gallery.querySelector('[data-group-organism-role-value="slider"]');
    const board = carousel?.closest('.t396__artboard');
    const slides = [...gallery.querySelectorAll('[data-group-organism-role-value="slider-slide"]')];
    const photo = card.querySelector('[data-elem-id="1796572907164"]');
    if (!board || !slides.length || !photo) return null;
    const scene = overlapScene(gallery.id, card.id);
    if (!scene) return null;
    photo.classList.add('point-finishing-duplicate');
    const bird = card.querySelector('[data-elem-id="1796572912161"] img');

    const controls = [...gallery.querySelectorAll('[data-group-organism-role-value="slider-arrows-container"]')];
    for (const slide of slides) {
      const children = slide.querySelector(':scope > .tn-molecule')?.children ?? [];
      controls.push(...Array.from(children).filter((node) =>
        node.matches('.t396__elem, .t396__group') && node.dataset.elemType !== 'image'));
    }
    for (const element of controls) element.classList.add('point-finishing-control');
    const initialInert = gallery.inert;
    let caption;
    let lastOpacity;

    function setGalleryInert(inert) {
      if (gallery.inert === inert) return;
      gallery.inert = inert;
      gallery.dispatchEvent(new Event('point:slider-visibility', { bubbles: true }));
    }

    return {
      update(height) {
        const progress = scene.progress(height);
        let opacity = 1 - clamp(progress / .5);
        if (progress > 0 && opacity > 0 && bird) {
          caption ??= gallery.querySelector('.point-stationary-caption');
          if (caption) {
            // The highest visible pixel across the GIF frames is on row 198.
            const bounds = bird.getBoundingClientRect();
            const head = bounds.top + bounds.height * (198 / 916);
            const gap = head - caption.getBoundingClientRect().bottom;
            opacity = Math.min(opacity, clamp((gap - 6) / 64));
          }
        }
        if (opacity === lastOpacity) return;
        lastOpacity = opacity;
        gallery.style.setProperty('--point-finishing-controls', opacity);
        gallery.classList.toggle('point-finishing-controls-hidden', opacity === 0);
        setGalleryInert(initialInert || opacity === 0);
      },
      disable() {
        if (lastOpacity !== undefined) {
          gallery.style.removeProperty('--point-finishing-controls');
          gallery.classList.remove('point-finishing-controls-hidden');
        }
        lastOpacity = undefined;
        setGalleryInert(initialInert);
      },
    };
  }

  function init() {
    const slidePhotos = '[data-group-organism-role-value="slider-slide"] [data-elem-type="image"] .tn-atom';
    const effects = [
      photoRounding('rec6582701801', slidePhotos, [0, 0], true),
      photoRounding('rec6585118001', slidePhotos, [0, 0], true),
      complexCurtain(), residentsEffect(), constructionEffect(), finishingEffect(),
    ].filter(Boolean);
    if (!effects.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const iPhone = /\biPhone\b/.test(navigator.userAgent);
    let frame = 0;
    let viewportWidth;
    let viewportHeight;

    function sceneHeight() {
      return document.getElementById('point-scroll-viewport')?.offsetHeight
        || window.visualViewport?.height || window.innerHeight;
    }

    function update() {
      frame = 0;
      if (reducedMotion.matches) {
        for (const effect of effects) effect.disable?.();
        return;
      }

      const height = sceneHeight();
      for (const effect of effects) effect.update(height);
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function resize() {
      for (const effect of effects) effect.resize?.();
      queue();
    }

    if (window.ScrollTrigger && !iPhone) {
      window.ScrollTrigger.create({ start: 0, end: 'max', onUpdate: queue, onRefresh: queue });
    } else window.addEventListener('scroll', queue, { passive: true });
    const resizeForViewport = () => {
      const height = sceneHeight();
      if (iPhone && viewportWidth === window.innerWidth && viewportHeight === height) return;
      viewportWidth = window.innerWidth;
      viewportHeight = height;
      resize();
    };
    window.addEventListener('resize', resizeForViewport, { passive: true });
    window.visualViewport?.addEventListener('resize', resizeForViewport, { passive: true });
    window.addEventListener('load', resize, { once: true });
    document.fonts?.ready.then(resize);
    window.addEventListener('pageshow', queue);
    reducedMotion.addEventListener('change', queue);
    queue();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
