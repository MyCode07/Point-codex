(() => {
  const selector = '[data-group-organism-role-value="slider"]';
  const photosInDeck = '[data-group-organism-role-value="slider-slide"] [data-elem-type="image"]';

  const slideRole = '[data-group-organism-role-value="slider-slide"]';
  const comfortHeadings = [
    'Дизайнерское лобби\nс мягкой зоной ожидания',
    'Буккроссинг',
    'Сквозные проходы',
    'Безбарьерная среда',
  ];
  const comfortDescriptions = [
    'Мягкая зона для ожидания в лобби.',
    'Место для обмена книгами.',
    'Сквозной маршрут через дом.',
    'Проходы с учётом потребностей маломобильных жителей.',
  ];
  const mobileGalleryPhotos = new Map([
    ['https://static.tildacdn.com/tila6330-6133-4765-a439-343133356662/courtyard-render.png',
      'https://static.tildacdn.com/tila6136-3333-4465-b539-313463396530/courtyard-render-mob.jpg'],
    ['https://static.tildacdn.com/tila6564-6433-4938-b561-643665313565/yard-area-2.png',
      'https://static.tildacdn.com/tila3433-6664-4564-b531-643036346664/yard-area-2-mobile-1.jpg'],
  ]);
  const fullScreenImages = {
    rec6582701801: [
      null,
      'https://static.tildacdn.com/tila6564-6433-4938-b561-643665313565/yard-area-2.png',
    ],
    rec6585118001: [
      'https://static.tildacdn.com/tila3164-3837-4064-b164-636534363465/point42-finish-1.jpg',
      'https://static.tildacdn.com/tila6435-3462-4665-b732-633337656164/point42-finish-2.jpg',
      null,
      'https://static.tildacdn.com/tila3166-6535-4061-a531-393962633730/point42-finish-4.jpg',
      'https://static.tildacdn.com/tila6134-3736-4434-a537-336564363230/point42-finish-5.jpg',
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
    function render(index) {
      if (index === current) return;
      const hadSlide = current !== -1;
      current = index;
      carousel.dataset.pointSlide = String(index);
      const parts = comfort ? [
        Object.assign(document.createElement('h3'), { textContent: comfortHeadings[index] }),
        Object.assign(document.createElement('p'), { textContent: comfortDescriptions[index] }),
      ] : copies[index].map((source, part) => {
        const node = document.createElement(part ? 'p' : 'h3');
        node.innerHTML = source.innerHTML;
        return node;
      });
      copy.replaceChildren(...parts);
      counter.value = `${index + 1}/${slides.length}`;
      buttons[0].disabled = index === 0;
      buttons[1].disabled = index === slides.length - 1;
      if (comfort && hadSlide && !motion.matches) window.gsap?.fromTo(
        copy, { clipPath: 'inset(100% 0 0 0)' }, {
          clipPath: 'inset(0% 0 0 0)', duration: .62, ease: 'power2.out', overwrite: true, clearProps: 'clipPath',
        },
      );
    }

    function slideStart(index) {
      return slides[index].offsetLeft - slides[0].offsetLeft;
    }

    const showPhoto = photoFrame && connectPhotoFrame(photoFrame, caption, viewport, firstImage, slides, urls, motion, render);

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

  function connectPhotoFrame(frame, caption, viewport, firstImage, slides, urls, motion, updateCaption) {
    viewport.inert = true;
    const images = slides.map((slide, index) => {
      const image = slide.querySelector('[data-elem-type="image"] img');
      if (image && urls[index]?.includes('/point42-finish-')) {
        image.dataset.original = urls[index];
        if (index === 0) image.src = mobilePhoto(urls[index]);
      }
      return urls[index] || image?.dataset.original || image?.src;
    });
    const sourceAtom = firstImage.querySelector('.tn-atom');
    const sourceImage = firstImage.querySelector('img');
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

    function mobilePhoto(url) {
      if (window.innerWidth >= 768) return url;
      if (mobileGalleryPhotos.has(url)) return mobileGalleryPhotos.get(url);
      if (!/^https:\/\/static\.tildacdn\.(?:com|net|pub)\/[^/]+\/[^/?]+\.(?:jpe?g|webp)$/i.test(url)) return url;
      const pixels = (frame.clientWidth || window.innerWidth) * window.devicePixelRatio;
      const width = Math.min(1200, Math.max(640, Math.ceil(pixels / 160) * 160));
      const split = url.lastIndexOf('/');
      return `${url.slice(0, split)}/-/resize/${width}x/${url.slice(split + 1)}`;
    }

    function prepare(index) {
      if (prepared.has(index)) return prepared.get(index);
      const photo = new Image();
      photo.alt = '';
      photo.draggable = false;
      const original = images[index];
      if (!original) return Promise.reject(new Error('Slide image is missing'));
      const chosen = mobilePhoto(original);
      photo.src = chosen;
      const full = photo.decode().catch((error) => {
        if (chosen === original) throw error;
        photo.src = original;
        return photo.decode();
      }).then(() => photo);
      // The courtyard has dedicated 1200 px copies. Use them if the large PNG stalls.
      const small = mobileGalleryPhotos.get(original);
      let timer;
      const loading = (small && small !== chosen ? Promise.any([full, new Promise((resolve, reject) => {
        timer = setTimeout(() => {
          const preview = new Image();
          preview.alt = '';
          preview.draggable = false;
          preview.src = small;
          preview.decode().then(() => resolve(preview), reject);
        }, 1500);
      })]).then((ready) => {
        clearTimeout(timer);
        if (ready !== photo) full.then(() => { ready.src = original; }).catch(() => {});
        return ready;
      }) : full).catch((error) => {
        prepared.delete(index);
        throw error;
      });
      prepared.set(index, loading);
      return loading;
    }

    let initial;
    function mount() {
      if (active) return initial;
      if (!initial && sourceImage?.currentSrc && !urls[0]) {
        frame.style.backgroundImage = `url(${JSON.stringify(sourceImage.currentSrc)})`;
      }
      initial ??= prepare(0).then((photo) => {
        frame.append(photo);
        frame.style.removeProperty('background-image');
        active = photo;
        viewport.classList.add('point-gallery-native-hidden');
      }).catch(() => { initial = undefined; });
      prepare(1).catch(() => {});
      return initial;
    }

    async function show(index) {
      requested = index;
      if (requested !== current) prepare(requested).catch(() => {});
      if (switching) return;
      switching = true;
      try {
        await mount();
        while (requested !== current) {
          const next = requested;
          const photo = await prepare(next);
          if (next !== requested) continue;
          const direction = next > current ? 1 : -1;
          frame.append(photo);
          updateCaption(next);
          if (active && !motion.matches && window.gsap) {
            await window.gsap.timeline({ defaults: { duration: .68, ease: 'power2.out' } })
              .fromTo(photo, { xPercent: direction * 100 }, { xPercent: 0, clearProps: 'transform' }, 0)
              .to(active, { xPercent: direction * -100 }, 0);
          }
          active?.remove();
          frame.style.removeProperty('background-image');
          viewport.classList.add('point-gallery-native-hidden');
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
    }, { rootMargin: '2000px' });
    observer.observe(frame);

    for (const surface of [frame, caption]) {
      surface.addEventListener('pointerdown', (event) => {
        if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
        if (surface === caption && (event.pointerType === 'mouse' || window.innerWidth >= 768)) return;
        touch = { id: event.pointerId, x: event.clientX, y: event.clientY };
        surface.setPointerCapture(event.pointerId);
      });
      surface.addEventListener('pointerup', (event) => {
        if (!touch || event.pointerId !== touch.id) return;
        const dx = event.clientX - touch.x;
        const dy = event.clientY - touch.y;
        touch = null;
        if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
          show(Math.max(0, Math.min(images.length - 1, requested + (dx < 0 ? 1 : -1))));
        }
      });
      surface.addEventListener('pointercancel', () => { touch = null; });
    }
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
      photos.forEach((photo, index) => {
        const slide = photo.closest('[data-group-organism-role-value="slider-slide"]');
        const placeholder = [...slide.querySelectorAll('[data-elem-type="text"] .tn-atom')]
          .find((element) => element.textContent.includes('Должно быть предусмотрено текстовое описание'));
        if (placeholder) placeholder.textContent = comfortDescriptions[index];
      });
      const urls = photos.map((photo) => {
        const image = photo.querySelector('img');
        return image?.dataset.original || image?.getAttribute('src');
      });
      if (urls.some((url) => !url)) return;

      const deck = document.createElement('div');
      deck.className = 'point-comfort-deck';
      deck.setAttribute('aria-hidden', 'true');
      const photoPositions = ['center', '54% 50%', 'center', 'right 65%'];
      const cards = urls.map((url, index) => {
        const image = document.createElement('img');
        image.style.objectPosition = photoPositions[index];
        image.alt = '';
        image.draggable = false;
        image.decoding = 'async';
        image.fetchPriority = index === 0 ? 'auto' : 'low';
        const native = photos[index].querySelector('img');
        // Keep the correct upright preview visible while the full image decodes.
        const preview = () => {
          if (image.naturalWidth || !native?.currentSrc) return;
          image.style.background = '#f7f5f0 url(' + JSON.stringify(native.currentSrc) + ') '
            + photoPositions[index] + ' / cover no-repeat';
        };
        image.style.backgroundColor = '#f7f5f0';
        native?.addEventListener('load', preview);
        preview();
        // Start before reaching the deck. A slow CDN must never substitute another slide.
        let backup;
        const retry = () => {
          if (backup || image.naturalWidth) return;
          backup = new Image();
          backup.onload = () => {
            if (!image.naturalWidth) image.src = backup.src;
          };
          backup.onerror = () => {
            if (!image.naturalWidth) image.src = url;
          };
          const split = url.lastIndexOf('/');
          backup.src = url.slice(0, split).replace('static.tildacdn.', 'optim.tildacdn.')
            + '/-/resize/960x/-/format/webp' + url.slice(split) + '.webp';
        };
        const timeout = setTimeout(retry, 1500);
        image.onload = () => {
          clearTimeout(timeout);
          native?.removeEventListener('load', preview);
          image.style.removeProperty('background');
        };
        image.onerror = retry;
        image.src = url;
        deck.append(image);
        return image;
      });
      carousel.append(deck);
      for (const photo of photos) photo.classList.add('point-comfort-source');
      viewport.classList.add('point-comfort-viewport');
      viewport.parentElement.classList.add('point-comfort-slides');
      const go = renderStationaryCaption(carousel, true);
      const caption = carousel.querySelector('.point-stationary-caption');
      const captionProbe = caption?.querySelector('.point-stationary-copy')?.cloneNode(true);
      if (captionProbe) {
        captionProbe.setAttribute('aria-hidden', 'true');
        Object.assign(captionProbe.style, { position: 'absolute', inset: '0 0 auto', visibility: 'hidden', pointerEvents: 'none' });
        captionProbe.querySelector('h3').textContent = comfortHeadings[0];
        caption.append(captionProbe);
      }
      const iPhone = document.documentElement.classList.contains('point-iphone');
      const motion = matchMedia('(prefers-reduced-motion: reduce)');

      let frame = 0;
      let scale = 1;
      let step = 1;
      let deckWidth = 1;
      let deckHeight = 1;
      let swipe;
      let displayed;
      let outgoing;
      let crossfade;
      function position() {
        const current = Number(carousel.dataset.pointSlide) || 0;
        if (current !== displayed && cards[displayed] && window.gsap
            && !motion.matches) {
          crossfade?.kill();
          outgoing?.remove();
          const previous = cards[displayed];
          const overlay = previous.cloneNode(false);
          overlay.style.transform = getComputedStyle(previous).transform;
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
          // The deck already fits its column. A stale rail position must never scale a card to zero.
          card.style.transform = `rotate(${angle}deg)`;
          card.style.zIndex = String(50 - Math.round(Math.abs(offset) * 10));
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
          deckWidth *= fit;
          deckHeight *= fit;
          const captionSpace = (captionProbe?.offsetHeight || 120) + 34;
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
              const captionSpace = (captionProbe?.offsetHeight || 140) * ratio + 34;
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

  function renderAmenityGallery(layer, name, arrowUrl, extraPhotos) {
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
        <output aria-live="polite"></output>
        <button class="point-amenity-next" type="button" aria-label="Следующее фото"></button>
      </div>`;
    const track = gallery.querySelector('.point-amenity-track');
    const counter = gallery.querySelector('output');
    const controls = [...gallery.querySelectorAll('button')];
    const slides = [source, ...extraPhotos].map((url, index) => {
      const image = document.createElement('img');
      image.src = url;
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
    const listening = layer('1796578105520')?.querySelector('img');
    if (listening) {
      // Keep Zero Block's copy visible until the original animated WebP is available.
      const original = new Image();
      original.fetchPriority = 'low';
      original.onload = () => {
        if (original.naturalWidth === 1000 && original.naturalHeight === 1211) {
          listening.src = original.src;
        }
      };
      original.src = 'https://raw.githubusercontent.com/MyCode07/Point-codex/a5ddce356a399c22173e7fe476177ef5df5a8c8d/assets/amenities/point-parrot-listening-hq.webp';
    }
    renderAmenityGallery(layer('1796578101526'), 'Паркинг', arrowUrl, [
      'https://static.tildacdn.com/tila3034-3233-4565-b162-633366646430/D09FD0B0D180D0BAD0B8.jpg',
      'https://static.tildacdn.com/tila3333-3232-4130-b436-333238666364/D09FD0B0D180D0BAD0B8.jpg',
    ]);
    renderAmenityGallery(layer('1796578103436'), 'Келлеры', arrowUrl, [
      'https://static.tildacdn.com/tila6137-3861-4363-b265-663236396265/D09AD0B5D0BBD0BBD0B5.jpg',
    ]);
    document.dispatchEvent(new Event('point:slider-visibility'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
