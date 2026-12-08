(() => {
  function init() {
    const discount = document.getElementById('rec6580812501');
    const heading = discount?.querySelector('[data-elem-id="1796560923009"] .tn-atom');
    if (heading) {
      const mobile = document.createElement('span');
      mobile.className = 'point-discount-title-mobile';
      mobile.append(...heading.childNodes);
      const desktop = document.createElement('span');
      desktop.className = 'point-discount-title-desktop';
      desktop.innerHTML = 'Выберите свою точку<br>на карте со <span class="point-discount-title-emphasis">скидкой<br>до 3,3 млн. руб.</span>';
      heading.append(mobile, desktop);
      discount.classList.add('point-discount-title-ready');
    }

    const price = document.querySelector('#rec6589254301 [data-elem-id="1796560923878"] .tn-atom');
    if (price) price.textContent = 'от 3,7 млн. руб.';
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
