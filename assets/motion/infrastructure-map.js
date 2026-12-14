(() => {
  const mapImageUrl = 'https://static.tildacdn.com/tila6239-3033-4835-b633-383234343966/point-infrastructure.svg';
  const categories = [
    ['', 'Все категории (118)'],
    ['schools', 'Учебные заведения (3)'],
    ['kindergartens', 'Детские сады (26)'],
    ['parks', 'Парки (18)'],
    ['shops', 'Магазины (14)'],
    ['hospitals', 'Больницы (7)'],
    ['sports', 'Спортивные объекты (8)'],
    ['leisure', 'Объекты досуга (2)'],
  ];

  function init() {
    for (const preview of document.querySelectorAll('#rec6581430401 img[data-original*="history-map"], #rec6581430401 img[data-original*="point-infrastructure"]')) {
      preview.dataset.original = mapImageUrl;
      preview.src = mapImageUrl;
    }

    const triggers = [...document.querySelectorAll('#rec6581430401 a[href="#point-map"]')];
    if (!triggers.length) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'point-infrastructure-map';
    dialog.setAttribute('aria-label', 'Инфраструктура района');
    dialog.innerHTML = `
      <div class="point-map-view" tabindex="0" role="region" aria-label="Карта района">
      </div>
      <button class="point-map-close" type="button" aria-label="Закрыть карту" autofocus></button>
      <fieldset id="point-map-categories" class="point-map-categories" aria-label="Категории инфраструктуры"></fieldset>
      <button class="point-map-filter-toggle" type="button" aria-controls="point-map-categories" aria-expanded="false">
        <span>Все категории</span>
      </button>
      <p class="point-map-error" role="status" hidden>Не удалось загрузить карту.</p>`;
    document.body.append(dialog);

    const viewport = dialog.querySelector('.point-map-view');
    let image;
    let loading;
    let groups = [];
    let selected = '';
    const close = dialog.querySelector('.point-map-close');
    const categoryGroup = dialog.querySelector('.point-map-categories');
    const filterToggle = dialog.querySelector('.point-map-filter-toggle');
    const filterLabel = filterToggle.querySelector('span');
    const mobileLayout = matchMedia('(max-width: 767px)');
    const error = dialog.querySelector('.point-map-error');
    let trigger;
    let scrollPosition;
    let drag;
    let centered = false;
    let closing = false;

    for (const [id, name] of categories) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      const caption = document.createElement('span');
      radio.type = 'radio';
      radio.name = 'point-map-category';
      radio.value = id;
      radio.checked = id === '';
      caption.textContent = name;
      label.append(radio, caption);
      categoryGroup.append(label);
    }
    function showFilters(open) {
      dialog.classList.toggle('point-map-categories-open', open);
      filterToggle.setAttribute('aria-expanded', String(open));
      categoryGroup.inert = mobileLayout.matches && !open;
    }

    filterToggle.addEventListener('click', () => {
      const open = filterToggle.getAttribute('aria-expanded') !== 'true';
      showFilters(open);
      if (open) categoryGroup.querySelector(':checked')?.focus({ preventScroll: true });
    });
    mobileLayout.addEventListener('change', () => showFilters(false));
    showFilters(false);

    categoryGroup.addEventListener('change', (event) => {
      selected = event.target.value;
      filterMarkers();
      const label = event.target.closest('label');
      if (mobileLayout.matches) {
        filterLabel.textContent = (label?.textContent || '').replace(/\s*\(\d+\)$/, '');
        showFilters(false);
        filterToggle.focus({ preventScroll: true });
      } else {
        label?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });

    function centerMap() {
      if (!image || !dialog.open || centered) return;
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      const artwork = image.getBoundingClientRect();
      const narrow = width < 1024;
      viewport.scrollTo({
        left: narrow ? artwork.width * .78 - width / 2 : artwork.width - width,
        top: narrow ? artwork.height * .554 - height / 2 : artwork.height * (620 / 2200),
      });
      centered = true;
    }

    function filterMarkers() {
      for (const group of groups) {
        const category = group.dataset.pointMapGroup;
        group.classList.toggle('point-map-marker-hidden', Boolean(selected) && category !== 'point' && category !== selected);
      }
    }

    function loadMap() {
      if (image || loading) return;
      error.hidden = true;
      loading = fetch(mapImageUrl).then((response) => {
        if (!response.ok) throw new Error('Map request failed');
        return response.text();
      }).then((markup) => {
        const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
        const svg = doc.documentElement;
        if (svg.localName !== 'svg' || svg.querySelector('script, foreignObject')) throw new Error('Invalid map SVG');
        const layers = [...svg.querySelectorAll('[data-point-map-group]')];
        if (layers.length !== 11) throw new Error('Map marker groups are missing');
        const projectMarker = svg.querySelector('[data-point-map-group="point"]');
        if (projectMarker) svg.append(projectMarker);
        svg.classList.add('point-map-image');
        svg.setAttribute('aria-hidden', 'true');
        image = svg;
        groups = layers;
        filterMarkers();
        viewport.append(image);
        centerMap();
      }).catch(() => {
        error.hidden = false;
      }).finally(() => {
        loading = undefined;
      });
    }

    function dismiss() {
      if (closing || !dialog.open) return;
      const reveals = dialog.getAnimations().filter(
        (animation) => ['point-dialog-reveal', 'point-overlay-enter'].includes(animation.animationName),
      );
      if (!reveals.length) {
        dialog.close();
        return;
      }
      closing = true;
      for (const animation of reveals) animation.reverse();
      Promise.allSettled(reveals.map((animation) => animation.finished)).then(() => dialog.close());
    }

    close.addEventListener('click', dismiss);
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      dismiss();
    });
    window.addEventListener('keydown', (event) => {
      if (!dialog.open || event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      if (filterToggle.getAttribute('aria-expanded') === 'true') {
        showFilters(false);
        filterToggle.focus({ preventScroll: true });
      } else dismiss();
    }, true);
    dialog.addEventListener('close', () => {
      closing = false;
      showFilters(false);
      document.documentElement.classList.remove('point-map-open');
      window.scrollTo(scrollPosition.left, scrollPosition.top);
      trigger.setAttribute('aria-expanded', 'false');
      trigger.focus({ preventScroll: true });
    });

    for (const link of triggers) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', dialog.id);
      link.setAttribute('aria-expanded', 'false');
      link.addEventListener('click', (event) => {
        event.preventDefault();
        if (dialog.open) return;
        trigger = link;
        scrollPosition = { left: window.scrollX, top: window.scrollY };
        dialog.showModal();
        document.documentElement.classList.add('point-map-open');
        trigger.setAttribute('aria-expanded', 'true');
        if (!image) loadMap();
        else centerMap();
      });
    }

    viewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag = { x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop };
      viewport.setPointerCapture(event.pointerId);
      viewport.classList.add('point-map-dragging');
    });
    viewport.addEventListener('pointermove', (event) => {
      if (!drag) return;
      viewport.scrollLeft = drag.left + drag.x - event.clientX;
      viewport.scrollTop = drag.top + drag.y - event.clientY;
    });
    viewport.addEventListener('lostpointercapture', () => {
      drag = null;
      viewport.classList.remove('point-map-dragging');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
