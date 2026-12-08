(() => {
  const selector = '[data-group-organism-role-value="slider"]';
  const photosInDeck = '[data-group-organism-role-value="slider-slide"] [data-elem-type="image"]';
  const temporaryLobbyPhoto = 'https://www.figma.com/api/mcp/asset/0405d7c4-976b-4cc9-af55-69908b991483/40b43.png';
  const originalLobbyPhoto = 'https://raw.githubusercontent.com/MyCode07/Point-codex/c3383906d6cb55ec3722c0f2c3aad8bc81489b0d/assets/comfort/lobby-side-a.jpg';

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

      let frame = 0;
      let scale = 1;
      let step = 1;
      let deckWidth = 1;
      let deckHeight = 1;
      let leftLimit = -Infinity;
      let rightLimit = Infinity;
      let swipe;
      function position() {
        const current = Math.max(0, Math.min(cards.length - 1, viewport.scrollLeft * scale / step));
        for (const [index, card] of cards.entries()) {
          const offset = index - current;
          const depth = Math.min(1, Math.abs(offset));
          const shift = Math.sign(offset) * depth * (offset < 0 ? 16 : 2.4);
          const angle = (index % 2 ? -5 : 5) * depth;
          const size = 1 - .025 * depth;
          const radians = Math.abs(angle) * Math.PI / 180;
          const extent = size * (deckWidth * Math.cos(radians) + deckHeight * Math.sin(radians)) / 2;
          const minShift = (leftLimit + extent - deckWidth / 2) * 100 / deckWidth;
          const maxShift = (rightLimit - extent - deckWidth / 2) * 100 / deckWidth;
          const shiftWithinColumn = Math.max(minShift, Math.min(maxShift, shift));
          card.style.transform = `translateX(${shiftWithinColumn}%) rotate(${angle}deg) scale(${size})`;
          card.style.zIndex = String(50 - Math.round(Math.abs(offset) * 10));
        }
      }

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
        const board = carousel.closest('.t396__artboard')?.getBoundingClientRect();
        if (board) {
          const origin = first.left + viewport.scrollLeft * scale;
          const columnStart = board.left + (window.innerWidth >= 960 ? board.width / 2 : 0);
          leftLimit = columnStart + 12 - origin;
          rightLimit = board.right - 12 - origin;
        }
        Object.assign(deck.style, {
          left: (first.left - rail.left + viewport.scrollLeft * scale) / ratio + 'px',
          top: (first.top - rail.top) / ratio + 'px',
          width: first.width / ratio + 'px',
          height: first.height / ratio + 'px',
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
      }, { passive: true });
      viewport.addEventListener('touchmove', (event) => {
        if (!swipe || event.touches.length !== 1) return;
        const touch = event.touches[0];
        const dx = touch.clientX - swipe.x;
        if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(touch.clientY - swipe.y) && event.cancelable) {
          event.preventDefault();
        }
      }, { passive: false });
      viewport.addEventListener('touchend', (event) => {
        if (!swipe) return;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - swipe.x;
        const dy = touch.clientY - swipe.y;
        const distance = step / scale;
        const start = Math.round(swipe.from / distance);
        swipe = null;
        if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
          const next = Math.max(0, Math.min(cards.length - 1, start + (dx < 0 ? 1 : -1)));
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          viewport.scrollTo({ left: next * distance, behavior: reduced ? 'instant' : 'smooth' });
        }
      }, { passive: true });
      viewport.addEventListener('touchcancel', () => { swipe = null; }, { passive: true });
      new ResizeObserver(measure).observe(carousel);
      window.addEventListener('resize', measure, { passive: true });
      window.addEventListener('load', measure, { once: true });
      measure();
    }

    function connect() {
      const viewport = carousel.querySelector('.t-zero-slider__viewport');
      if (!viewport) return;
      watcher.disconnect();
      attach(viewport);
    }

    const watcher = new MutationObserver(connect);
    watcher.observe(carousel, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
    connect();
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
