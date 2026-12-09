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
        const endRadius = window.innerWidth < 640 ? radius[0] : radius[1];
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
    const pinImage = pin?.querySelector('img');
    const pinSource = pinImage?.dataset.original || pinImage?.getAttribute('src');
    const atom = photo?.querySelector('.tn-atom');
    const original = atom?.querySelector('img');
    const source = original?.dataset.original || original?.getAttribute('src');
    if (!source || !pinSource) return null;

    // The closed outer path from residents-pin.svg, without the icon's inner hole.
    const pinStart = [16.7871, .00195312];
    const pinCurves = [
      [19.0706, -.0255652, 21.3358, .394861, 23.4424, 1.2373],
      [25.5489, 2.07973, 27.4521, 3.32607, 29.0342, 4.89941],
      [30.6164, 6.47299, 31.844, 8.34073, 32.6406, 10.3857],
      [33.4372, 12.4306, 33.666, 14.4276, 33.666, 16.5273],
      [33.666, 27.0858, 23.4012, 40.001, 16.9834, 40.001],
      [10.7152, 40.0004, .333008, 26.6934, .333008, 16.6553],
      [.333032, 13.6396, .78568, 11.1599, 1.1599, 10.2391],
      [1.77503, 8.74646, 2.69288, 5.96766, 4.23744, 4.48073],
      [5.85915, 2.95118, 7.7645, 2.22588, 9.62306, 1.2168],
      [11.8863, .394861, 14.3951, .00390625, 16.7871, .00390625],
    ];
    const straight = (from, to) => [1 / 3, 2 / 3, 1].flatMap((part) =>
      from.map((value, axis) => value + (to[axis] - value) * part));

    function roundedFrame(radius) {
      const k = radius * .55228475;
      const far = 1 - radius;
      return [
        straight([.5, 0], [far, 0]),
        [far + k, 0, 1, radius - k, 1, radius],
        straight([1, radius], [1, .5]),
        straight([1, .5], [1, far]),
        [1, far + k, far + k, 1, far, 1],
        straight([far, 1], [radius, 1]),
        [radius - k, 1, 0, far + k, 0, far],
        straight([0, far], [0, radius]),
        [0, radius - k, radius - k, 0, radius, 0],
        straight([radius, 0], [.5, 0]),
      ];
    }

    const svgNamespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNamespace, 'svg');
    const clip = document.createElementNS(svgNamespace, 'clipPath');
    const outline = document.createElementNS(svgNamespace, 'path');
    const image = document.createElementNS(svgNamespace, 'image');
    const icon = document.createElementNS(svgNamespace, 'image');
    svg.classList.add('point-residents-mask');
    svg.setAttribute('aria-hidden', 'true');
    clip.id = 'point-residents-outline';
    clip.setAttribute('clipPathUnits', 'objectBoundingBox');
    clip.append(outline);
    image.setAttribute('href', source);
    image.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', source);
    image.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    image.setAttribute('clip-path', 'url(#point-residents-outline)');
    icon.setAttribute('href', pinSource);
    icon.setAttribute('preserveAspectRatio', 'none');
    svg.append(clip, image, icon);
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

      const imageHeight = Math.max(photoBox.height, height);
      const distance = Math.round(Math.max(300, height * .72));
      const iconBounds = [pinBox.left - photoBox.left, pinBox.top - boardBox.top, pinBox.width, pinBox.height];
      const normalize = (value, index) => index % 2
        ? (iconBounds[1] + value / 40 * pinBox.height) / imageHeight
        : (iconBounds[0] + value / 33.666 * pinBox.width) / photoBox.width;
      const start = pinStart.map(normalize);
      const curves = pinCurves.map((curve) => curve.map(normalize));
      const silhouetteScale = Math.min(photoBox.width * .64 / 33.666, height * .8 / 40);
      const silhouetteWidth = 33.666 * silhouetteScale;
      const silhouetteHeight = 40 * silhouetteScale;
      const silhouetteLeft = Math.max(0, Math.min(photoBox.width - silhouetteWidth,
        iconBounds[0] + (iconBounds[2] - silhouetteWidth) / 2));
      const silhouetteTop = Math.max(0, Math.min(imageHeight - silhouetteHeight,
        iconBounds[1] + (iconBounds[3] - silhouetteHeight) / 2));
      const expand = (value, index) => index % 2
        ? (silhouetteTop + value * silhouetteScale) / imageHeight
        : (silhouetteLeft + value * silhouetteScale) / photoBox.width;
      const expandedStart = pinStart.map(expand);
      const expandedCurves = pinCurves.map((curve) => curve.map(expand));
      svg.setAttribute('viewBox', `0 0 ${photoBox.width} ${imageHeight}`);
      image.setAttribute('width', photoBox.width);
      image.setAttribute('height', imageHeight);
      section.style.setProperty('--point-residents-height', Math.round(imageHeight) + 'px');
      section.style.setProperty('--point-residents-distance', distance + 'px');
      section.classList.add('point-residents');
      const expandedBounds = [silhouetteLeft, silhouetteTop, silhouetteWidth, silhouetteHeight];
      return { width: window.innerWidth, height, distance, start, curves, expandedStart, expandedCurves, iconBounds, expandedBounds };
    }

    return {
      update(height) {
        if (!geometry || geometry.width !== window.innerWidth || geometry.height !== height) {
          geometry = measure(height);
          lastProgress = undefined;
        }
        if (!geometry) return;

        const progress = clamp(-section.getBoundingClientRect().top / geometry.distance);
        if (progress === lastProgress) return;
        lastProgress = progress;
        const pinPhase = .45;
        const isExpanding = progress <= pinPhase;
        const phase = isExpanding ? progress / pinPhase : (progress - pinPhase) / (1 - pinPhase);
        const eased = phase * phase * (3 - 2 * phase);
        const blend = (start, end) => start.map((value, index) =>
          (value + (end[index] - value) * eased).toFixed(6)).join(' ');
        const start = isExpanding ? geometry.start : geometry.expandedStart;
        const end = isExpanding ? geometry.expandedStart : [.5, 0];
        const curves = isExpanding ? geometry.curves : geometry.expandedCurves;
        const ends = isExpanding ? geometry.expandedCurves : roundedFrame(.17 * (1 - eased ** 3));
        const path = `M ${blend(start, end)} ${curves.map((curve, index) =>
          `C ${blend(curve, ends[index])}`).join(' ')} Z`;
        outline.setAttribute('d', path);
        const photoOpacity = clamp(progress / .18);
        const iconBounds = isExpanding
          ? geometry.iconBounds.map((value, index) => value + (geometry.expandedBounds[index] - value) * eased)
          : geometry.expandedBounds;
        ['x', 'y', 'width', 'height'].forEach((name, index) => icon.setAttribute(name, iconBounds[index]));
        image.setAttribute('opacity', photoOpacity);
        icon.setAttribute('opacity', 1 - clamp(progress / .38));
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

    return {
      update(height) {
        const distance = Math.max(240, Math.min(height, board.offsetHeight) * .72);
        const progress = clamp(-scene.getBoundingClientRect().top / distance);
        const photo = render.getBoundingClientRect();
        const photoTop = photo.top - board.getBoundingClientRect().top;
        const boardHeight = board.offsetHeight;
        const geometry = [distance, progress, photoTop, photo.height, boardHeight];
        if (lastGeometry && geometry.every((value, index) => Math.abs(value - lastGeometry[index]) < .01)) return;
        lastGeometry = geometry;
        const edge = (photoTop + photo.height) * (1 - progress);
        scene.style.setProperty('--point-curtain-travel', `${distance + Math.round(height * .6)}px`);
        scene.style.setProperty('--point-curtain-edge', edge + 'px');
        scene.style.setProperty('--point-curtain-cover', 100 * clamp((edge - photoTop) / Math.max(1, photo.height)) + '%');
        scene.style.setProperty('--point-curtain-title-shift', -boardHeight * progress + 'px');
        scene.style.setProperty('--point-complex-card-shift', Math.max(0, boardHeight - height) + 'px');
        scene.classList.toggle('point-complex-interactive', progress >= .85);
        const covered = initialInert || progress < .85;
        if (board.inert !== covered) board.inert = covered;
      },
      disable() {
        lastGeometry = undefined;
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

    const controls = [...gallery.querySelectorAll('[data-group-organism-role-value="slider-arrows-container"]')];
    for (const slide of slides) {
      const children = slide.querySelector(':scope > .tn-molecule')?.children ?? [];
      controls.push(...Array.from(children).filter((node) =>
        node.matches('.t396__elem, .t396__group') && node.dataset.elemType !== 'image'));
    }
    for (const element of controls) element.classList.add('point-finishing-control');
    const initialInert = gallery.inert;
    let lastOpacity;

    function setGalleryInert(inert) {
      if (gallery.inert === inert) return;
      gallery.inert = inert;
      gallery.dispatchEvent(new Event('point:slider-visibility', { bubbles: true }));
    }

    return {
      update(height) {
        const progress = scene.progress(height);
        const opacity = 1 - clamp(progress / .5);
        if (opacity === lastOpacity) return;
        lastOpacity = opacity;
        gallery.style.setProperty('--point-finishing-controls', opacity);
        gallery.classList.toggle('point-finishing-controls-hidden', opacity === 0);
        setGalleryInert(initialInert || progress >= .5);
      },
      disable() {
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
    let frame = 0;

    function update() {
      frame = 0;
      if (reducedMotion.matches) {
        for (const effect of effects) effect.disable?.();
        return;
      }

      const height = window.visualViewport?.height ?? window.innerHeight;
      for (const effect of effects) effect.update(height);
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function resize() {
      for (const effect of effects) effect.resize?.();
      queue();
    }

    if (window.ScrollTrigger) {
      window.ScrollTrigger.create({ start: 0, end: 'max', onUpdate: queue, onRefresh: queue });
    } else window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', resize, { passive: true });
    window.visualViewport?.addEventListener('resize', resize, { passive: true });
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
