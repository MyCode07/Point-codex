(() => {
  function init() {
    const section = document.getElementById('rec6584241801');
    const options = window.pointDemoPlans;
    if (!section || !options) return;

    const atom = (id) => section.querySelector(`[data-elem-id="${id}"] .tn-atom`);
    const kinds = ['studio', 'one', 'two', 'three'];
    const tabs = ['1796569995228', '1796569996618', '1796569998588', '1796570000314'].map(atom);
    const fields = ['1796570003071', '1796570003902', '1796570071988',
      '1796570074319', '1796570076931', '1796570078748'].map(atom);
    const image = atom('1796569926715');
    if (!image || tabs.some((tab) => !tab) || fields.some((field) => !field)) return;

    const gallery = document.createElement('div');
    gallery.className = 'point-plan-gallery';
    gallery.id = 'point-plan-gallery';
    gallery.setAttribute('aria-live', 'polite');
    const drawing = document.createElement('div');
    drawing.className = 'point-plan-drawing';
    const caption = document.createElement('div');
    caption.className = 'point-plan-caption';
    caption.textContent = 'Демонстрационная планировка';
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
    gallery.append(drawing, caption, prev, next);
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
      const values = [plan.title, `${plan.area} м²`, plan.section, plan.floor, plan.bathrooms, plan.ceiling];
      fields.forEach((field, index) => { field.textContent = values[index]; });
      tabs.forEach((tab, index) => {
        tab.setAttribute('aria-selected', String(index === type));
        tab.tabIndex = index === type ? 0 : -1;
      });
      const labels = plan.labels.map(([x, y, text]) => `<text x="${x}" y="${y}">${text}</text>`).join('');
      drawing.innerHTML = `<svg viewBox="0 0 320 220" role="img" aria-label="${plan.title}, вариант ${variant + 1}">
        <path class="point-plan-outline" d="${plan.outline}"/>
        <path class="point-plan-walls" d="${plan.walls}"/>${labels}</svg>`;
      gallery.setAttribute('aria-label', `Вариант ${variant + 1} из ${variants.length}`);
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

    for (const [button, step] of [[prev, -1], [next, 1]]) {
      button.addEventListener('click', () => {
        const count = options[kinds[type]].length;
        variant = (variant + step + count) % count;
        render();
      });
    }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
