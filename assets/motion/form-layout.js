(() => {
  function init() {
    const discount = document.getElementById('rec6580812501');
    const artboard = discount?.querySelector('.t396__artboard');
    const artwork = [...document.querySelectorAll('template[data-point-form-asset]')];
    if (artboard && artwork.length) {
      const branches = document.createElement('div');
      branches.className = 'point-form-artwork';
      branches.setAttribute('aria-hidden', 'true');
      for (const asset of artwork) {
        const layer = document.createElement('div');
        layer.className = `point-form-artwork--${asset.dataset.pointFormAsset}`;
        const vector = asset.content.querySelector('svg');
        if (!vector) continue;
        const image = document.createElement('img');
        image.alt = '';
        image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(vector));
        layer.append(image);
        branches.append(layer);
      }
      artboard.prepend(branches);
      artboard.classList.add('point-form-artwork-ready');
    }
    const illustration = document.querySelector('template[data-point-contact-illustration]')?.content.querySelector('svg');
    if (illustration) {
      const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(illustration));
      const mobile = document.querySelector('#rec6589254301 [data-elem-id="1796584033932"] img');
      if (mobile) {
        mobile.src = url;
        mobile.dataset.original = url;
      }
      const popup = document.querySelector('#point-contact-dialog .point-contact-illustration source');
      if (popup) popup.srcset = url;
    }
    const heading = discount?.querySelector('[data-elem-id="1796560923009"] .tn-atom');
    if (heading) {
      heading.innerHTML = 'Выберите свою точку<br>на карте <span class="point-discount-title-emphasis">со скидкой<br>до 3,3 млн. руб.</span>';
      discount.classList.add('point-discount-title-ready');
    }

    if (artboard) {
      const layers = [...artboard.querySelectorAll(':scope > :is([data-elem-type="text"], [data-elem-type="form"])')];
      let shift = 0;
      function fit() {
        const visible = layers.filter((layer) => layer.getClientRects().length);
        if (!visible.length || !artboard.offsetHeight) return;
        const frame = artboard.getBoundingClientRect();
        const appliedShift = window.innerWidth >= 1024 ? shift : 0;
        const scale = frame.height / artboard.offsetHeight || 1;
        const boxes = visible.map((layer) => layer.getBoundingClientRect());
        const start = (Math.min(...boxes.map((box) => box.top)) - frame.top) / scale - appliedShift;
        const end = (Math.max(...boxes.map((box) => box.bottom)) - frame.top) / scale - appliedShift;
        const minimum = Math.ceil(end - start + 64);
        const nextShift = Math.round((Math.max(frame.height / scale, minimum) - start - end) / 2);
        artboard.style.setProperty('--point-form-min-height', `${minimum}px`);
        artboard.style.setProperty('--point-form-shift', `${nextShift}px`);
        shift = nextShift;
      }
      const observer = new ResizeObserver(fit);
      for (const layer of [artboard, ...layers]) observer.observe(layer);
      window.addEventListener('resize', fit, { passive: true });
      fit();
    }

    const price = document.querySelector('#rec6589254301 [data-elem-id="1796560923878"] .tn-atom');
    if (price) price.textContent = 'от 3,7 млн. руб.';

    const formSections = [...document.querySelectorAll('#rec6580812501, #rec6589254301')];
    function linkConsentLabels() {
      const labels = formSections.map((section) => section.querySelector('input[name="consent"]')
        ?.closest('label')?.querySelector('.t-checkbox__labeltext'));
      for (const label of labels) {
        if (!label || label.querySelector('a')) continue;
        const link = document.createElement('a');
        link.href = 'https://ludi-point.ru/politika-konfidencialnosti';
        link.target = '_blank';
        link.rel = 'noopener';
        link.className = 'point-consent-link';
        link.textContent = label.textContent.trim();
        label.replaceChildren(link);
      }
      if (labels.every(Boolean)) consentObserver.disconnect();
    }
    const consentObserver = new MutationObserver(linkConsentLabels);
    for (const section of formSections) consentObserver.observe(section, { childList: true, subtree: true });
    linkConsentLabels();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
