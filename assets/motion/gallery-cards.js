(() => {
  const selector = '[data-group-organism-role-value="slider"]';
  const comfortDuration = 680;
  const comfortEasing = 'cubic-bezier(.45, 0, .2, 1)';
  const photosInDeck = '[data-group-organism-role-value="slider-slide"] [data-elem-type="image"]';
  const temporaryLobbyPhoto = 'https://www.figma.com/api/mcp/asset/0405d7c4-976b-4cc9-af55-69908b991483/40b43.png';
  const originalLobbyPhoto = 'https://raw.githubusercontent.com/MyCode07/Point-codex/c3383906d6cb55ec3722c0f2c3aad8bc81489b0d/assets/comfort/lobby-side-a.jpg';

  const slideRole = '[data-group-organism-role-value="slider-slide"]';
  const comfortHeadings = [
    'Дизайнерское лобби\nс мягкой зоной ожидания',
    'Буккроссинг',
    'Сквозные проходы',
    'Безбарьерная среда',
  ];
  const comfortDescription = 'Должно быть предусмотрено текстовое описание зон (входная группа, колясочные, переговорная)';
  const fullScreenImages = {
    rec6582701801: [
      null,
      'https://static.tildacdn.com/tila6564-6433-4938-b561-643665313565/yard-area-2.png',
    ],
    rec6585118001: [
      'https://static.tildacdn.com/tila3531-3936-4937-b331-623762646166/finish-stage-1.jpg',
      'https://static.tildacdn.com/tila3439-3762-4936-b931-336561353730/finish-stage-2.jpg',
      'https://static.tildacdn.com/tila3565-3139-4134-b431-656639363962/finish-stage-3.png',
      null,
      'https://static.tildacdn.com/tila6366-6338-4062-b264-326137653138/finish-stage-5.jpg',
    ],
  };

  function renderStationaryCaption(carousel, comfort = false, urls = []) {
    const slides = [...carousel.querySelectorAll(slideRole)];
    const directions = ['prev', 'next'];
    const original = directions.map((direction) => carousel.querySelector(
      `[data-group-organism-role-value="slider-arrow-${direction}"]`,
    ));
    const viewport = carousel.querySelector('.t-zero-slider__viewport');
    if (!slides.length || !viewport || original.some((arrow) => !arrow)) return;

    const copies = slides.map((slide) => [...slide.querySelectorAll('[data-elem-type="text"] .tn-atom')]
      .filter((atom) => atom.textContent.trim() && !/^\d+\s*\/\s*\d+$/.test(atom.textContent.trim())));
    if (copies.some((copy) => !copy.length)) return;
    const firstImage = slides[0].querySelector('[data-elem-type="image"]');
    if (!firstImage) return;

    const photoFrame = comfort ? null : document.createElement('div');
    if (photoFrame) {
      photoFrame.className = 'point-gallery-photo-frame';
      photoFrame.setAttribute('aria-hidden', 'true');
      carousel.append(photoFrame);
    }

    const caption = document.createElement('div');
    caption.className = 'point-stationary-caption';
    if (carousel.closest('#rec6585118001')) caption.classList.add('point-finishing-control');
    const copy = document.createElement('div');
    copy.className = 'point-stationary-copy';
    copy.setAttribute('aria-live', 'polite');
    const controls = document.createElement('div');
    controls.className = 'point-stationary-controls';
    const counter = document.createElement('output');
    const buttons = directions.map((direction, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `point-stationary-arrow point-stationary-arrow--${direction}`;
      button.setAttribute('aria-label', index ? 'Следующий слайд' : 'Предыдущий слайд');
      const source = original[index].querySelector('img');
      if (source) {
        const icon = document.createElement('img');
        icon.alt = '';
        icon.src = source.dataset.original || source.src;
        button.append(icon);
      } else {
        button.textContent = index ? '→' : '←';
      }
      button.addEventListener('click', () => go(current + (index ? 1 : -1)));
      return button;
    });
    controls.append(buttons[0], counter, buttons[1]);
    caption.append(copy, controls);
    carousel.append(caption);
    carousel.classList.add('point-stationary-slider');
    const artboard = carousel.closest('.t396__artboard');

    const align = () => {
      const parent = carousel.getBoundingClientRect();
      const photo = firstImage.getBoundingClientRect();
      const ratio = parent.width / carousel.offsetWidth || 1;
      caption.style.setProperty('--point-stationary-photo-bottom', `${(photo.bottom - parent.top) / ratio}px`);
      if (photoFrame) {
        artboard?.style.setProperty('--point-gallery-slider-start',
          `${(parent.top - artboard.getBoundingClientRect().top) / ratio}px`);
        Object.assign(photoFrame.style, {
          left: `${(photo.left - parent.left + viewport.scrollLeft * ratio) / ratio}px`,
          top: `${(photo.top - parent.top) / ratio}px`,
          width: `${photo.width / ratio}px`,
          height: `${photo.height / ratio}px`,
        });
      }
    };
    new ResizeObserver(align).observe(carousel);
    new ResizeObserver(align).observe(viewport);
    align();

    let current = -1;
    let settle;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const iphoneComfort = comfort && document.documentElement.classList.contains('point-iphone');
    let captionAnimation;
    function render(index) {
      if (index === current) return;
      const hadSlide = current !== -1;
      current = index;
      carousel.dataset.pointSlide = String(index);
      const parts = comfort ? [
        Object.assign(document.createElement('h3'), { textContent: comfortHeadings[index] }),
        Object.assign(document.createElement('p'), { textContent: comfortDescription }),
      ] : copies[index].map((source, part) => {
        const node = document.createElement(part ? 'p' : 'h3');
        node.innerHTML = source.innerHTML;
        return node;
      });
      counter.value = `${index + 1}/${slides.length}`;
      buttons[0].disabled = index === 0;
      buttons[1].disabled = index === slides.length - 1;
      if (iphoneComfort && hadSlide && !motion.matches) {
        const opacity = getComputedStyle(copy).opacity;
        const exitDuration = 140;
        captionAnimation?.cancel();
        const exit = copy.animate([{ opacity }, { opacity: 0 }], {
          duration: exitDuration, easing: 'ease-in', fill: 'forwards',
        });
        captionAnimation = exit;
        exit.onfinish = () => {
          copy.replaceChildren(...parts);
          exit.cancel();
          captionAnimation = copy.animate(
            [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }],
            { duration: comfortDuration - exitDuration, easing: comfortEasing, fill: 'backwards' },
          );
        };
        return;
      }
      captionAnimation?.cancel();
      copy.replaceChildren(...parts);
      if (comfort && hadSlide && !motion.matches) window.gsap?.fromTo(
        copy, { clipPath: 'inset(100% 0 0 0)' }, {
          clipPath: 'inset(0% 0 0 0)', duration: .62, ease: 'power2.out', overwrite: true, clearProps: 'clipPath',
        },
      );
    }

    function slideStart(index) {
      return slides[index].offsetLeft - slides[0].offsetLeft;
    }

    const showPhoto = photoFrame && connectPhotoFrame(photoFrame, viewport, firstImage, slides, urls, motion, render);

    function go(requested) {
      const index = Math.max(0, Math.min(slides.length - 1, requested));
      if (showPhoto) {
        showPhoto(index);
        return;
      }
      const left = slideStart(index);
      window.clearTimeout(settle);
      render(index);
      const instant = comfort || motion.matches;
      viewport.scrollTo({ left, behavior: instant ? 'instant' : 'smooth' });
      settle = window.setTimeout(() => {
        if (Math.abs(viewport.scrollLeft - left) > 2) viewport.scrollTo({ left, behavior: 'instant' });
        settle = undefined;
      }, instant ? 80 : 550);
    }

    viewport.addEventListener('scroll', () => {
      if (showPhoto || settle !== undefined) return;
      const closest = slides.reduce((best, _, index) =>
        Math.abs(slideStart(index) - viewport.scrollLeft) < Math.abs(slideStart(best) - viewport.scrollLeft) ? index : best, 0);
      render(closest);
    }, { passive: true });
    caption.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      go(current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    render(0);
    document.dispatchEvent(new Event("point:slider-visibility"));
    return go;
  }

  function connectPhotoFrame(frame, viewport, firstImage, slides, urls, motion, updateCaption) {
    viewport.inert = true;
    const images = slides.map((slide, index) => {
      const image = slide.querySelector('[data-elem-type="image"] img');
      return urls[index] || image?.dataset.original || image?.src;
    });
    const sourceAtom = firstImage.querySelector('.tn-atom');
    let current = 0;
    let requested = 0;
    let active;
    let switching = false;
    let touch;
    const prepared = new Map();
    const radius = () => frame.style.setProperty('--point-photo-radius',
      sourceAtom?.style.getPropertyValue('--point-photo-radius') || '0px');
    if (sourceAtom) new MutationObserver(radius).observe(sourceAtom, { attributes: true, attributeFilter: ['style'] });
    radius();

    function prepare(index) {
      if (prepared.has(index)) return prepared.get(index);
      const photo = new Image();
      photo.alt = '';
      photo.draggable = false;
      if (!images[index]) return Promise.reject(new Error('Slide image is missing'));
      photo.src = images[index];
      const loading = photo.decode().then(() => photo).catch((error) => {
        prepared.delete(index);
        throw error;
      });
      prepared.set(index, loading);
      return loading;
    }

    let initial;
    function mount() {
      initial ??= prepare(0).then((photo) => {
        frame.append(photo);
        active = photo;
        viewport.classList.add('point-gallery-native-hidden');
        prepare(1).catch(() => {});
      }).catch(() => { initial = undefined; });
      return initial;
    }

    async function show(index) {
      requested = index;
      if (switching) return;
      switching = true;
      try {
        await mount();
        if (!active) return;
        while (requested !== current) {
          const next = requested;
          const photo = await prepare(next);
          if (next !== requested) continue;
          const direction = next > current ? 1 : -1;
          frame.append(photo);
          updateCaption(next);
          if (!motion.matches && window.gsap) {
            await window.gsap.timeline({ defaults: { duration: .68, ease: 'power2.out' } })
              .fromTo(photo, { xPercent: direction * 100 }, { xPercent: 0, clearProps: 'transform' }, 0)
              .to(active, { xPercent: direction * -100 }, 0);
          }
          active.remove();
          active = photo;
          current = next;
          if (images[current + direction]) prepare(current + direction).catch(() => {});
        }
      } catch {
        requested = current;
      } finally {
        switching = false;
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      mount();
    }, { rootMargin: '700px' });
    observer.observe(frame);

    frame.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
      frame.setPointerCapture(event.pointerId);
    });
    frame.addEventListener('pointerup', (event) => {
      if (!touch || event.pointerId !== touch.id) return;
      const dx = event.clientX - touch.x;
      const dy = event.clientY - touch.y;
      touch = null;
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
        show(Math.max(0, Math.min(images.length - 1, requested + (dx < 0 ? 1 : -1))));
      }
    });
    frame.addEventListener('pointercancel', () => { touch = null; });
    return show;
  }

  function connectSlider(carousel, attach) {
    if (!carousel) return;
    const watcher = new MutationObserver(connect);
    function connect() {
      const viewport = carousel.querySelector('.t-zero-slider__viewport');
      if (!viewport) return;
      watcher.disconnect();
      attach(viewport);
    }
    watcher.observe(carousel, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    connect();
  }

  function renderComfortDeck() {
    const carousel = document.querySelector(`#rec6583464201 ${selector}`);
    if (!carousel) return;

    function attach(viewport) {
      const photos = [...carousel.querySelectorAll(photosInDeck)];
      if (photos.length !== 4) return;
      const descriptions = [
        'Мягкая зона для ожидания в лобби.',
        'Место для обмена книгами.',
        'Сквозной маршрут через дом.',
        'Проходы с учётом потребностей маломобильных жителей.',
      ];
      photos.forEach((photo, index) => {
        const slide = photo.closest('[data-group-organism-role-value="slider-slide"]');
        const placeholder = [...slide.querySelectorAll('[data-elem-type="text"] .tn-atom')]
          .find((element) => element.textContent.includes('Должно быть предусмотрено текстовое описание'));
        if (placeholder) placeholder.textContent = descriptions[index];
      });
      const urls = photos.map((photo) => {
        const image = photo.querySelector('img');
        const source = image?.dataset.original || image?.getAttribute('src');
        return source === temporaryLobbyPhoto ? originalLobbyPhoto : source;
      });
      const fallback = urls.find(Boolean);
      if (!fallback) return;

      const deck = document.createElement('div');
      deck.className = 'point-comfort-deck';
      deck.setAttribute('aria-hidden', 'true');
      const cards = urls.map((url) => {
        const image = document.createElement('img');
        image.alt = '';
        image.draggable = false;
        image.loading = 'lazy';
        image.decoding = 'async';
        image.src = url || fallback;
        image.addEventListener('error', () => {
          if (image.getAttribute('src') !== fallback) image.src = fallback;
        }, { once: true });
        deck.append(image);
        return image;
      });
      carousel.append(deck);
      for (const photo of photos) photo.classList.add('point-comfort-source');
      viewport.classList.add('point-comfort-viewport');
      viewport.parentElement.classList.add('point-comfort-slides');
      const go = renderStationaryCaption(carousel, true);
      const caption = carousel.querySelector('.point-stationary-caption');
      const iPhone = document.documentElement.classList.contains('point-iphone');
      const motion = matchMedia('(prefers-reduced-motion: reduce)');

      let frame = 0;
      let scale = 1;
      let step = 1;
      let deckWidth = 1;
      let deckHeight = 1;
      let leftLimit = -Infinity;
      let rightLimit = Infinity;
      let swipe;
      let displayed;
      let outgoing;
      let crossfade;
      let revealFrom = -1;
      let reveal;
      function position() {
        const current = Number(carousel.dataset.pointSlide) || 0;
        const previous = displayed;
        const changed = current !== previous && cards[previous];
        const animate = changed && !motion.matches;
        if (iPhone && changed) {
          reveal?.cancel();
          revealFrom = animate ? previous : -1;
        } else if (animate && window.gsap) {
          crossfade?.kill();
          outgoing?.remove();
          const overlay = cards[previous].cloneNode(false);
          overlay.style.transform = getComputedStyle(cards[previous]).transform;
          overlay.style.transition = 'none';
          overlay.style.zIndex = '60';
          deck.append(overlay);
          outgoing = overlay;
          crossfade = window.gsap.to(overlay, {
            opacity: 0, duration: .68, ease: 'power2.inOut',
            onComplete: () => overlay.remove(),
          });
        }
        displayed = current;
        for (const [index, card] of cards.entries()) {
          const offset = index - current;
          const depth = Math.min(1, Math.abs(offset));
          const angle = (index % 2 ? -5 : 5) * depth;
          const size = 1 - .025 * depth;
          const radians = Math.abs(angle) * Math.PI / 180;
          const extent = (deckWidth * Math.cos(radians) + deckHeight * Math.sin(radians)) / 2;
          const room = Math.min(deckWidth / 2 - leftLimit, rightLimit - deckWidth / 2);
          const fit = Math.max(0, Math.min(size, room / extent));
          card.style.transform = `rotate(${angle}deg) scale(${fit})`;
          card.style.zIndex = String(index === revealFrom ? 49 : 50 - Math.round(Math.abs(offset) * 10));
        }
        if (iPhone && animate) {
          // Keep the two photos opaque as the next card covers the previous one.
          const forward = current > previous;
          const start = forward ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';
          reveal = cards[current].animate(
            [{ clipPath: start, translate: forward ? '18px 0' : '-18px 0' },
              { clipPath: 'inset(0% 0% 0% 0%)', translate: '0 0' }],
            { duration: comfortDuration, easing: comfortEasing, fill: 'backwards' },
          );
          reveal.onfinish = () => { revealFrom = -1; position(); };
        }
      }
      new MutationObserver(position).observe(carousel, { attributes: true, attributeFilter: ['data-point-slide'] });

      function measure() {
        const rail = carousel.getBoundingClientRect();
        const view = viewport.getBoundingClientRect();
        const first = photos[0].getBoundingClientRect();
        const second = photos[1].getBoundingClientRect();
        const ratio = rail.width / carousel.offsetWidth || 1;
        scale = view.width / viewport.clientWidth || 1;
        step = Math.abs(second.left - first.left) || first.width || 1;
        deckWidth = first.width || 1;
        deckHeight = first.height || 1;
        const artboard = carousel.closest('.t396__artboard');
        const board = artboard?.getBoundingClientRect();
        if (board) {
          const origin = first.left + viewport.scrollLeft * scale;
          const columnStart = board.left + (window.innerWidth >= 1024 ? board.width / 2 : 0);
          leftLimit = columnStart + 12 - origin;
          rightLimit = board.right - 12 - origin;
        }
        let deckLeft = first.left - rail.left + viewport.scrollLeft * scale;
        let deckTop = first.top - rail.top;
        carousel.style.removeProperty('--point-comfort-caption-left');
        if (board && window.innerWidth >= 1440 && window.innerWidth < 1920) {
          const header = document.querySelector('#rec6581015701 .t396__artboard');
          const safeTop = (header?.getBoundingClientRect().bottom || 0) + 24;
          deckTop = safeTop - (rail.top - board.top);
          const room = window.innerHeight - safeTop - 188;
          const fit = Math.max(.25, Math.min(.77, room / deckHeight));
          deckLeft += deckWidth * (1 - fit) / 2;
          leftLimit -= deckWidth * (1 - fit) / 2;
          rightLimit -= deckWidth * (1 - fit) / 2;
          deckWidth *= fit;
          deckHeight *= fit;
          const captionSpace = (caption?.offsetHeight || 120) + 34;
          const center = (safeTop + board.height - 24) / 2;
          deckTop = center - (deckHeight + captionSpace) / 2 - (rail.top - board.top);
          const heading = artboard.querySelector('[data-elem-id="1796567674167"]');
          const body = artboard.querySelector('[data-elem-id="1796567677299"]');
          if (heading && body) {
            const previousShift = parseFloat(artboard.style.getPropertyValue('--point-comfort-copy-shift')) || 0;
            const copyTop = heading.offsetTop;
            const copyBottom = body.offsetTop + body.offsetHeight;
            artboard.style.setProperty('--point-comfort-copy-shift', `${previousShift + center - (copyTop + copyBottom) / 2}px`);
          }
          carousel.style.setProperty('--point-comfort-deck-bottom', `${(deckTop + deckHeight) / ratio}px`);
        } else {
          carousel.style.removeProperty('--point-comfort-deck-bottom');
          if (board && window.innerWidth >= 768 && window.innerWidth < 1440) {
            let fit = Math.min(1.4, Math.min(window.innerWidth < 1024 ? 280 : 560, board.width - 80) / deckWidth);
            if (window.innerWidth >= 1024) {
              const header = document.querySelector('#rec6581015701 .t396__artboard');
              const captionSpace = (caption?.offsetHeight || 140) * ratio + 34;
              const safeSpace = (header?.getBoundingClientRect().bottom || 0) + 88;
              const available = Math.max(100, window.innerHeight - safeSpace - captionSpace);
              fit = Math.min(fit, available / deckHeight);
              const bottom = rail.top - board.top + deckTop + deckHeight * fit + captionSpace + 48;
              artboard.style.setProperty('--point-comfort-height', `${Math.ceil(bottom)}px`);
            }
            deckWidth *= fit;
            deckHeight *= fit;
            const centeredLeft = (board.width - deckWidth) / 2;
            deckLeft = board.left + centeredLeft - rail.left;
            leftLimit = 12 - centeredLeft;
            rightLimit = board.width - 12 - centeredLeft;
            carousel.style.setProperty('--point-comfort-caption-left', `${(deckLeft + deckWidth / 2) / ratio}px`);
            carousel.style.setProperty('--point-comfort-deck-bottom', `${(deckTop + deckHeight) / ratio}px`);
          }
        }
        Object.assign(deck.style, {
          left: deckLeft / ratio + 'px',
          top: deckTop / ratio + 'px',
          width: deckWidth / ratio + 'px',
          height: deckHeight / ratio + 'px',
        });
        position();
      }

      viewport.addEventListener('scroll', () => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => { frame = 0; position(); });
      }, { passive: true });
      viewport.addEventListener('touchstart', (event) => {
        const touch = event.touches[0];
        swipe = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY, from: viewport.scrollLeft } : null;
      }, { passive: true, capture: iPhone });
      viewport.addEventListener('touchmove', (event) => {
        if (!swipe || event.touches.length !== 1) return;
        const touch = event.touches[0];
        const dx = touch.clientX - swipe.x;
        const dy = touch.clientY - swipe.y;
        if (iPhone && !swipe.horizontal) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) <= 9) return;
          if (Math.abs(dy) >= Math.abs(dx)) {
            swipe = null;
            return;
          }
          swipe.horizontal = true;
        }
        if (swipe.horizontal || (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy))) {
          if (event.cancelable) event.preventDefault();
          if (iPhone && go) event.stopImmediatePropagation();
        }
      }, { passive: false, capture: iPhone });
      viewport.addEventListener('touchend', (event) => {
        if (!swipe) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - swipe.x;
        const dy = touch.clientY - swipe.y;
        const distance = step / scale;
        const start = iPhone && go ? displayed : Math.round(swipe.from / distance);
        swipe = null;
        if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
          const next = Math.max(0, Math.min(cards.length - 1, start + (dx < 0 ? 1 : -1)));
          if (iPhone && go) {
            event.stopImmediatePropagation();
            go(next);
          } else {
            viewport.scrollTo({ left: next * distance, behavior: motion.matches ? 'instant' : 'smooth' });
          }
        }
      }, { passive: true, capture: iPhone });
      viewport.addEventListener('touchcancel', () => { swipe = null; }, { passive: true });
      const observer = new ResizeObserver(measure);
      observer.observe(carousel);
      if (caption) observer.observe(caption);
      window.addEventListener('resize', measure, { passive: true });
      window.addEventListener('load', measure, { once: true });
      measure();
    }

    connectSlider(carousel, attach);
  }

  function renderAmenityGallery(layer, name, arrowUrl) {
    const atom = layer?.querySelector('.tn-atom');
    const original = atom?.querySelector('img');
    const source = original?.dataset.original || original?.getAttribute('src');
    if (!source) return;

    const gallery = document.createElement('div');
    gallery.className = 'point-amenity-gallery';
    gallery.setAttribute('aria-label', name);
    gallery.setAttribute('role', 'group');
    gallery.innerHTML = `
      <div class="point-amenity-track"></div>
      <div class="point-amenity-nav">
        <button class="point-amenity-prev" type="button" aria-label="Предыдущее фото"></button>
        <output aria-live="polite">1/4</output>
        <button class="point-amenity-next" type="button" aria-label="Следующее фото"></button>
      </div>`;
    const track = gallery.querySelector('.point-amenity-track');
    const counter = gallery.querySelector('output');
    const controls = [...gallery.querySelectorAll('button')];
    const slides = Array.from({ length: 4 }, (_, index) => {
      const image = document.createElement('img');
      image.src = source;
      image.alt = name;
      image.loading = 'lazy';
      image.draggable = false;
      image.setAttribute('aria-hidden', String(index !== 0));
      track.append(image);
      return image;
    });
    let current = 0;
    let swipe;

    function show(index) {
      current = Math.max(0, Math.min(slides.length - 1, index));
      track.style.transform = `translateX(${-100 * current}%)`;
      slides.forEach((slide, number) => slide.setAttribute('aria-hidden', String(number !== current)));
      counter.value = `${current + 1}/${slides.length}`;
      controls[0].setAttribute('aria-disabled', String(current === 0));
      controls[1].setAttribute('aria-disabled', String(current === slides.length - 1));
    }

    controls.forEach((button, index) => {
      const icon = document.createElement('img');
      if (arrowUrl) icon.src = arrowUrl;
      icon.alt = '';
      button.append(icon);
      button.addEventListener('click', () => show(current + (index ? 1 : -1)));
    });
    gallery.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      show(current + (event.key === 'ArrowRight' ? 1 : -1));
    });
    gallery.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
      swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
      gallery.setPointerCapture(event.pointerId);
    });
    gallery.addEventListener('pointerup', (event) => {
      if (!swipe || swipe.id !== event.pointerId) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      swipe = null;
      if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
    });
    gallery.addEventListener('pointercancel', () => { swipe = null; });
    original.classList.add('point-amenity-source');
    atom.append(gallery);
    show(0);
  }

  function init() {
    renderComfortDeck();
    for (const [id, urls] of Object.entries(fullScreenImages)) {
      const carousel = document.getElementById(id)?.querySelector(selector);
      connectSlider(carousel, () => renderStationaryCaption(carousel, false, urls));
    }
    const arrow = document.querySelector('#rec6582701801 [data-group-organism-role-value="slider-arrow-next"] img');
    const arrowUrl = arrow?.dataset.original || arrow?.getAttribute('src');
    const amenities = document.getElementById('rec6586161101');
    const layer = (id) => amenities?.querySelector(`[data-elem-id="${id}"]`);
    renderAmenityGallery(layer('1796578101526'), 'Паркинг', arrowUrl);
    renderAmenityGallery(layer('1796578103436'), 'Келлеры', arrowUrl);
    document.dispatchEvent(new Event('point:slider-visibility'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
