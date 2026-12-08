(() => {
  const cards = document.querySelectorAll(
    '#rec6588058701 [data-group-organism-role-value="slider-slide"][data-animate-style="fadeinup"]',
  );
  for (const card of cards) {
    card.classList.remove('t-animate', 't396__group--anim-hidden');
    for (const attribute of card.getAttributeNames()) {
      if (attribute.startsWith('data-animate-')) card.removeAttribute(attribute);
    }
  }
})();
