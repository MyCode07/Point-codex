(() => {
  function init() {
    const finishing = document.getElementById('rec6585458701');
    const bird = finishing?.querySelector('[data-elem-id="1796572912161"]');
    const card = finishing?.querySelector('[data-elem-id="1796572908753"]');
    if (bird && card) {
      // The original parrot GIF uses 916 px including transparent padding.
      const feet = 731 / 916;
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

    const apartments = document.querySelector('#rec6588865901 .t396__artboard');
    const panels = [
      ['1796582895000', '1796582940579'],
      ['1796582896279', '1796582941513'],
    ];
    if (apartments) {
      const layoutBranches = () => {
        if (window.innerWidth >= 1024) return;
        const board = apartments.getBoundingClientRect();
        const zoom = board.width / apartments.offsetWidth || 1;
        for (const [background, artwork] of panels) {
          const panel = apartments.querySelector('[data-elem-id="' + background + '"]');
          const branch = apartments.querySelector('[data-elem-id="' + artwork + '"]');
          if (!panel || !branch) continue;
          const box = panel.getBoundingClientRect();
          const offset = Math.max(0, box.width / zoom - 111);
          const left = (box.left - board.left) / zoom + apartments.scrollLeft + offset;
          branch.style.setProperty('--point-apartment-branch-left', left + 'px');
          branch.style.setProperty('--point-apartment-branch-crop', '51px');
        }
      };
      new ResizeObserver(layoutBranches).observe(apartments);
      layoutBranches();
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
