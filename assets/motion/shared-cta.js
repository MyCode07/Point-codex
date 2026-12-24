(() => {
  function init() {
    const contact = document.getElementById('rec6589254301');
    const board = contact?.querySelector('.t396__artboard');
    const formLayer = board?.querySelector('[data-elem-id="1796560924583"]');
    if (!formLayer) return;

    const dialog = document.createElement('dialog');
    dialog.id = 'point-contact-dialog';
    dialog.setAttribute('aria-labelledby', 'point-contact-dialog-title');
    dialog.innerHTML = `
      <div class="point-contact-content">
        <button class="point-contact-close" type="button" aria-label="Закрыть форму"></button>
        <h2 id="point-contact-dialog-title" tabindex="-1" autofocus>Ваш новый<br>Поинт на карте<br><span>от 3,7 млн. руб.</span></h2>
        <div class="point-contact-form-slot"></div>
        <picture class="point-contact-illustration" aria-hidden="true"></picture>
      </div>`;
    board.append(dialog);

    const pic = dialog.querySelector('picture');
    const imageUrl = (id) => board.querySelector(`[data-elem-id="${id}"] img`)?.getAttribute('data-original');
    const desktop = imageUrl('1796584033669');
    const mobile = imageUrl('1796584033932');
    if (mobile) {
      const source = document.createElement('source');
      source.media = '(max-width: 1023px)';
      source.srcset = mobile;
      pic.append(source);
    }
    if (desktop || mobile) {
      const illustration = document.createElement('img');
      illustration.alt = '';
      illustration.loading = 'lazy';
      illustration.src = desktop || mobile;
      pic.append(illustration);
    }

    const slot = dialog.querySelector('.point-contact-form-slot');
    const place = document.createComment('Point contact form position');
    let opener;
    let scrollTop;
    let entrance;
    let successPopup;
    const iphone = /\biPhone\b/.test(navigator.userAgent);
    const toolbarColor = iphone ? document.createElement('meta') : null;
    if (toolbarColor) {
      toolbarColor.name = 'theme-color';
      toolbarColor.content = '#ffffff';
      for (const edge of ['top', 'bottom']) {
        const strip = document.createElement('div');
        strip.className = 'point-contact-edge point-contact-edge--' + edge;
        strip.setAttribute('aria-hidden', 'true');
        dialog.append(strip);
      }
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    function open(link) {
      if (dialog.open) return;
      opener = link;
      scrollTop = window.scrollY;
      formLayer.before(place);
      slot.append(formLayer);
      const form = formLayer.querySelector('form');
      successPopup = form?.getAttribute('data-success-popup');
      // Keep Tilda's confirmation inside the active native dialog.
      form?.removeAttribute('data-success-popup');
      form?.querySelector('.js-successbox')?.setAttribute('role', 'status');
      dialog.showModal();
      dialog.scrollTop = 0;
      document.documentElement.classList.add('point-contact-open');
      if (toolbarColor) {
        document.documentElement.classList.add('point-contact-iphone');
        document.head.prepend(toolbarColor);
      }
      if (window.gsap && !reducedMotion.matches) {
        entrance = window.gsap.fromTo(dialog, { clipPath: 'inset(100% 0 0 0)' }, {
          clipPath: 'inset(0% 0 0 0)', duration: .64, ease: 'power3.out',
          onReverseComplete: () => dialog.close(),
        });
      }
    }

    function close() {
      if (entrance && !reducedMotion.matches && entrance.progress() > 0) entrance.reverse();
      else dialog.close();
    }

    dialog.querySelector('.point-contact-close').addEventListener('click', close);
    dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      event.preventDefault();
      if (!event.repeat) close();
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      close();
    });
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
    });
    dialog.addEventListener('close', () => {
      entrance?.kill();
      entrance = undefined;
      dialog.style.removeProperty('clip-path');
      const form = formLayer.querySelector('form');
      const confirmation = form?.querySelector('.js-successbox');
      if (successPopup != null) form?.setAttribute('data-success-popup', successPopup);
      if (confirmation?.style.display === 'block') {
        confirmation.style.display = 'none';
        form.classList.remove('js-send-form-success');
      }
      place.replaceWith(formLayer);
      document.documentElement.classList.remove('point-contact-open');
      if (toolbarColor) {
        document.documentElement.classList.remove('point-contact-iphone');
        toolbarColor.remove();
      }
      window.scrollTo({ top: scrollTop, behavior: 'instant' });
      const target = opener?.closest('#rec6589679301')
        ? document.querySelector('#rec6581015701 a[href="#point-menu"]') : opener;
      target?.focus({ preventScroll: true });
    });
    document.addEventListener('point:menu-callback', (event) => open(event.detail));

    const selectors = [
      'a[href="#point-presentation"]', 'a[href="#point-callback"]',
      '#rec6589402801 a[href="#rec6589254301"]', '#rec6589679301 a[href="#rec6589254301"]',
      '#rec6581015701 a[href="#rec6584241801"]',
      '#rec6588865901 [data-elem-type="button"] .tn-atom',
    ];
    const links = [...document.querySelectorAll(selectors.join(','))];
    const menuCta = [...document.querySelectorAll('#rec6589679301 a[href="#rec6584241801"]')]
      .find((link) => link.textContent.trim() === 'Выбрать квартиру');
    if (menuCta) links.push(menuCta);
    for (const link of links) {
      if (!link.matches('a, button')) {
        link.setAttribute('role', 'button');
        link.tabIndex = 0;
        link.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          link.click();
        });
      }
      link.setAttribute('aria-haspopup', 'dialog');
      link.setAttribute('aria-controls', dialog.id);
      link.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const menu = link.closest('#rec6589679301');
        if (menu) menu.querySelector('a[href="#closepopup"]')?.click();
        open(link);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
