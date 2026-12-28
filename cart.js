(() => {
  const dialog = document.getElementById('cart-dialog');
  const open = document.getElementById('open-cart');
  const count = document.getElementById('cart-count');
  const item = document.getElementById('cart-item');
  const empty = document.getElementById('cart-empty');
  const status = document.getElementById('cart-status');
  const strings = {
    ru: {cart:'Корзина',add:'В корзину',empty:'Корзина пуста.',total:'Итого',copy:'Скопировать заказ',clear:'Очистить',close:'Закрыть',minus:'Уменьшить',plus:'Увеличить',copied:'Заказ скопирован.',failed:'Не удалось скопировать заказ.'},
    en: {cart:'Cart',add:'Add to cart',empty:'Your cart is empty.',total:'Total',copy:'Copy order',clear:'Clear',close:'Close',minus:'Decrease',plus:'Increase',copied:'Order copied.',failed:'Could not copy the order.'},
    kk: {cart:'Себет',add:'Себетке қосу',empty:'Себет бос.',total:'Барлығы',copy:'Тапсырысты көшіру',clear:'Тазалау',close:'Жабу',minus:'Азайту',plus:'Арттыру',copied:'Тапсырыс көшірілді.',failed:'Тапсырысты көшіру мүмкін болмады.'},
    uk: {cart:'Кошик',add:'У кошик',empty:'Кошик порожній.',total:'Разом',copy:'Скопіювати замовлення',clear:'Очистити',close:'Закрити',minus:'Зменшити',plus:'Збільшити',copied:'Замовлення скопійовано.',failed:'Не вдалося скопіювати замовлення.'}
  };
  const key = 'outlawmc-cart-v1';
  let quantity = 0;
  try { quantity = Number(localStorage.getItem(key)) || 0; } catch (_) {}
  if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 999) quantity = 0;
  const lang = () => strings[document.documentElement.lang] || strings.ru;
  function render() {
    count.textContent = String(quantity);
    document.getElementById('cart-quantity').textContent = String(quantity);
    document.getElementById('cart-total').textContent = (quantity * 200) + ' ₽';
    item.hidden = quantity === 0;
    empty.hidden = quantity !== 0;
    document.querySelectorAll('[data-cart-text]').forEach(el => { el.textContent = lang()[el.dataset.cartText]; });
    for (const [id, label] of [['close-cart','close'],['cart-minus','minus'],['cart-plus','plus']]) {
      document.getElementById(id).setAttribute('aria-label', lang()[label]);
    }
    status.textContent = '';
  }
  function change(next) {
    quantity = Math.max(0, Math.min(999, next));
    try { localStorage.setItem(key, String(quantity)); } catch (_) {}
    render();
  }
  open.addEventListener('click', () => dialog.showModal());
  document.getElementById('add-to-cart').addEventListener('click', () => { change(quantity + 1); dialog.showModal(); });
  document.getElementById('close-cart').addEventListener('click', () => dialog.close());
  document.getElementById('cart-minus').addEventListener('click', () => change(quantity - 1));
  document.getElementById('cart-plus').addEventListener('click', () => change(quantity + 1));
  document.getElementById('clear-cart').addEventListener('click', () => change(0));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.getElementById('copy-order').addEventListener('click', async () => {
    const text = 'OUTLAWMC · PLUS × ' + quantity + ' = ' + (quantity * 200) + ' ₽';
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = lang().copied;
    } catch (_) {
      const field = document.createElement('textarea');
      field.value = text; field.style.position = 'fixed'; field.style.opacity = '0';
      dialog.appendChild(field); field.select();
      const copied = document.execCommand('copy'); field.remove();
      status.textContent = copied ? lang().copied : lang().failed;
    }
  });
  document.addEventListener('outlawmc:language', render);
  render();
})();
