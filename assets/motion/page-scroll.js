(() => {
  const iPhone = /\biPhone\b/.test(navigator.userAgent);
  if (iPhone) document.documentElement.classList.add('point-iphone');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lenis;
  const stopWheelScroll = () => lenis?.reset();

  function navigateFromMenu(event) {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('#point-menu-panel a[href^="#rec"]');
    if (!link || link.hasAttribute('aria-haspopup')) return;
    const hash = link.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    event.stopPropagation();
    stopWheelScroll();
    document.dispatchEvent(new Event('point:menu-navigate'));

    const deadline = performance.now() + 700;
    function go(now) {
      if (document.body.classList.contains('t-body_popupshowed') && now < deadline) {
        requestAnimationFrame(go);
        return;
      }
      const anchor = target.closest('.point-complex-curtain-scene') || target;
      const header = document.querySelector('#rec6581015701 .t396__artboard');
      const top = window.scrollY + anchor.getBoundingClientRect().top - (header?.getBoundingClientRect().bottom || 0);
      if (location.hash !== hash) history.pushState(null, '', hash);
      if (!anchor.hasAttribute('tabindex')) anchor.tabIndex = -1;
      anchor.focus({ preventScroll: true });
      if (lenis && !reducedMotion.matches) lenis.scrollTo(top);
      else window.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
    requestAnimationFrame(go);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const { gsap, ScrollTrigger, Lenis } = window;
    if (iPhone) {
      // Scroll travel needs a height that does not change with the Safari toolbar.
      const viewport = document.createElement('div');
      viewport.id = 'point-scroll-viewport';
      viewport.setAttribute('aria-hidden', 'true');
      viewport.style.cssText = 'position:fixed;inset:0 auto auto 0;width:0;height:100lvh;visibility:hidden;pointer-events:none';
      document.body.prepend(viewport);
    } else if (gsap && ScrollTrigger && Lenis && !matchMedia('(pointer: coarse)').matches) {
      const root = document.documentElement;
      let blocked = false;
      lenis = new Lenis({
        lerp: 0.12,
        syncTouch: false,
        // Keep wheel inertia continuous when a single-line text field passes under the pointer.
        prevent: (element) => element.matches('dialog, .t-popup, input:is([type=number],[type=range],[type=date]), textarea, select, [contenteditable]'),
        virtualScroll: ({ deltaX, deltaY, event }) => !reducedMotion.matches && !event.defaultPrevented
          && !event.ctrlKey && !event.shiftKey && !blocked
          && (event.type !== 'wheel' || (event.cancelable && Math.abs(deltaY) > Math.abs(deltaX))),
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((seconds) => lenis.raf(seconds * 1000));
      gsap.ticker.lagSmoothing(100, 34);
      const observer = new MutationObserver(() => {
        const nowBlocked = document.body.classList.contains('t-body_popupshowed')
          || root.matches('.point-menu-open, .point-contact-open, .point-map-open');
        if (nowBlocked === blocked) return;
        blocked = nowBlocked;
        stopWheelScroll();
      });
      const options = { attributes: true, attributeFilter: ['class'] };
      observer.observe(root, options);
      observer.observe(document.body, options);
    }
    document.addEventListener('point:intro-travel', stopWheelScroll);
    document.addEventListener('point:horizontal-scroll', stopWheelScroll);
    document.addEventListener('point:menu-open', stopWheelScroll);
    window.addEventListener('click', navigateFromMenu, true);
    for (const type of ['pointerdown', 'touchstart', 'keydown', 'popstate']) {
      window.addEventListener(type, stopWheelScroll, { passive: true });
    }
    reducedMotion.addEventListener('change', stopWheelScroll);
  }, { once: true });
})();
