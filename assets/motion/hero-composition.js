(() => {
  const root = document.documentElement;
  if (!location.hash && scrollY === 0 && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    root.classList.add('point-hero-loading');
    const controller = new AbortController();
    const options = { capture: true, passive: false, signal: controller.signal };
    const stop = (event) => {
      if (event.cancelable) event.preventDefault();
      event.stopImmediatePropagation();
    };
    for (const type of ['wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel']) {
      window.addEventListener(type, stop, options);
    }
    window.addEventListener('keydown', (event) => {
      if ([' ', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) stop(event);
    }, options);
    const smallScreen = matchMedia('(max-width: 767px)').matches;
    const deadline = setTimeout(() => {
      if (smallScreen) root.classList.add('point-hero-ready');
      root.classList.remove('point-hero-loading');
    }, smallScreen ? 1800 : 14000);
    const observer = new MutationObserver(() => {
      if (root.classList.contains('point-hero-loading')) return;
      clearTimeout(deadline);
      controller.abort();
      observer.disconnect();
    });
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  const copyIds = ['1796552122275', '1796552165992', '1796552261280', '1796552295091', '1796552344879'];
  const cardIds = [
    ['1796560323734', '1796560375235', '1796560420945', '1796560429949'],
    ['1796560449582', '1796560450796', '1796560452686', '1796560454317'],
    ['1796560454650', '1796560455314', '1796560456952', '1796560458778'],
    ['1796560459426', '1796560460160', '1796560461843', '1796560463412', '1796560463731'],
  ];
  const clamp = (number) => Math.min(1, Math.max(0, number));
  const cardStagger = 18;
  const cardDuration = 840;


  function revealMobileHero(carrier) {
    if (!root.classList.contains('point-hero-loading')) {
      root.classList.add('point-hero-ready');
      return;
    }
    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      window.clearTimeout(deadline);
      root.classList.add('point-hero-ready');
      window.setTimeout(() => root.classList.remove('point-hero-loading'), 240);
    };
    const prepare = () => {
      if (revealed || !root.classList.contains('point-hero-loading')) return;
      const background = getComputedStyle(carrier).backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      if (!background) {
        window.requestAnimationFrame(prepare);
        return;
      }
      const photo = new Image();
      photo.fetchPriority = 'high';
      photo.src = background;
      photo.decode().then(reveal, reveal);
    };
    const deadline = window.setTimeout(reveal, 850);
    prepare();
  }

  function init() {
    const iPhone = /\biPhone\b/.test(navigator.userAgent);
    if (window.gsap && window.ScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);
    const hero = document.getElementById('rec6576645801');
    const advantages = document.getElementById('rec6580571501');
    const form = document.getElementById('rec6580812501');
    if (!hero || !advantages || !form || hero.nextElementSibling !== advantages || advantages.nextElementSibling !== form) return;

    const artboard = (record) => record.querySelector(':scope > .t396 > .t396__artboard');
    const heroBoard = artboard(hero);
    const cardBoard = artboard(advantages);
    const formBoard = artboard(form);
    const carrier = heroBoard?.querySelector('.t396__carrier');
    const filter = heroBoard?.querySelector('.t396__filter');
    if (!carrier || !filter || !cardBoard || !formBoard) return;

    const getLayers = (board, ids) => ids.map((id) => board.querySelector(`[data-elem-id="${id}"]`));
    const copy = getLayers(heroBoard, copyIds);
    const heroButton = heroBoard.querySelector('[data-elem-id="1796552165992"]');
    const cards = cardIds.map((ids) => getLayers(cardBoard, ids));
    if (copy.some((node) => !node) || cards.some((layers) => layers.some((node) => !node))) return;

    const scene = document.createElement('div');
    scene.className = 'point-intro';
    const backdrop = document.createElement('div');
    backdrop.className = 'point-intro__backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    hero.before(scene);
    scene.append(backdrop, hero, advantages, form);

    const birdSource = document.querySelector('#rec6581628901 [data-elem-id="1796562887899"] img');
    const birdUrl = birdSource?.getAttribute('data-original') || birdSource?.getAttribute('src');
    if (birdUrl) {
      const bird = document.createElement('img');
      bird.className = 'point-intro__bird';
      bird.alt = '';
      bird.setAttribute('aria-hidden', 'true');
      bird.width = 300;
      bird.height = 308;
      bird.src = birdUrl;
      form.append(bird);
    }

    for (const layer of copy) layer.classList.add('point-intro__hero-layer');
    cards.forEach((layers, index) => {
      for (const layer of layers) {
        layer.classList.add('point-intro__card-layer');
        layer.style.setProperty('--point-card-angle', `${index % 2 ? 2 : -2}deg`);
      }
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!reducedMotion.matches && matchMedia('(max-width: 767px)').matches) {
      revealMobileHero(carrier);
    } else if (!reducedMotion.matches) {
      const silhouettes = [...hero.querySelectorAll(
        ':is([data-elem-id="1796642960720"], [data-elem-id="1796643079077"]) .tn-atom',
      )];
      const backgroundUrl = (element) => element
        && getComputedStyle(element).backgroundImage.match(/url\(["']?([^"')]+)["']?\)/)?.[1];
      let settled = false;

      function revealInterface() {
        root.classList.add('point-hero-ready');
      }

      function decode(url) {
        const image = new Image();
        image.fetchPriority = 'high';
        image.src = url;
        return image.decode();
      }

      function finishLoading(animate) {
        if (settled) return;
        settled = true;
        window.clearTimeout(loadDeadline);
        if (!animate || reducedMotion.matches || !window.gsap) {
          root.classList.add('point-hero-static');
          root.classList.remove('point-hero-loading');
          revealInterface();
          return;
        }
        root.classList.add('point-hero-loaded');
        const gsap = window.gsap;
        const bar = document.querySelector('#rec6581015701 > .t396 > .t396__artboard');
        const copy = hero.querySelectorAll('.point-intro__hero-layer:not([data-elem-id="1796552165992"])');
        gsap.timeline({ delay: .08, onComplete: () => root.classList.remove('point-hero-loading') })
          .fromTo(root, { '--point-hero-covered': '100%' }, {
            '--point-hero-covered': '0%', duration: .95, ease: 'power1.inOut',
          })
          .set(heroButton, { '--point-hero-cta-progress': 0 })
          .call(() => {
            root.classList.add('point-presentation-entering');
            revealInterface();
          })
          .from(bar, { opacity: 0, duration: .65, ease: 'power1.inOut', clearProps: 'opacity', immediateRender: false })
          .from(copy, {
            opacity: 0, y: 24, duration: .52, ease: 'power2.out',
            clearProps: 'opacity,transform', immediateRender: false,
          }, '<')
          .fromTo(heroButton, { '--point-hero-cta-progress': 0 }, {
            '--point-hero-cta-progress': 1, duration: .52, ease: 'power2.out',
            clearProps: '--point-hero-cta-progress', immediateRender: false,
          }, '<')
          .call(() => root.classList.remove('point-presentation-entering'), [], '<0.6');
      }

      function waitForImages() {
        if (settled) return;
        const mask = silhouettes.find((element) => element.getBoundingClientRect().width > 0);
        const urls = [backgroundUrl(carrier), backgroundUrl(mask)];
        if (urls.some((url) => !url)) {
          window.requestAnimationFrame(waitForImages);
          return;
        }
        Promise.all(urls.map(decode)).then(() => {
          const currentMask = silhouettes.find((element) => element.getBoundingClientRect().width > 0);
          if (urls[0] !== backgroundUrl(carrier) || urls[1] !== backgroundUrl(currentMask)) {
            waitForImages();
            return;
          }
          finishLoading(true);
        }, () => finishLoading(false));
      }

      const loadDeadline = window.setTimeout(() => finishLoading(false), 12000);
      waitForImages();
    }
    let frame = 0;
    let needsMeasure = true;
    let viewportHeight = 0;
    let maxRadius = 0;
    let travel = 0;
    let cardTween;
    let touch;
    let cardsReadyAt = 0;
    let lastWheelTime = -Infinity;
    let lastWheelDirection = 0;

    function destination(direction) {
      if (!scene.classList.contains('point-intro--active') || reducedMotion.matches
          || document.documentElement.classList.contains('point-menu-open')
          || document.querySelector('dialog[open], .t-popup_show')) return null;
      const top = window.scrollY + scene.getBoundingClientRect().top;
      const cardsTop = top + hero.offsetHeight;
      const position = window.scrollY;
      const edge = 12;
      if (position < top - edge || position > cardsTop + edge) return null;
      if (direction > 0 && position < cardsTop - edge) return cardsTop;
      if (direction < 0 && position > top + edge) return top;
      return null;
    }

    function play(target) {
      document.dispatchEvent(new Event('point:intro-travel'));
      if (!window.gsap) {
        window.scrollTo({ top: target, behavior: 'instant' });
        return;
      }
      const scroll = { top: window.scrollY };
      travel = window.gsap.to(scroll, {
        top: target, duration: .68, ease: 'power1.inOut',
        onUpdate: () => window.scrollTo({ top: scroll.top, behavior: 'instant' }),
        onComplete: () => { travel = 0; },
      });
    }

    function isEditing(target) {
      return target instanceof Element && target.closest('input, textarea, select, [contenteditable]');
    }

    function waitingForCards(direction, scrollDistance = 0) {
      if (direction <= 0 || performance.now() >= cardsReadyAt || reducedMotion.matches
          || document.documentElement.classList.contains('point-menu-open')
          || document.querySelector('dialog[open], .t-popup_show')) return false;
      const formTop = form.getBoundingClientRect().top;
      return formTop >= viewportHeight - 24
        && formTop <= viewportHeight + Math.max(viewportHeight * 0.3, scrollDistance);
    }

    window.addEventListener('wheel', (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || !event.deltaY
          || Math.abs(event.deltaX) > Math.abs(event.deltaY) || isEditing(event.target)) return;
      const direction = Math.sign(event.deltaY);
      const now = performance.now();
      const target = destination(direction);
      const scrollDistance = event.deltaY * (event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? viewportHeight : 1);
      if (event.cancelable && (travel || waitingForCards(direction, scrollDistance)
          || (target !== null && direction === lastWheelDirection && now - lastWheelTime < 155))) {
        event.preventDefault();
        lastWheelTime = now;
        return;
      }
      if (target === null || !event.cancelable) return;
      event.preventDefault();
      lastWheelDirection = direction;
      lastWheelTime = now;
      play(target);
    }, { passive: false });

    window.addEventListener('touchstart', (event) => {
      touch = !iPhone && event.touches.length === 1 && !isEditing(event.target) && scene.contains(event.target)
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY, captured: false }
        : null;
    }, { passive: true });
    window.addEventListener('touchmove', (event) => {
      if (!touch || event.touches.length !== 1 || !event.cancelable) return;
      if (touch.captured) {
        event.preventDefault();
        return;
      }
      const point = event.touches[0];
      const vertical = touch.y - point.clientY;
      if (Math.abs(vertical) < 9 || Math.abs(vertical) <= Math.abs(touch.x - point.clientX)) return;
      if (waitingForCards(Math.sign(vertical), vertical)) {
        event.preventDefault();
        return;
      }
      const target = destination(Math.sign(vertical));
      if (target === null && !travel) return;
      event.preventDefault();
      touch.captured = true;
      if (!travel) play(target);
    }, { passive: false });

    const downKeys = ['ArrowDown', 'PageDown', ' '];
    const upKeys = ['ArrowUp', 'PageUp'];
    window.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || isEditing(event.target)
          || (event.key === ' ' && event.target instanceof Element && event.target.closest('button, a'))) return;
      if (!downKeys.includes(event.key) && !upKeys.includes(event.key)) return;
      const direction = upKeys.includes(event.key) || (event.key === ' ' && event.shiftKey) ? -1 : 1;
      if (waitingForCards(direction, event.key === 'ArrowDown' ? 40 : viewportHeight)) {
        event.preventDefault();
        return;
      }
      const target = destination(direction);
      if (target === null && !travel) return;
      event.preventDefault();
      if (!travel && !event.repeat) play(target);
    });

    function hidePresentation(hidden) {
      if (scene.classList.contains('point-intro--hide-presentation') === hidden) return;
      scene.classList.toggle('point-intro--hide-presentation', hidden);
      document.dispatchEvent(new Event('point:intro-visibility'));
    }

    function measure() {
      const buttonBottom = heroButton.offsetTop + heroButton.offsetHeight;
      const compactRise = Math.max(0, buttonBottom - 30 - document.documentElement.clientHeight + 18);
      hero.style.setProperty('--point-hero-compact-rise', `${compactRise}px`);
      const imageStyle = getComputedStyle(carrier);
      const active = !reducedMotion.matches && imageStyle.backgroundImage !== 'none';
      scene.classList.toggle('point-intro--active', active);
      const compactCards = window.innerWidth >= 1024 && window.innerWidth < 1440;
      if (active) {
        const filterImage = getComputedStyle(filter).backgroundImage;
        backdrop.style.backgroundImage = filterImage === 'none'
          ? imageStyle.backgroundImage
          : `${filterImage}, ${imageStyle.backgroundImage}`;
        backdrop.style.backgroundPosition = imageStyle.backgroundPosition;
        const height = document.getElementById('point-scroll-viewport')?.offsetHeight || window.innerHeight;
        viewportHeight = Math.min(height, backdrop.getBoundingClientRect().height);
        maxRadius = Math.min(500, scene.clientWidth * (500 / 1920));
        scene.style.setProperty('--point-card-top', `${Math.min(0, viewportHeight - advantages.offsetHeight)}px`);
      }
      if (!active && !compactCards) return;

      // Every layer rotates around the center of its own card background.
      const header = document.querySelector('#rec6581015701 .t396__artboard');
      const room = Math.max(120, window.innerHeight - (header?.getBoundingClientRect().bottom || 0) - 64);
      scene.classList.add('point-intro--measuring');
      const pivots = cards.flatMap((layers) => {
        const cover = layers[0].getBoundingClientRect();
        const height = cover.height + cover.width * Math.sin(Math.PI / 90);
        const fit = compactCards && height ? Math.min(1, room / height) : 1;
        return layers.filter((layer) => layer.offsetWidth > 0).map((layer) => {
          const rect = layer.getBoundingClientRect();
          const scale = rect.width / layer.offsetWidth || 1;
          const x = (cover.left + cover.width / 2 - rect.left) / scale;
          const y = (cover.top + cover.height / 2 - rect.top) / scale;
          return [layer, `${x}px ${y}px`, fit];
        });
      });
      for (const [layer, pivot, fit] of pivots) {
        layer.style.transformOrigin = pivot;
        layer.style.setProperty('--point-card-fit', fit);
      }
      scene.classList.remove('point-intro--measuring');
    }

    function update() {
      frame = 0;
      if (needsMeasure) {
        needsMeasure = false;
        measure();
      }
      if (!scene.classList.contains('point-intro--active') || !viewportHeight) {
        hidePresentation(false);
        return;
      }

      const heroTop = hero.getBoundingClientRect().top;
      const formTop = form.getBoundingClientRect().top;
      const copyProgress = clamp(-heroTop / Math.min(350, viewportHeight * 0.39));
      const formProgress = clamp(1 - formTop / viewportHeight);
      const radius = maxRadius * clamp(formTop / (viewportHeight * (520 / 960)));
      const birdVisible = formProgress > 0 && formTop > 0;
      const cardsRaised = copyProgress === 1;
      if (cardsRaised !== scene.classList.contains('point-intro--cards-raised')) {
        if (cardsRaised) cardsReadyAt = performance.now() + cardDuration + cardStagger * (cards.length - 1);
        const gsap = window.gsap;
        if (gsap) {
          cardTween?.kill();
          cardTween = gsap.timeline();
          const order = cardsRaised ? cards : [...cards].reverse();
          order.forEach((layers, index) => {
            gsap.set(layers, { '--point-card-progress': (layerIndex, layer) =>
              getComputedStyle(layer).getPropertyValue('--point-card-progress').trim() });
            cardTween.to(layers, {
              '--point-card-progress': cardsRaised ? 0 : 1, duration: cardDuration / 1000, ease: 'power2.inOut',
            }, index * cardStagger / 1000);
          });
        }
      }
      scene.style.setProperty('--point-hero-opacity', `${1 - copyProgress}`);
      scene.style.setProperty('--point-hero-rise', `${-58 * copyProgress}px`);
      scene.style.setProperty('--point-form-radius', `${radius}px`);
      scene.classList.toggle('point-intro--bird-visible', birdVisible);
      scene.classList.toggle('point-intro--copy-out', copyProgress === 1);
      scene.classList.toggle('point-intro--cards-raised', cardsRaised);
      scene.classList.toggle('point-intro--form-covered', formTop <= 0);
      hidePresentation(copyProgress >= 0.15 && formTop > 0);
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function resize() {
      needsMeasure = true;
      queue();
    }

    const observer = new ResizeObserver(resize);
    for (const board of [heroBoard, cardBoard, formBoard]) observer.observe(board);
    if (window.ScrollTrigger && !iPhone) {
      window.ScrollTrigger.create({ trigger: scene, start: 'top bottom', end: 'bottom top', onUpdate: queue, onRefresh: queue });
    } else window.addEventListener('scroll', queue, { passive: true });
    document.addEventListener('point:menu-open', () => {
      travel?.kill?.();
      travel = 0;
    });
    reducedMotion.addEventListener('change', () => {
      if (!reducedMotion.matches) return;
      travel?.kill?.();
      travel = 0;
      cardTween?.progress(1).kill();
    });
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pageshow', resize);
    window.addEventListener('load', resize, { once: true });
    reducedMotion.addEventListener('change', resize);
    resize();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
