(() => {
  const staticContent = '[data-elem-type="text"], [data-elem-type="button"]';
  const slide = '[data-group-organism-role-value="slider-slide"]';

  function init() {
    const mobileTitles = [
      ['6581628901', '1796562884574', '<span class="point-architecture-emphasis">Современная<br>архитектура</span><br>в знакомой среде', 'architecture'],
      ['6581883801', '1796563474022', 'Место с которого<br>начинается<br>своё', 'curtain'],
      ['6582701801', '1796565544784', 'Пространство,<br>где есть всему<br><span style="color:#a8b2eb">своё место</span>', 'yard'],
    ];
    for (const [id, layer, lines, name] of mobileTitles) {
      const section = document.getElementById('rec' + id);
      const title = section?.querySelector('[data-elem-id="' + layer + '"] .tn-atom');
      if (!title) continue;
      const original = document.createElement('span');
      original.className = 'point-' + name + '-title-original';
      original.append(...title.childNodes);
      const compact = document.createElement('span');
      compact.className = 'point-' + name + '-title-compact';
      compact.innerHTML = lines;
      title.append(original, compact);
      section.classList.add('point-' + name + '-title-ready');
    }

    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const pending = new Map();
    const mobile = matchMedia('(max-width: 767px)');

    function clearNestedEntrance(element) {
      for (const layer of [element, ...element.querySelectorAll('[data-animate-style], [data-animate-sbs-event]')]) {
        layer.classList.remove('t-animate', 't396__elem--anim-hidden', 'point-content-enter');
        layer.removeAttribute('data-animate-style');
        layer.removeAttribute('data-animate-sbs-event');
      }
    }

    const badgeIds = ['1796579394173', '1796584476501'];
    const badgeText = badgeIds.map((id) => document.querySelector(`[data-elem-id="${id}"]`)).filter(Boolean);
    for (const label of badgeText) {
      clearNestedEntrance(label);
      label.classList.add('point-static-label-text');
    }

    function reveal(trigger, immediate = false) {
      for (const { layer, delay } of pending.get(trigger) ?? []) {
        const complete = () => layer.classList.remove('point-content-enter');
        if (immediate || reducedMotion.matches) complete();
        else if (mobile.matches) {
          complete();
          layer.animate?.([{ opacity: .35, translate: '0 8px' }, { opacity: 1, translate: 'none' }],
            { duration: 260, easing: 'ease-out' });
        }
        else gsap.to(layer, {
          '--point-content-progress': 1, duration: .78, delay: delay / 1000, ease: 'power2.inOut', onComplete: complete,
        });
      }
      pending.delete(trigger);
    }

    function watch(layers, sharedTrigger, delay = 0) {
      if (!layers.length) return;
      for (const element of layers) {
        element.classList.remove('t-animate');
        element.classList.add('point-content-enter');
        const trigger = sharedTrigger || element;
        if (!pending.has(trigger)) pending.set(trigger, []);
        pending.get(trigger).push({ layer: element, delay });
        element.addEventListener('focusin', () => reveal(trigger, true), { once: true });
      }
    }

    function block(id, selector) {
      return [...document.querySelectorAll(`#rec${id} :is(${selector})`)];
    }

    const plan = '6584241801';
    for (const id of ['6581430401', '6582701801', '6583464201', plan,
      '6585118001', '6586161101', '6587461801', '6588865901']) {
      watch(block(id, staticContent).filter((element) => !element.classList.contains('t-animate')
        && !element.dataset.animateStyle && !element.dataset.animateSbsEvent && !element.closest(slide)
        && !element.classList.contains('point-static-label-text')));
    }

    for (const id of ['6582701801', '6583464201', '6585118001']) {
      for (const container of block(id, `${slide} > .tn-molecule`)) {
        const captions = [...container.children].filter((element) => element.dataset.elemType !== 'image');
        const layers = captions.map((element) => element.firstElementChild).filter(Boolean);
        watch(layers, captions[0]);
      }
      watch(block(id, '[data-group-organism-role-value="slider-arrows-container"] > .tn-molecule'));
    }

    const presentation = '6583351001';
    watch(block(presentation, '[data-elem-id="1796567318129"]'));
    watch(block(presentation, '[data-elem-id="1796567318417"]'), null, 60);

    const [discountBoard] = block('6580812501', '.t396__artboard');
    if (discountBoard) {
      clearNestedEntrance(discountBoard);
      discountBoard.classList.add('point-form-entrance');
    }

    const footer = '6589402801';
    const rows = [
      ['1796584477396', '1796584478138'],
      ['1796584478867', '1796584479987'],
      ['1796584481101', '1796584481798'],
      ['1796584482472', '1796584483216'],
      ['1796584484669'],
      ['1796584484932'],
    ];
    rows.forEach((ids, index) => {
      watch(block(footer, ids.map((id) => `[data-elem-id="${id}"]`).join(',')), null, index * 55);
    });
    const visibility = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !mobile.matches) continue;
        observer.unobserve(entry.target);
        reveal(entry.target);
      }
    }, { rootMargin: '48px 0px' });
    function syncVisibility() {
      if (!mobile.matches) {
        visibility.disconnect();
        return;
      }
      for (const id of ['6582701801', '6583464201', '6586161101', '6589402801']) {
        for (const layer of block(id, '[data-elem-type="text"][data-animate-style="fadeinup"]')) {
          const shown = layer.classList.contains('t-animate_started');
          layer.classList.remove('t-animate', 't396__elem--anim-hidden');
          layer.removeAttribute('data-animate-style');
          if (!shown && !pending.has(layer)) watch([layer]);
        }
      }
      for (const trigger of pending.keys()) visibility.observe(trigger);
    }
    for (const trigger of pending.keys()) {
      if (!mobile.matches) ScrollTrigger.create({
        trigger, start: 'top bottom-=24', once: true,
        onEnter: () => { if (!mobile.matches) reveal(trigger); },
      });
    }
    mobile.addEventListener('change', () => {
      if (!mobile.matches) for (const trigger of pending.keys()) reveal(trigger, true);
      syncVisibility();
    });
    syncVisibility();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
