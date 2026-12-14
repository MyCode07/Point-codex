(() => {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const desktopPhoto = { width: 1920, height: 1079 };

  function maskGround(points, width, height) {
    const [left, right] = points;
    const leftEdge = left.x + left.width * .07;
    const leftGround = left.y + left.height * .89;
    const rightEdge = right.x + right.width * .96;
    const rightGround = right.y + right.height * .75;
    const leftInside = left.x + left.width * .94;
    const rightInside = right.x + right.width * .05;
    const path = [
      [0, leftGround + left.height * .26],
      [leftEdge * .44, leftGround + left.height * .15],
      [leftEdge * .74, leftGround + left.height * .15],
      [leftEdge, leftGround],
      [leftInside, left.y + left.height * .81],
      [leftInside + (rightInside - leftInside) * .64, right.y + right.height * .94],
      [rightInside, right.y + right.height * .89],
      [rightEdge, rightGround],
      [rightEdge + (width - rightEdge) * .14, rightGround - right.height * .045],
      [rightEdge + (width - rightEdge) * .14, rightGround + right.height * .11],
      [rightEdge + (width - rightEdge) * .44, rightGround + right.height * .17],
      [width, rightGround + right.height * .37],
    ].map(([x, y]) => `${Math.max(0, Math.min(width, x))},${Math.max(0, Math.min(height - 12, y))}`);
    return `M${path.join(' L')} L${width},${height} L0,${height} Z`;
  }
  // Section outlines from Figma, positioned relative to the original left outline in Zero Block.
  const towerVariants = [
    {
      anchor: '1796563827268',
      shapes: [
        { section: '02', bounds: [0, 0, 100, 100],
          viewBox: '0 0 342 595',
          path: `M 9 546 L 13.720703125 549 L 17 547 L 15.720703125 539.5 L 19.5 540 L 17.5 535.5 L 20 530.5 L 24 528 L 28 527
          L 32.5 530 L 36 532.5 C 37 534.3333333730698 40.720703125 537.5999999940395 40.720703125 538
          C 40.720703125 538.5 43.220703125 543 43.720703125 543.5
          C 44.120703130960464 543.9000000059605 42.720703125 546.1666666269302 43.720703125 547.5 L 42 562 L 114 595
          L 135.5 589 L 134.5 533 L 136.5 532 L 164 542 L 285.5 512 L 284.5 501 L 280.5 499.5 L 290.5 496.5 L 298.5 495
          L 342 507 L 342 53.5 L 258 47 L 258.720703125 32 L 248 31.5 L 248 18.5 L 230.720703125 18.5 L 225.720703125 18.5
          L 218.720703125 19 L 211 19 L 211 28 L 206.5 28 L 206.720703125 17 L 182.720703125 17.5 L 152.220703125 17.5
          L 152.220703125 13 L 152.220703125 11 L 142.5 11 L 136.720703125 11 L 134.220703125 11 L 127.970703125 11
          L 121.720703125 11 L 121.720703125 15.5 L 118.720703125 15.5 L 119.220703125 5.5 L 118.220703125 5
          L 117.720703125 0 L 91.220703125 0 L 90.720703125 16 L 89.720703125 16 L 89.28718566894531 17 L 68.220703125 17
          L 68.220703125 28.5 L 5.220703125 31 L 5.220703125 32.5 L 5.720703125 33 L 7.5 323 L 0.5 324.5 L 0.5 338
          L 8.5 340 L 8.5 348.5 L 1 350 L 0.5 363.5 L 8.5 365.5 L 8.5 377.5 L 1 379 L 0.5 392.5 L 8.5 395 L 8.5 404.5
          L 1.5 406 L 1 420 L 8.5 422.5 L 8.5 433.4994201660156 L 9 440.5 L 1.220860481262207 442.5 L 0 456.5 L 9 460.5
          L 8.720860481262207 472.7668151855469 L 8.720860481262207 474.4988708496094 L 8.720860481262207 480.4988708496094
          L 8.720860481262207 482.1326599121094 L 8.720860481262207 482.9986877441406 L 8.5 507 L 9 546 Z` },
        { section: '01', bounds: [156.871345, 9.747899, 113.862744, 86.554622],
          viewBox: '0 0 389.41058349609375 515',
          path: `M 0 477.46319580078125 L 0 46.04023361206055 L 87 37.5 L 126 34 L 126 28 L 142.5 26.5 L 157 25.5 L 160 20.5
          L 163.8739013671875 20.5 L 168 28 L 178 27.5 L 177.5 8 L 216 3 L 255.5 0.5 L 263 0 L 263.5 1.5 L 269 2 L 276.5 2
          L 389.41058349609375 9.5 L 389.41058349609375 16.01079559326172 L 387.5 406 L 117.61788940429688 515
          L 0 479.96563720703125 L 0 477.46319580078125 Z` },
      ],
    },
    {
      anchor: '1796563827573',
      shapes: [
        { section: '02', bounds: [0, 0, 100, 100],
          viewBox: '0 0 118.99951934814453 207',
          path: `M 3.4995195865631104 190 L 2.9995195865631104 177 L 2.9995195865631104 176 L 3.2953083515167236 176
          L 3.366826295852661 174.4060821533203 L 2.2953083515167236 172.80303955078125
          L 2.2953083515167236 172.36172485351562 L 3.2953083515167236 172.5 L 3.2953083515167236 161.63577270507812
          L 0.49951958656311035 160.5 L 0.49951958656311035 158.5 L 0.49951958656311035 153.5 L 2.9995195865631104 153
          L 2.9995195865631104 147 L 0.49951958656311035 146 L 0.49951958656311035 141 L 2.9995195865631104 140.5
          L 2.9995195865631104 137.5 L 0.49951958656311035 136.5 L 0.49951958656311035 132 L 2.9995195865631104 131
          L 2.9995195865631104 127.5 L 0 126.5 L 0.5 121.5 L 3 121 L 3 118.5 L 0 117.5 L 0.5 112.5 L 3 112.5
          L 1.6503938436508179 11.211799621582031 L 1.476312518119812 11.037717819213867
          L 1.476312518119812 10.515474319458008 L 23.99951934814453 10 L 23.99951934814453 5.5
          L 31.54787826538086 5.248549461364746 L 31.896041870117188 5.248549461364746 L 31.99952507019043 0
          L 41.4995231628418 0 L 41.4995231628418 2 L 41.847686767578125 2.1740808486938477 L 41.4995231628418 5.5
          L 42.51499938964844 5.422630310058594 L 42.51499938964844 3.5999999046325684
          L 46.4995231628418 3.5999999046325684 L 52.9995231628418 3.5999999046325684 L 52.9995231628418 6
          L 59.9995231628418 6 L 63.54251480102539 5.641199111938477 L 71.99951934814453 6 L 71.99951934814453 9.5
          L 73.49951934814453 9.5 L 73.49951934814453 6.5 L 78.80899810791016 6.467118263244629
          L 81.24613952636719 6.467118263244629 L 82.98695373535156 6.467118263244629 L 86.49951934814453 6.5
          L 86.49951934814453 11 L 89.99951934814453 11 L 89.99951934814453 16 L 118.99951934814453 19
          L 118.99951934814453 176.68943786621094 L 104.49951934814453 172.5 L 102.99951934814453 172.5
          L 98.49951934814453 173.5 L 99.49951934814453 174 L 99.49951934814453 178 L 96.49951934814453 179
          L 58.304927825927734 189.029296875 L 48.55637741088867 185.1995086669922 L 46.9995231628418 185.5
          L 47.4995231628418 205 L 39.4995231628418 207 L 14.499521255493164 195 L 15.499521255493164 191
          C 15.151358783245087 190.53578335046768 15.620206758379936 189.51672165095806 15.480941772460938 189.37745666503906
          C 15.306860536336899 189.20337542891502 14.436454772949219 187.63665142655373 14.436454772949219 187.4625701904297
          C 14.436454772949219 187.3233052045107 13.740129292011261 186.01189404726028 13.391966819763184 185.37359619140625
          L 11.740333557128906 184.0444793701172 L 9.999521255493164 183 L 9.499521255493164 184 L 8.499521255493164 183.5
          L 5.999518871307373 186 L 6.499518871307373 187.5 L 5.732390403747559 187.98480224609375 L 5.999518871307373 190
          L 4.8619842529296875 190.94418334960938 L 3.4995195865631104 190 Z` },
        { section: '01', bounds: [157.182472, 9.661843, 113.842438, 86.534097],
          viewBox: '0 0 135.47195434570312 179.12557983398438',
          path: `M 0 166.06948852539062 L 0 15.663296699523926 L 43.52030944824219 12.100435256958008
          L 43.346229553222656 10.011458396911621 L 54.83559036254883 8.663296699523926
          L 55.00967025756836 7.270647048950195 L 57.57640075683594 7.270647048950195 L 58.0986442565918 7.618809700012207
          L 58.453125 9 L 61.453125 9.5 L 61.453125 2 L 87.953125 0.5 L 88.12720489501953 0.5 L 88.953125 0.5 L 88.953125 0
          L 135.47195434570312 3.5220983028411865 L 135.47195434570312 5.3925042152404785
          L 135.47195434570312 5.566585540771484 L 135.47195434570312 143.09075927734375
          L 38.646034240722656 179.12557983398438 L 0 166.9398956298828 L 0 166.06948852539062 Z` },
      ],
    },
  ];

  function init() {
    const complex = document.getElementById('rec6582012001');
    if (!complex) return;

    const item = (id) => complex.querySelector(`[data-elem-id="${id}"]`);
    const markers = [
      { section: '02', marker: item('1796563827844'), label: item('1796563862163') },
      { section: '01', marker: item('1796563828120'), label: item('1796563862891') },
    ];
    const numbers = ['1796563873423', '1796563877130'].map((id) => item(id)?.querySelector('.tn-atom'));
    const floors = item('1796563875048')?.querySelector('.tn-atom');
    const apartments = item('1796563876462')?.querySelector('.tn-atom');
    const figures = { '01': ['22', '16'], '02': ['22', '16'] };
    const anchors = towerVariants.map(({ anchor }) => item(anchor)?.querySelector('.tn-atom'));
    if (markers.some(({ marker, label }) => !marker?.querySelector('img') || !label)
        || numbers.some((number) => !number) || anchors.some((anchor) => !anchor)) return;

    let selected = '02';

    const renderLayer = item('1796563760618');
    const renderImage = renderLayer?.querySelector('img');
    if (renderImage) {
      const desktop = matchMedia('(min-width: 1440px)');
      const outline = anchors[0].closest('.t396__elem');
      const markerTips = [[732, 192], [1243, 284]];

      function place(layer, x, y) {
        layer.dataset.pointComplexProjected = '';
        layer.style.setProperty('--point-complex-x', `${x}px`);
        layer.style.setProperty('--point-complex-y', `${y}px`);
      }

      function fitDesktopOutline() {
        if (!desktop.matches || !renderLayer.offsetWidth || !renderLayer.offsetHeight) return;
        const width = renderLayer.offsetWidth;
        const height = renderLayer.offsetHeight;
        const sourceWidth = renderImage.naturalWidth || desktopPhoto.width;
        const sourceHeight = renderImage.naturalHeight || desktopPhoto.height;
        const scale = Math.max(width / sourceWidth, height / sourceHeight);
        const photoWidth = sourceWidth * scale;
        const photoHeight = sourceHeight * scale;
        const x = (px) => (width - photoWidth) / 2 + px * photoWidth / desktopPhoto.width;
        const y = (px) => (height - photoHeight) / 2 + px * photoHeight / desktopPhoto.height;

        place(outline, x(598), y(189));
        outline.style.setProperty('--point-complex-width', `${342 * photoWidth / desktopPhoto.width}px`);
        outline.style.setProperty('--point-complex-height', `${595 * photoHeight / desktopPhoto.height}px`);
        for (const [index, { marker, label }] of markers.entries()) {
          const [tipX, tipY] = markerTips[index];
          const markerTop = y(tipY) - marker.offsetHeight;
          place(marker, x(tipX) - marker.offsetWidth / 2, markerTop);
          place(label, x(tipX) - label.offsetWidth / 2, markerTop + 15);
        }
      }

      new ResizeObserver(fitDesktopOutline).observe(renderLayer);
      renderImage.addEventListener('load', fitDesktopOutline);
      desktop.addEventListener('change', fitDesktopOutline);
      fitDesktopOutline();
    }

    function show(section) {
      complex.dataset.pointSection = section;
      for (const marker of markers) {
        const active = marker.section === section;
        marker.marker.classList.toggle('point-complex-active', active);
        marker.label.classList.toggle('point-complex-active', active);
        marker.button.setAttribute('aria-pressed', String(marker.section === selected));
      }
      for (const number of numbers) number.textContent = section;
      const [floorCount, apartmentCount] = figures[section];
      if (floors) floors.textContent = floorCount;
      if (apartments) apartments.textContent = apartmentCount;
    }

    function bind(node, section) {
      node.addEventListener('pointerenter', (event) => {
        if (event.pointerType === 'mouse') show(section);
      });
      node.addEventListener('pointerleave', (event) => {
        if (event.pointerType === 'mouse') show(selected);
      });
      node.addEventListener('click', () => {
        selected = section;
        show(selected);
      });
    }

    const outlines = [];
    for (const [index, { shapes }] of towerVariants.entries()) {
      const anchor = anchors[index];
      anchor.classList.add('point-complex-highlight');
      for (const shape of shapes) {
        const svg = document.createElementNS(svgNamespace, 'svg');
        const path = document.createElementNS(svgNamespace, 'path');
        const [left, top, width, height] = shape.bounds;
        svg.setAttribute('viewBox', shape.viewBox);
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.setAttribute('aria-hidden', 'true');
        svg.classList.add('point-complex-tower');
        svg.dataset.pointTower = shape.section;
        Object.assign(svg.style, { left: left + '%', top: top + '%', width: width + '%', height: height + '%' });
        path.setAttribute('d', shape.path);
        svg.append(path);
        anchor.append(svg);
        outlines.push(svg);
        bind(path, shape.section);
      }
    }

    const curtain = complex.querySelector(':scope > .point-complex-curtain');
    const maskBoard = curtain?.querySelector('#rec6581883801 .t396__artboard');
    if (maskBoard) {
      const silhouettes = document.createElement('div');
      silhouettes.className = 'point-complex-silhouettes';
      silhouettes.setAttribute('aria-hidden', 'true');
      const ground = document.createElementNS(svgNamespace, 'svg');
      const groundPath = document.createElementNS(svgNamespace, 'path');
      ground.classList.add('point-complex-mask-ground');
      ground.append(groundPath);
      silhouettes.append(ground);
      const copies = outlines.map((outline) => {
        const copy = outline.cloneNode(true);
        copy.removeAttribute('class');
        copy.removeAttribute('data-point-tower');
        silhouettes.append(copy);
        return copy;
      });
      maskBoard.append(silhouettes);

      function alignSilhouettes() {
        const frame = maskBoard.getBoundingClientRect();
        const zoom = frame.width / maskBoard.offsetWidth || 1;
        const visible = outlines.map((outline) => outline.getBoundingClientRect());
        const towers = visible.filter((box) => box.width && box.height).map((box) => ({
          x: (box.left - frame.left) / zoom,
          y: (box.top - frame.top) / zoom,
          width: box.width / zoom,
          height: box.height / zoom,
        }));
        const ready = frame.width > 0 && frame.height > 0 && towers.length === 2;
        curtain.classList.toggle('point-complex-curtain--registered', ready);
        if (ready) {
          const width = frame.width / zoom;
          const height = frame.height / zoom;
          ground.setAttribute('viewBox', `0 0 ${width} ${height}`);
          groundPath.setAttribute('d', maskGround(towers, width, height));
        }
        for (const [index, box] of visible.entries()) {
          Object.assign(copies[index].style, {
            left: `${(box.left - frame.left) / zoom}px`,
            top: `${(box.top - frame.top) / zoom}px`,
            width: `${box.width / zoom}px`,
            height: `${box.height / zoom}px`,
            display: box.width && box.height ? 'block' : 'none',
          });
        }
      }

      const resize = new ResizeObserver(alignSilhouettes);
      resize.observe(maskBoard);
      for (const outline of outlines) resize.observe(outline);
      window.addEventListener('resize', alignSilhouettes, { passive: true });
      alignSilhouettes();
    }

    for (const marker of markers) {
      const img = marker.marker.querySelector('img');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'point-complex-marker-button';
      button.setAttribute('aria-label', 'Секция ' + marker.section);
      marker.label.setAttribute('aria-hidden', 'true');
      marker.marker.classList.add('point-complex-marker');
      marker.label.classList.add('point-complex-marker-label');
      button.style.setProperty('--point-complex-marker-image', 'url(' + JSON.stringify(img.dataset.original || img.src) + ')');
      marker.marker.append(button);
      marker.button = button;
      bind(button, marker.section);
    }

    for (const number of numbers) {
      number.setAttribute('aria-live', 'polite');
      number.setAttribute('aria-atomic', 'true');
    }
    show(selected);

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
