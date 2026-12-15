(() => {
  const poster = 'https://static.tildacdn.com/tila3663-3362-4238-b031-323638373465/construction-poster.jpg';
  const playIcon = 'https://static.tildacdn.com/tila3761-3337-4533-b963-333263303161/construction-play.svg';
  const menuCharacter = 'https://static.tildacdn.com/tila3235-3537-4531-b666-396338663034/menu-character.svg';
  const footerCat = 'https://static.tildacdn.com/tila3337-3763-4135-a137-646563623331/footer-cat-web.gif';
  const footerCatStill = 'https://static.tildacdn.com/tila6338-3363-4334-a632-663363373538/footer-cat-still.png';
  const presentationBirds = {
    animated: 'https://static.tildacdn.com/tila3162-3830-4539-b933-663632376266/Point_Parrot_White_S.gif',
    still: 'https://static.tildacdn.com/tila6136-6163-4564-b166-383634383237/presentation-parrot-.svg',
  };

  function useImage(selector, url) {
    const image = document.querySelector(selector);
    if (!image) return;
    image.dataset.original = url;
    image.src = url;
  }

  function initCookieNotice() {
    if (document.cookie.split(';').some((item) => item.trim() === 'point_cookie_consent=1')) return;
    const notice = document.createElement('aside');
    notice.className = 'point-cookie-notice';
    notice.setAttribute('aria-label', 'Использование файлов cookie');
    notice.innerHTML = `
      <p>Продолжая пользоваться сайтом, вы даете свое согласие на обработку персональных данных и использование
        <a href="https://ludi-ludi.ru/cookie/" target="_blank" rel="noopener">файлов cookie</a></p>
      <button type="button">Согласен</button>`;
    notice.querySelector('button').addEventListener('click', () => {
      document.cookie = 'point_cookie_consent=1; Max-Age=31536000; Path=/; SameSite=Lax; Secure';
      notice.remove();
    });
    document.body.append(notice);
  }

  function fitBranches() {
    const branches = document.querySelectorAll(
      '#allrecords img[data-original*="branch"], .point-form-artwork > [class*="--branch-"] img',
    );
    const content = new Map();
    for (const branch of branches) {
      const board = branch.closest('.t396__artboard');
      const tabletArtwork = /\/(?:blue|plan|apartments)-tablet-/.test(branch.dataset.original || '');
      if (!board || !branch.offsetWidth || tabletArtwork) continue;
      if (!content.has(board)) {
        const layers = board.querySelectorAll(':scope > :is([data-elem-type="text"], [data-elem-type="button"], [data-elem-type="form"])');
        const boxes = [...layers].filter((layer) => layer.getClientRects().length)
          .map((layer) => layer.getBoundingClientRect());
        content.set(board, boxes);
      }

      const layer = branch.closest('[data-elem-id]');
      const corner = layer && window.innerWidth >= 768 && window.innerWidth < 1440
        && layer.matches('#rec6582701801 .tn-elem, #rec6585118001 .tn-elem, #rec6589402801 .tn-elem, #rec6583351001 .tn-elem, #rec6584241801 .tn-elem, #rec6583464201 .tn-elem, #rec6587461801 .tn-elem');
      const right = layer?.dataset.fieldAxisxValue === 'right'
        || /right|-r\./.test(branch.dataset.original || branch.parentElement.className);
      const bottom = layer?.matches('[data-elem-id="1796570140030"], [data-elem-id="1796567671820"], [data-elem-id="1796567315938"], [data-elem-id="1796567317386"], [data-elem-id="1796579390220"], [data-elem-id="1796579391567"]');
      branch.style.setProperty('--point-branch-origin', (right ? 'right' : 'left') + (corner ? bottom ? ' bottom' : ' top' : ' center'));
      const max = window.innerWidth >= 1024 && window.innerWidth < 1440 ? .5175
        : branch.closest('#rec6583464201') && window.innerWidth >= 768 && window.innerWidth < 1920 ? .77 : 1;
      const fit = [max, max * .75, max * .5, max * .3].some((scale) => {
        branch.style.setProperty('--point-branch-scale', scale);
        const box = branch.getBoundingClientRect();
        return content.get(board).every((item) => box.right + 12 <= item.left || box.left - 12 >= item.right
          || box.bottom + 28 <= item.top || box.top - 28 >= item.bottom);
      });
      if (!fit) branch.style.setProperty('--point-branch-scale', 0);
    }
  }

  function initMenu() {
    const root = document.documentElement;
    const header = document.getElementById('rec6581015701');
    const opener = header?.querySelector('a[href="#point-menu"]');
    const label = opener?.querySelector('.tn-atom__button-text');
    const original = document.getElementById('rec6589679301');
    if (!label || !original) return;

    const menu = document.createElement('div');
    menu.className = 'point-menu';
    menu.inert = true;
    menu.innerHTML = `
      <div class="point-menu-backdrop"></div>
      <nav class="point-menu-panel" id="point-menu-panel" aria-label="Разделы сайта">
        <div class="point-menu-links"></div>
        <div class="point-menu-social"></div>
        <div class="point-menu-offer">
          <img class="point-menu-photo" src="${poster}" alt="">
          <img class="point-menu-character" src="${menuCharacter}" alt="">
          <div><p>Квартиры в <br class="point-menu-tablet-break" style="display:none"><em>обжитом</em> районе<br>от 3,7 млн.</p>
            <button class="point-menu-callback" type="button" aria-haspopup="dialog">Заказать звонок</button>
          </div>
        </div>
      </nav>`;
    const items = menu.querySelector('.point-menu-links');
    for (const link of original.querySelectorAll('a[href^="#rec"]')) {
      if (link.classList.contains('tn-atom') || !link.textContent.trim()) continue;
      const item = document.createElement('a');
      item.href = link.getAttribute('href');
      item.textContent = link.textContent.trim();
      items.append(item);
    }
    if (!items.children.length) return;
    const socials = menu.querySelector('.point-menu-social');
    const documents = document.createElement('div');
    documents.className = 'point-menu-documents';
    for (const [footerId, iconId] of [
      ['1796584481101', '1796585491946'],
      ['1796584481798', '1796585492975'],
      ['1796584482472'],
      ['1796584483216'],
    ]) {
      const source = document.querySelector(`#rec6589402801 [data-elem-id="${footerId}"] a[href]`);
      if (!source) continue;
      const link = document.createElement('a');
      link.href = source.href;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = source.textContent.trim();
      const icon = iconId && original.querySelector(`[data-elem-id="${iconId}"] img`);
      if (icon) {
        link.setAttribute('aria-label', link.textContent);
        const img = document.createElement('img');
        img.src = icon.dataset.original || icon.src;
        img.alt = '';
        link.replaceChildren(img);
      }
      (iconId ? socials : documents).append(link);
    }
    socials.append(documents);
    const glyph = document.createElement('span');
    glyph.className = 'point-menu-glyph';
    glyph.setAttribute('aria-hidden', 'true');
    glyph.append(document.createElement('span'), document.createElement('span'));
    label.before(glyph);
    const visibleLabel = document.createElement('span');
    visibleLabel.className = 'point-menu-label-value';
    visibleLabel.textContent = label.textContent.trim();
    label.dataset.closedLabel = visibleLabel.textContent;
    label.replaceChildren(visibleLabel);
    opener.classList.add('point-menu-toggle');
    opener.href = '#point-menu-panel';
    opener.setAttribute('role', 'button');
    opener.setAttribute('aria-controls', 'point-menu-panel');
    opener.setAttribute('aria-expanded', 'false');
    document.body.append(menu);
    root.classList.add('point-custom-menu');

    function positionPanel() {
      if (window.innerWidth < 1024) {
        const board = header.querySelector('.t396__artboard');
        menu.style.setProperty('--point-menu-top', `${Math.round(board?.getBoundingClientRect().bottom || 57)}px`);
        return;
      }
      const bottoms = [...header.querySelectorAll('a, img')]
        .map((node) => node.getBoundingClientRect()).filter((box) => box.height && box.bottom > 0);
      const bottom = Math.max(opener.getBoundingClientRect().bottom, ...bottoms.map((box) => box.bottom));
      menu.style.setProperty('--point-menu-top', `${Math.ceil(bottom + 16)}px`);
    }

    function setOpen(open, restoreFocus = true) {
      positionPanel();
      root.classList.toggle('point-menu-open', open);
      menu.inert = !open;
      opener.setAttribute('aria-expanded', String(open));
      visibleLabel.textContent = open ? 'Закрыть' : label.dataset.closedLabel;
      if (open) document.dispatchEvent(new Event('point:menu-open'));
      else if (restoreFocus) opener.focus({ preventScroll: true });
    }

    window.addEventListener('click', (event) => {
      if (!opener.contains(event.target) || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      setOpen(menu.inert);
    }, true);
    menu.querySelector('.point-menu-backdrop').addEventListener('click', () => setOpen(false));
    menu.querySelector('.point-menu-callback').addEventListener('click', () => {
      setOpen(false);
      document.dispatchEvent(new CustomEvent('point:menu-callback', { detail: opener }));
    });
    opener.addEventListener('keydown', (event) => {
      if (event.key === ' ') { event.preventDefault(); opener.click(); }
    });
    document.addEventListener('keydown', (event) => {
      if (menu.inert) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
      }
      if (event.key === 'Tab') {
        const controls = [...header.querySelectorAll('a'), ...menu.querySelectorAll('a, button')]
          .filter((control) => control.getBoundingClientRect().width > 0);
        const active = controls.indexOf(document.activeElement);
        const next = (active + (event.shiftKey ? -1 : 1) + controls.length) % controls.length;
        event.preventDefault();
        controls[next]?.focus({ preventScroll: true });
      }
    });
    document.addEventListener('point:menu-navigate', () => setOpen(false, false));
    document.addEventListener('focusin', (event) => {
      if (!menu.inert && !menu.contains(event.target) && !header.contains(event.target)) {
        opener.focus({ preventScroll: true });
      }
    });
    window.addEventListener('resize', positionPanel, { passive: true });
  }


  function init() {
    const iPhone = /\biPhone\b/.test(navigator.userAgent);
    if (iPhone) document.documentElement.classList.add('point-iphone');

    let branchFrame = 0;
    const refitBranches = () => {
      if (branchFrame) return;
      branchFrame = requestAnimationFrame(() => {
        branchFrame = 0;
        fitBranches();
      });
    };
    refitBranches();
    window.addEventListener('load', refitBranches, { once: true });
    window.addEventListener('resize', refitBranches, { passive: true });
    document.fonts?.ready.then(refitBranches);
    const logos = document.querySelectorAll(
      '#rec6581015701 :is([data-elem-id="1796561453942"], [data-elem-id="1796561454289"]) .tn-atom',
    );
    for (const logo of logos) {
      if (logo.closest('a')) continue;
      const link = document.createElement('a');
      link.className = 'point-header-home';
      link.href = '/';
      link.setAttribute('aria-label', 'На главную');
      logo.before(link);
      link.append(logo);
    }

    const parrotUrl = 'https://static.tildacdn.com/tila3766-3066-4430-b138-613762336533/Point_Parrot_04_Flig.gif';
    for (const selector of [
      '#rec6581628901 [data-elem-id="1796562887899"] img',
      '#rec6585458701 [data-elem-id="1796572912161"] img',
      '.point-intro__bird',
    ]) useImage(selector, parrotUrl);

    if (iPhone) {
      const finishingBird = document.querySelector('#rec6585458701 [data-elem-id="1796572912161"] img');
      if (finishingBird) {
        finishingBird.classList.remove('t-img');
        finishingBird.loading = 'eager';
      }
    }

    const presentation = document.querySelector('#rec6581157301 [data-elem-id="1796561832578"] .tn-atom');
    if (presentation) {
      const links = [...presentation.closest('.r').querySelectorAll('a[href="#point-presentation"]')];
      const placeholder = presentation.querySelector('img');
      if (placeholder) {
        placeholder.classList.remove('t-img');
        placeholder.dataset.original = presentationBirds.still;
        placeholder.src = presentationBirds.still;
      }

      const picture = document.createElement('picture');
      picture.className = 'point-presentation-bird point-presentation-bird--default';
      const animated = document.createElement('source');
      const animationMedia = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
      animated.srcset = presentationBirds.animated;
      const still = document.createElement('img');
      still.alt = '';
      still.src = presentationBirds.still;
      picture.append(animated, still);

      const hover = document.createElement('img');
      hover.className = 'point-presentation-bird point-presentation-bird--hover';
      hover.alt = '';
      hover.src = presentationBirds.still;
      presentation.append(picture, hover);

      function syncPresentationAnimation() {
        const engaged = links.some((link) => link.matches(':hover, :focus-visible'));
        const media = engaged ? 'not all' : animationMedia;
        if (animated.media !== media) animated.media = media;
      }

      for (const link of links) {
        for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
          link.addEventListener(event, () => requestAnimationFrame(syncPresentationAnimation));
        }
      }
      syncPresentationAnimation();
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
      const videoID = surface.querySelector('[data-youtubeid]')?.dataset.youtubeid;
      if (videoID) {
        play.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
          const url = new URL('https://www.youtube.com/embed/' + encodeURIComponent(videoID));
          url.search = new URLSearchParams({ autoplay: '1', controls: '1', playsinline: '1', rel: '0' });
          const player = document.createElement('iframe');
          player.src = url.href;
          player.title = play.getAttribute('aria-label');
          player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
          player.allowFullscreen = true;
          player.referrerPolicy = 'strict-origin-when-cross-origin';
          player.style.cssText = 'display:block;width:100%;height:100%;border:0';
          surface.style.backgroundColor = '#000';
          surface.replaceChildren(player);
          player.focus({ preventScroll: true });
        }, { capture: true, once: true });
      }
    }

    useImage('#rec6589679301 [data-elem-id="1796585476748"] img', poster);
    useImage('#rec6589679301 [data-elem-id="1796585477705"] img', menuCharacter);
    const catSelector = '#rec6589402801 [data-elem-id="1796584483897"] img';
    const cat = document.querySelector(catSelector);
    if (cat) {
      cat.classList.remove('t-img');
      cat.loading = 'eager';
      useImage(catSelector, footerCatStill);
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let nearFooter = false;
      let animation;
      const syncCat = async () => {
        if (motion.matches) {
          useImage(catSelector, footerCatStill);
          return;
        }
        if (!nearFooter) return;
        if (!animation) {
          animation = new Image();
          animation.src = footerCat;
        }
        try {
          await animation.decode();
        } catch {
          animation = undefined;
          return;
        }
        if (!motion.matches) useImage(catSelector, footerCat);
      };
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        nearFooter = true;
        observer.disconnect();
        syncCat();
      }, { rootMargin: '800px 0px' });
      observer.observe(cat);
      motion.addEventListener('change', syncCat);
    }

    initMenu();
    initCookieNotice();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
