(() => {
  const clamp = (value) => Math.max(0, Math.min(1, value));

  function facadeEffect() {
    const section = document.getElementById('rec6581733201');
    if (!section) return null;

    const ids = ['1796563085584', '1796563087788', '1796563090191'];
    const photos = ids.map((id) => section.querySelector(`[data-elem-id="${id}"] .tn-atom`)).filter(Boolean);
    if (!photos.length) return null;

    return {
      update(height) {
        const endRadius = window.innerWidth < 640 ? 6 : 8;
        for (const photo of photos) {
          const box = photo.getBoundingClientRect();
          if (!box.height) continue;

          const progress = clamp((height * 0.94 - box.top) / (height * 0.66));
          const capsule = Math.min(box.width, box.height) / 2;
          const radius = capsule + (endRadius - capsule) * progress;
          photo.style.setProperty('--point-facade-radius', `${radius.toFixed(2)}px`);
          photo.classList.add('point-facade-photo');
        }
      },
    };
  }

  function residentsEffect() {
    const section = document.getElementById('rec6583351001');
    const board = section?.querySelector(':scope > .t396 > .t396__artboard');
    const photo = board?.querySelector('[data-elem-id="1796567313837"]');
    const pin = board?.querySelector('[data-elem-id="1796567318129"]');
    if (!photo || !pin) return null;

    // Corresponding points on the outside of the Figma pin and the full image.
    const pinShape = [[.5, 0], [.75, .07], [.93, .23], [1, .42], [.91, .64], [.74, .85],
      [.5, 1], [.26, .85], [.09, .64], [0, .42], [.07, .23], [.25, .07]];
    const fullShape = [[.5, 0], [.75, 0], [1, 0], [1, .4], [1, .7], [1, 1],
      [.5, 1], [0, 1], [0, .7], [0, .4], [0, 0], [.25, 0]];
    let geometry;
    photo.classList.add('point-residents-photo');

    function measure(height) {
      section.classList.remove('point-residents');
      const pinBox = pin.getBoundingClientRect();
      const photoBox = photo.getBoundingClientRect();
      const boardBox = board.getBoundingClientRect();
      if (!pinBox.width || !photoBox.width || !photoBox.height) return null;

      const imageHeight = Math.max(photoBox.height, height);
      const distance = Math.round(Math.max(300, height * .72));
      const startPoints = pinShape.map(([x, y]) => [
        (pinBox.left - photoBox.left + x * pinBox.width) / photoBox.width,
        (pinBox.top - boardBox.top + (y + .35) * pinBox.height) / imageHeight,
      ]);
      section.style.setProperty('--point-residents-height', Math.round(imageHeight) + 'px');
      section.style.setProperty('--point-residents-distance', distance + 'px');
      section.classList.add('point-residents');
      return { width: window.innerWidth, height, distance, startPoints };
    }

    return {
      update(height) {
        if (!geometry || geometry.width !== window.innerWidth || geometry.height !== height) {
          geometry = measure(height);
        }
        if (!geometry) return;

        const progress = clamp(-section.getBoundingClientRect().top / geometry.distance);
        const eased = 1 - (1 - progress) ** 2;
        const points = geometry.startPoints.map(([x, y], index) => {
          const [endX, endY] = fullShape[index];
          return [(x + (endX - x) * eased) * 100, (y + (endY - y) * eased) * 100]
            .map((value) => value.toFixed(2) + '%').join(' ');
        });
        photo.style.setProperty('--point-residents-clip', 'polygon(' + points.join(', ') + ')');
        photo.style.setProperty('--point-residents-opacity', clamp(progress / .08));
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
    return {
      before,
      after,
      progress(height) {
        scene.style.setProperty('--point-scene-top', Math.min(0, height - before.offsetHeight) + 'px');
        return clamp(1 - after.getBoundingClientRect().top / height);
      },
    };
  }

  function constructionEffect() {
    const scene = overlapScene('rec6586161101', 'rec6587461801');
    if (!scene) return null;

    return {
      update(height) {
        const progress = scene.progress(height);
        const radius = scene.after.clientWidth * (500 / 1920);
        const remaining = clamp((1 - progress) / .55);
        scene.after.style.setProperty('--point-construction-radius', Math.min(500, radius) * remaining + 'px');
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
    const photo = card.querySelector('[data-elem-id="1796572907164"] .tn-atom');
    if (!board || !slides.length || !photo) return null;
    const scene = overlapScene(gallery.id, card.id);
    if (!scene) return null;

    // Tilda's Zero Block and slider files load asynchronously and may arrive in either order.
    window.t_onFuncLoad?.('t_zeroSlider__init', () => {
      if (carousel.querySelector('.t-zero-slider__viewport')) return;
      window.t_zeroSlider__init(carousel.id || carousel.dataset.groupId, board);
    });

    const controls = [...gallery.querySelectorAll('[data-group-organism-role-value="slider-arrows-container"]')];
    for (const slide of slides) {
      const children = slide.querySelector(':scope > .tn-molecule')?.children ?? [];
      controls.push(...Array.from(children).filter((node) =>
        node.matches('.t396__elem, .t396__group') && node.dataset.elemType !== 'image'));
    }
    for (const element of controls) element.classList.add('point-finishing-control');
    const initialInert = gallery.inert;
    let currentImage;

    function syncPhoto() {
      const track = (carousel.querySelector('.t-zero-slider__viewport') || carousel).getBoundingClientRect();
      const center = (track.left + track.right) / 2;
      let distance = Infinity;
      let active;
      for (const slide of slides) {
        const box = slide.getBoundingClientRect();
        if (!box.width) continue;
        const offset = Math.abs((box.left + box.right) / 2 - center);
        if (offset < distance) {
          active = slide;
          distance = offset;
        }
      }
      const img = active?.querySelector('[data-elem-type="image"] img');
      const source = img?.getAttribute('data-original') || img?.currentSrc;
      if (!source || source === currentImage) return;

      currentImage = source;
      photo.style.setProperty('--point-finishing-image', 'url(' + JSON.stringify(source) + ')');
      photo.classList.add('point-finishing-photo');
    }

    return {
      update(height) {
        const progress = scene.progress(height);
        const opacity = 1 - clamp(progress / .5);
        gallery.style.setProperty('--point-finishing-controls', opacity);
        gallery.classList.toggle('point-finishing-controls-hidden', opacity === 0);
        gallery.inert = initialInert || progress >= .5;
        if (progress) syncPhoto();
        const backgroundOpacity = window.innerWidth < 640 ? clamp(progress / .25) : clamp((progress - .62) / .34);
        photo.style.setProperty('--point-finishing-photo-opacity', backgroundOpacity);
      },
      disable() {
        gallery.inert = initialInert;
      },
    };
  }

  function init() {
    const effects = [facadeEffect(), residentsEffect(), constructionEffect(), finishingEffect()].filter(Boolean);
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

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    window.visualViewport?.addEventListener('resize', queue, { passive: true });
    window.addEventListener('load', queue, { once: true });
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
