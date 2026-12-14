(() => {
  const excluded = 'script, style, template, noscript, svg, math, input, textarea, select, iframe, [contenteditable], [data-point-typography="off"]';
  const boundary = 'address, article, aside, blockquote, button, dd, dialog, div, dl, dt, fieldset, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, p, pre, section, table, td, th, ul';
  const connectors = /(?<![\p{L}\p{N}-])(?:а|без|близ|в|вне|во|возле|вокруг|для|до|за|и|из|из-за|из-под|или|к|ко|либо|меж|между|на|над|не|ни|но|о|об|около|от|перед|по|под|при|про|с|сквозь|со|среди|у|через|что)([ \t\r\n]+)(?=[\p{L}\p{N}«„“(])/giu;

  function bindRun(nodes) {
    if (!nodes.length) return;
    const text = nodes.map((node) => node.data).join('');
    const spaces = [...text.matchAll(connectors)].map((hit) => {
      const end = hit.index + hit[0].length;
      return { from: end - hit[1].length, to: end };
    });
    if (!spaces.length) return;

    let nodeStart = 0;
    let spaceIndex = 0;
    for (const node of nodes) {
      const value = node.data;
      const end = nodeStart + value.length;
      let changed = '';
      let copied = 0;
      while (spaceIndex < spaces.length && spaces[spaceIndex].from < end) {
        const { from, to } = spaces[spaceIndex];
        changed += value.slice(copied, Math.max(0, from - nodeStart));
        if (from >= nodeStart) changed += '\u00a0';
        copied = Math.min(value.length, to - nodeStart);
        if (to > end) break;
        spaceIndex += 1;
      }
      changed += value.slice(copied);
      if (value !== changed) node.data = changed;
      nodeStart = end;
      if (spaceIndex === spaces.length) break;
    }
  }

  function format(root) {
    const nodes = [];
    function flush() {
      bindRun(nodes);
      nodes.length = 0;
    }
    function visit(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.data) nodes.push(node);
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      if (node.matches(excluded) || node.tagName === 'BR') {
        flush();
        return;
      }
      const block = node.matches(boundary);
      if (block) flush();
      for (const child of node.childNodes) visit(child);
      if (block) flush();
    }
    visit(root);
    flush();
  }

  function init() {
    let frame = 0;
    const pending = new Set([document.body]);
    const observer = new MutationObserver((changes) => {
      for (const { target, addedNodes, type } of changes) {
        const element = target.nodeType === Node.TEXT_NODE ? target.parentElement : target;
        if (!element?.closest || element.closest(excluded)) continue;
        if (type === 'characterData' || [...addedNodes].some((node) => node.nodeType === Node.TEXT_NODE)) {
          pending.add(element.closest(boundary) || element);
        }
        for (const node of addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE || node.matches(excluded)) continue;
          pending.add(node.matches(boundary) ? node : element.closest(boundary) || node);
        }
      }
      if (pending.size && !frame) frame = requestAnimationFrame(update);
    });

    function update() {
      frame = 0;
      for (const root of pending) {
        if (!root.isConnected) continue;
        let parent = root.parentElement;
        while (parent && !pending.has(parent)) parent = parent.parentElement;
        if (!parent) format(root);
      }
      pending.clear();
      observer.takeRecords();
    }

    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    frame = requestAnimationFrame(update);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
