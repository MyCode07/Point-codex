(() => {
  const selector = ':is(#rec6581628901, #rec6581157301, #rec6581015701) [data-animate-sbs-event]';
  const removeSupersededSteps = () => {
    for (const layer of document.querySelectorAll(selector)) {
      for (const name of layer.getAttributeNames()) {
        if (name.startsWith('data-animate-sbs-')) layer.removeAttribute(name);
      }
      layer.classList.remove('t396__elem--anim-hidden');
    }
  };

  // Clear the old Zero Block attributes before Tilda starts the duplicate
  // transitions now handled by the History scene and hero sequence.
  const observer = new MutationObserver(removeSupersededSteps);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => {
    removeSupersededSteps();
    observer.disconnect();
  }, { once: true });
  removeSupersededSteps();
})();
