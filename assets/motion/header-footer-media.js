(() => {
  const poster = 'https://static.tildacdn.com/tila3663-3362-4238-b031-323638373465/construction-poster.jpg';
  const playIcon = 'https://static.tildacdn.com/tila3761-3337-4533-b963-333263303161/construction-play.svg';
  const menuCharacter = 'https://static.tildacdn.com/tila3235-3537-4531-b666-396338663034/menu-character.svg';
  const footerCat = 'https://static.tildacdn.com/tila3337-3763-4135-a137-646563623331/footer-cat-web.gif';
  const footerCatStill = 'https://static.tildacdn.com/tila6338-3363-4334-a632-663363373538/footer-cat-still.png';
  const presentationBirds = {
    default: 'https://static.tildacdn.com/tila3066-3037-4432-b337-613232326566/presentation-illustr.svg',
    hover: 'https://static.tildacdn.com/tila3237-3037-4136-b066-336330623030/presentation-hover.svg',
  };

  function useImage(selector, url) {
    const image = document.querySelector(selector);
    if (!image) return;
    image.dataset.original = url;
    image.src = url;
  }

  function keepMenuScroll(menu) {
    const root = document.documentElement;
    const focus = menu.focus.bind(menu);
    let position;
    let openTimeout;
    let closeTimeout;

    function release() {
      window.clearTimeout(closeTimeout);
      root.classList.remove('point-menu-closing');
      position = undefined;
    }

    menu.focus = (options) => focus({ ...options, preventScroll: true });

    const backdrop = menu.parentElement.querySelector('.t-popup__bg');
    backdrop?.addEventListener('click', (event) => {
      if (event.target === backdrop && menu.classList.contains('t-popup_show')) {
        menu.querySelector('a[href="#closepopup"]')?.click();
      }
    });

    function restore() {
      if (!position || (window.scrollX === position.left && window.scrollY === position.top)) return;
      window.scrollTo({ ...position, behavior: 'instant' });
    }

    function sync() {
      window.clearTimeout(openTimeout);
      const open = menu.classList.contains('t-popup_show');
      root.classList.toggle('point-menu-open', open);
      restore();
      if (!open && position) {
        root.classList.add('point-menu-closing');
        window.clearTimeout(closeTimeout);
        closeTimeout = window.setTimeout(() => {
          restore();
          release();
        }, 650);
      }
    }

    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const opener = event.target.closest?.('#rec6581015701 a[href="#point-menu"]');
      if (!opener || menu.classList.contains('t-popup_show')) return;
      release();
      position = { left: window.scrollX, top: window.scrollY };
      root.classList.add('point-menu-open');
      document.dispatchEvent(new Event('point:menu-open'));
      window.clearTimeout(openTimeout);
      openTimeout = window.setTimeout(sync, 1500);
    }, true);

    document.addEventListener('point:menu-navigate', release);

    for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(type, () => {
        if (root.classList.contains('point-menu-closing')) release();
      }, { passive: true, capture: true });
    }

    window.addEventListener('scroll', () => {
      restore();
    }, { passive: true });
    new MutationObserver(sync).observe(menu, { attributes: true, attributeFilter: ['class'] });
    sync();
  }

  function init() {
    const presentation = document.querySelector('#rec6581157301 [data-elem-id="1796561832578"] .tn-atom');
    if (presentation) {
      for (const [state, src] of Object.entries(presentationBirds)) {
        const bird = document.createElement('img');
        bird.className = `point-presentation-bird point-presentation-bird--${state}`;
        bird.alt = '';
        bird.src = src;
        presentation.append(bird);
      }
    }
    const video = document.querySelector('#rec6587461801 [data-elem-type="video"]');
    const surface = video?.querySelector('.tn-atom[data-atom-video-has-cover]');
    const play = surface?.querySelector('.tn-atom__video-play-link');
    const icon = play?.querySelector('.tn-atom__video-play-icon');
    if (surface && play && icon) {
      video.dataset.fieldBgimgValue = poster;
      surface.dataset.original = poster;
      surface.style.backgroundImage = `url("${poster}")`;
      const glyph = document.createElement('img');
      glyph.alt = '';
      glyph.src = playIcon;
      icon.replaceChildren(glyph);
      play.setAttribute('role', 'button');
      play.setAttribute('aria-label', 'Воспроизвести видео о ходе строительства');
      play.tabIndex = 0;
      play.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        play.click();
      });
    }

    useImage('#rec6589679301 [data-elem-id="1796585476748"] img', poster);
    useImage('#rec6589679301 [data-elem-id="1796585477705"] img', menuCharacter);
    const catSelector = '#rec6589402801 [data-elem-id="1796584483897"] img';
    const cat = document.querySelector(catSelector);
    if (cat) {
      cat.loading = 'lazy';
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const syncCat = () => useImage(catSelector, motion.matches ? footerCatStill : footerCat);
      motion.addEventListener('change', syncCat);
      syncCat();
    }

    const menu = document.querySelector('#rec6589850401 [data-tooltip-hook="#point-menu"]');
    if (menu) keepMenuScroll(menu);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
