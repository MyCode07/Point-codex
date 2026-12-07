(() => {
  const clamp = (value) => Math.max(0, Math.min(1, value));

  function facadeEffect() {
    const section = document.getElementById('rec6581733201');
    if (!section) return null;

    const ids = ['1796563085584', '1796563087788', '1796563090191'];
    const photos = ids.map((id) => section.querySelector(`[data-elem-id="${id}"] .tn-atom`)).filter(Boolean);
    if (!photos.length) return null;

    return {
      update(height) {
        const endRadius = window.innerWidth < 640 ? 6 : 8;
        for (const photo of photos) {
          const box = photo.getBoundingClientRect();
          if (!box.height) continue;

          const progress = clamp((height * 0.94 - box.top) / (height * 0.66));
          const capsule = Math.min(box.width, box.height) / 2;
          const radius = capsule + (endRadius - capsule) * progress;
          photo.style.setProperty('--point-facade-radius', `${radius.toFixed(2)}px`);
          photo.classList.add('point-facade-photo');
        }
      },
    };
  }

  function init() {
    const effects = [facadeEffect()].filter(Boolean);
    if (!effects.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function update() {
      frame = 0;
      if (reducedMotion.matches) return;

      const height = window.visualViewport?.height ?? window.innerHeight;
      for (const effect of effects) effect.update(height);
    }

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    window.visualViewport?.addEventListener('resize', queue, { passive: true });
    window.addEventListener('load', queue, { once: true });
    window.addEventListener('pageshow', queue);
    reducedMotion.addEventListener('change', queue);
    queue();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
