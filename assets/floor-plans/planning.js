(() => {
  function init() {
    const section = document.getElementById('rec6584241801');
    const options = window.pointPlans;
    if (!section || !options) return;

    const atom = (id) => section.querySelector(`[data-elem-id="${id}"] .tn-atom`);
    const groups = [
      ['studio', '1796569995228', 'Студия'],
      ['one', '1796569996618', 'Квартира с одной спальней'],
      ['two', '1796569998588', 'Квартира с двумя спальнями'],
      ['three', '1796570000314', 'Квартира с тремя спальнями'],
    ].filter(([kind, id]) => {
      if (options[kind]?.length) return true;
      atom(id)?.closest('.t396__elem')?.style.setProperty('display', 'none', 'important');
      return false;
    });
    if (!groups.length) {
      section.hidden = true;
      return;
    }
    const kinds = groups.map(([kind]) => kind);
    const tabs = groups.map(([, id]) => atom(id));
    const fields = ['1796570003071', '1796570003902', '1796570071988',
      '1796570074319', '1796570076931', '1796570078748'].map(atom);
    const image = atom('1796569926715');
    if (!image || tabs.some((tab) => !tab) || fields.some((field) => !field)) return;

    const board = image.closest('.t396__artboard');
    const captions = ['1796570070724', '1796570073364', '1796570075870', '1796570077849'].map(atom);
    const divider = atom('1796569929355');
    const specs = document.createElement('dl');
    specs.className = 'point-plan-specs';
    const specValues = captions.map((label, index) => {
      const item = document.createElement('div');
      const name = document.createElement('dt');
      const value = document.createElement('dd');
      name.textContent = label?.textContent.trim() || '';
      item.append(name, value);
      specs.append(item);
      for (const layer of [label, fields[index + 2]]) layer?.closest('.t396__elem')?.classList.add('point-plan-legacy-spec');
      return value;
    });
    if (board && divider && captions[0]) {
      board.append(specs);
      const alignSpecs = () => {
        const frame = board.getBoundingClientRect();
        const span = divider.getBoundingClientRect();
        const top = captions[0].getBoundingClientRect().top;
        const zoom = frame.width / board.offsetWidth || 1;
        if (span.width) {
          specs.style.left = `${(span.left - frame.left) / zoom}px`;
          specs.style.top = `${(top - frame.top) / zoom}px`;
          specs.style.width = `${span.width / zoom}px`;
        }
      };
      const observer = new ResizeObserver(alignSpecs);
      observer.observe(board);
      observer.observe(divider);
      window.addEventListener('resize', alignSpecs, { passive: true });
      requestAnimationFrame(alignSpecs);
    }

    const amount = document.createElement('span');
    amount.className = 'point-plan-number';
    const unit = document.createElement('span');
    unit.className = 'point-plan-unit';
    const power = document.createElement('sup');
    power.textContent = '2';
    unit.append('м', power);
    fields[1].classList.add('point-plan-area');
    fields[1].replaceChildren(amount, unit);
    fields[0].classList.add('point-plan-name');

    const gallery = document.createElement('div');
    gallery.className = 'point-plan-gallery';
    gallery.id = 'point-plan-gallery';
    gallery.setAttribute('role', 'tabpanel');
    gallery.tabIndex = 0;
    const drawing = document.createElement('div');
    drawing.className = 'point-plan-drawing';
    const originalArrow = document.querySelector(
      '#rec6582701801 [data-group-organism-role-value="slider-arrow-next"] img',
    );
    const arrowSource = originalArrow?.dataset.original || originalArrow?.getAttribute('src');

    function arrow(direction, label) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `point-plan-arrow point-plan-arrow--${direction}`;
      button.setAttribute('aria-label', label);
      if (arrowSource) {
        const icon = document.createElement('img');
        icon.src = arrowSource;
        icon.alt = '';
        button.append(icon);
      } else {
        button.textContent = direction === 'next' ? '→' : '←';
      }
      return button;
    }

    const prev = arrow('prev', 'Предыдущая планировка');
    const next = arrow('next', 'Следующая планировка');
    const features = document.createElement('div');
    features.className = 'point-plan-features';
    drawing.setAttribute('aria-live', 'polite');
    gallery.append(drawing, prev, next, features);
    image.append(gallery);
    image.classList.add('point-plan-image');
    const tablist = document.createElement('div');
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', 'Тип квартиры');
    tablist.className = 'point-plan-tablist';
    tablist.setAttribute('aria-owns', kinds.map((kind) => 'point-plan-tab-' + kind).join(' '));
    section.prepend(tablist);

    let type = 0;
    let variant = 0;

    function render() {
      const variants = options[kinds[type]];
      const plan = variants[variant];
      const title = groups[type][2];
      fields[0].textContent = title;
      amount.textContent = plan.area;
      const values = [plan.section, plan.floor, plan.bathrooms, '2,7 м'];
      values.forEach((value, index) => {
        fields[index + 2].textContent = value;
        specValues[index].textContent = value;
      });
      tabs.forEach((tab, index) => {
        tab.setAttribute('aria-selected', String(index === type));
        tab.tabIndex = index === type ? 0 : -1;
      });
      features.replaceChildren(...plan.features.map((name) => {
        const tag = document.createElement('span');
        tag.textContent = name;
        return tag;
      }));
      const picture = new Image();
      picture.alt = `${title}, ${plan.area} м², этаж ${parseInt(plan.floor, 10)}, вариант ${variant + 1} из ${variants.length}`;
      picture.draggable = false;
      picture.onerror = () => {
        if (picture.parentNode !== drawing) return;
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.textContent = 'Загрузить планировку ещё раз';
        retry.onclick = render;
        drawing.replaceChildren(retry);
      };
      picture.onload = () => {
        if (picture.parentNode !== drawing) return;
        for (const step of [-1, 1]) {
          const preload = new Image();
          preload.fetchPriority = 'low';
          preload.src = variants[(variant + step + variants.length) % variants.length].image;
        }
      };
      drawing.replaceChildren(picture);
      picture.src = plan.image;
      gallery.setAttribute('aria-label', `Вариант ${variant + 1} из ${variants.length}`);
      gallery.setAttribute('aria-labelledby', tabs[type].id);
      prev.disabled = next.disabled = variants.length < 2;
    }

    function selectType(index, focus = false) {
      type = index;
      variant = 0;
      render();
      if (focus) tabs[index].focus();
    }

    tabs.forEach((tab, index) => {
      tab.id = 'point-plan-tab-' + kinds[index];
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', gallery.id);
      tab.addEventListener('click', (event) => {
        event.preventDefault();
        selectType(index);
      });
      tab.addEventListener('keydown', (event) => {
        const last = tabs.length - 1;
        const targets = {
          ArrowLeft: (index + last) % tabs.length,
          ArrowRight: (index + 1) % tabs.length,
          Home: 0,
          End: last,
          Enter: index,
          ' ': index,
        };
        if (!Object.hasOwn(targets, event.key)) return;
        event.preventDefault();
        selectType(targets[event.key], true);
      });
    });

    function move(step) {
      const count = options[kinds[type]].length;
      variant = (variant + step + count) % count;
      render();
    }

    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    let touchStart;
    drawing.addEventListener('touchstart', (event) => {
      touchStart = event.touches.length === 1 ? event.touches[0] : undefined;
    }, { passive: true });
    drawing.addEventListener('touchend', (event) => {
      const end = event.changedTouches[0];
      if (!touchStart || !end || end.identifier !== touchStart.identifier) return;
      const x = end.clientX - touchStart.clientX;
      const y = end.clientY - touchStart.clientY;
      touchStart = undefined;
      if (Math.abs(x) > 32 && Math.abs(x) > Math.abs(y) * 1.4) move(x < 0 ? 1 : -1);
    }, { passive: true });
    drawing.addEventListener('touchcancel', () => { touchStart = undefined; });
    gallery.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    });
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
