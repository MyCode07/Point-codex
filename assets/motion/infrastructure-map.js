(() => {
  const mapImageUrl = 'https://static.tildacdn.com/tila6137-3338-4639-a362-626231376565/blob.svg';
  const categories = [
    'Все категории (60)', 'Школы (10)', 'Детские сады (10)', 'Магазины (22)',
    'Больницы (6)', 'Спортзалы (8)', 'Парки (4)',
  ];

  function init() {
    const triggers = [...document.querySelectorAll('#rec6581430401 a[href="#point-map"]')];
    if (!triggers.length) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'point-infrastructure-map';
    dialog.setAttribute('aria-label', 'Инфраструктура района');
    dialog.innerHTML = `
      <div class="point-map-view" tabindex="0" role="region" aria-label="Карта района">
        <img class="point-map-image" width="2402" height="2187" alt="Карта инфраструктуры района жилого комплекса Пойнт" draggable="false">
      </div>
      <button class="point-map-close" type="button" aria-label="Закрыть карту" autofocus></button>
      <fieldset class="point-map-categories" aria-label="Категории инфраструктуры"></fieldset>
      <p class="point-map-error" role="status" hidden>Не удалось загрузить карту.</p>`;
    document.body.append(dialog);

    const viewport = dialog.querySelector('.point-map-view');
    const image = dialog.querySelector('.point-map-image');
    const close = dialog.querySelector('.point-map-close');
    const categoryGroup = dialog.querySelector('.point-map-categories');
    const error = dialog.querySelector('.point-map-error');
    let trigger;
    let scrollPosition;
    let drag;
    let centered = false;

    for (const [index, name] of categories.entries()) {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      const caption = document.createElement('span');
      radio.type = 'radio';
      radio.name = 'point-map-category';
      radio.checked = index === 0;
      caption.textContent = name;
      label.append(radio, caption);
      categoryGroup.append(label);
    }
    categoryGroup.addEventListener('change', (event) => {
      const label = event.target.closest('label');
      label?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });

    function centerMap() {
      error.hidden = true;
      if (!dialog.open || centered) return;
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      const artwork = image.getBoundingClientRect();
      const narrow = width < 640;
      viewport.scrollTo({
        left: narrow ? artwork.width * .78 - width / 2 : artwork.width - width,
        top: narrow ? artwork.height * .61 - height / 2 : artwork.height * (856 / 2186.821),
      });
      centered = true;
    }

    image.addEventListener('load', centerMap);
    image.addEventListener('error', () => {
      error.hidden = false;
      image.removeAttribute('src');
    });

    close.addEventListener('click', () => dialog.close());
    window.addEventListener('keydown', (event) => {
      if (!dialog.open || event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
    }, true);
    dialog.addEventListener('close', () => {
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
        if (!image.hasAttribute('src')) image.src = mapImageUrl;
        else if (image.complete && image.naturalWidth) centerMap();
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
