(() => {
  function init() {
    const finishing = document.getElementById('rec6585458701');
    const bird = finishing?.querySelector('[data-elem-id="1796572912161"]');
    const card = finishing?.querySelector('[data-elem-id="1796572908753"]');
    if (bird && card) {
      // The feet in the original 1030 px GIF end at rows 767–769.
      const feet = 769 / 1030;
      const alignBird = () => {
        const image = bird.getBoundingClientRect();
        const edge = card.getBoundingClientRect().top;
        if (!image.height || !card.offsetHeight) return;
        const scale = image.height / bird.offsetHeight || 1;
        const offset = (edge - image.top - image.height * feet) / scale;
        bird.style.setProperty('--point-finishing-bird-offset', `${offset}px`);
      };
      const observer = new ResizeObserver(alignBird);
      observer.observe(bird);
      observer.observe(card);
      alignBird();
    }

    const benefitLists = document.querySelectorAll(
      '#rec6588865901 :is([data-elem-id="1796582944250"], [data-elem-id="1796582949314"]) .tn-atom',
    );
    for (const element of benefitLists) {
      const benefits = element.textContent.split('•').map((item) => item.trim()).filter(Boolean);
      if (benefits.length < 2) continue;
      const list = document.createElement('ul');
      list.className = 'point-apartment-benefits';
      list.setAttribute('role', 'list');
      for (const benefit of benefits) {
        const item = document.createElement('li');
        item.textContent = benefit;
        list.append(item);
      }
      element.replaceChildren(list);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
