(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let destination = 0;
  let position = 0;
  let lastFrame = 0;
  const wheelTimeConstant = 90;

  function stopWheelScroll() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function advanceWheel(now) {
    const remaining = destination - position;
    if (Math.abs(remaining) <= 1) {
      window.scrollTo({ top: destination, behavior: 'instant' });
      frame = 0;
      return;
    }
    position += remaining * (1 - Math.exp(-Math.max(0, now - lastFrame) / wheelTimeConstant));
    lastFrame = now;
    window.scrollTo({ top: position, behavior: 'instant' });
    frame = requestAnimationFrame(advanceWheel);
  }

  function smoothWheel(event) {
    if (event.defaultPrevented || document.documentElement.classList.contains('point-menu-open')) {
      stopWheelScroll();
      return;
    }
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
    if (reducedMotion.matches || !event.cancelable || event.ctrlKey || event.shiftKey || !event.deltaY
        || Math.abs(event.deltaX) >= Math.abs(event.deltaY)
        || event.target.closest?.('dialog, .t-popup, input, textarea, select, [contenteditable]')) return;

    event.preventDefault();
    if (!frame) {
      position = destination = window.scrollY;
      lastFrame = performance.now();
      frame = requestAnimationFrame(advanceWheel);
    }
    const end = document.documentElement.scrollHeight - window.innerHeight;
    destination = Math.max(0, Math.min(end, destination + event.deltaY * unit));
  }

  function navigateFromMenu(event) {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest?.('#rec6589679301 a[href^="#rec"]');
    if (!link || link.hasAttribute('aria-haspopup')) return;
    const hash = link.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;

    event.preventDefault();
    event.stopPropagation();
    stopWheelScroll();
    document.dispatchEvent(new Event('point:menu-navigate'));
    link.closest('#rec6589679301').querySelector('a[href="#closepopup"]')?.click();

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
      window.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
    requestAnimationFrame(go);
  }

  // Register after the intro so its one-gesture transition can consume the wheel first.
  document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('wheel', smoothWheel, { passive: false });
    document.addEventListener('click', (event) => {
      if (event.target.closest?.('#rec6581015701 a[href="#point-menu"]')) stopWheelScroll();
    }, true);
    window.addEventListener('click', navigateFromMenu, true);
    for (const type of ['pointerdown', 'touchstart', 'keydown', 'popstate']) {
      window.addEventListener(type, stopWheelScroll, { passive: true });
    }
    reducedMotion.addEventListener('change', stopWheelScroll);
  }, { once: true });
})();
