(() => {
  const staticContent = '[data-elem-type="text"], [data-elem-type="button"]';
  const slide = '[data-group-organism-role-value="slider-slide"]';

  function init() {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const pending = new Map();

    function reveal(trigger, immediate = false) {
      for (const { layer, delay } of pending.get(trigger) ?? []) {
        const complete = () => layer.classList.remove('point-content-enter');
        if (immediate || reducedMotion.matches) complete();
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
        && !element.dataset.animateStyle && !element.dataset.animateSbsEvent && !element.closest(slide)));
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

    const contact = '6589254301';
    const [card] = block(contact, '[data-elem-id="1796584031674"]');
    const contactContent = block(contact, '[data-elem-id="1796560923009"], [data-elem-id="1796560923878"], [data-elem-type="form"]');
    if (card && contactContent[0]) watch([card, ...contactContent], contactContent[0]);

    const footer = '6589402801';
    const rows = [
      ['1796584476501', '1796584477396', '1796584478138'],
      ['1796584478867', '1796584479987'],
      ['1796584481101', '1796584481798'],
      ['1796584482472', '1796584483216'],
      ['1796584483897', '1796584484669'],
      ['1796584484932'],
    ];
    rows.forEach((ids, index) => {
      watch(block(footer, ids.map((id) => `[data-elem-id="${id}"]`).join(',')), null, index * 55);
    });
    for (const trigger of pending.keys()) {
      ScrollTrigger.create({
        trigger, start: 'top bottom-=24', once: true,
        onEnter: () => reveal(trigger),
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
