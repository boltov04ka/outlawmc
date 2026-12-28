(() => {
  const form = document.getElementById('checkout-form');
  if (!form) return;
  const label = document.getElementById('nickname-label');
  const input = document.getElementById('minecraft-nickname');
  const button = document.getElementById('pay-button');
  const message = document.getElementById('checkout-message');
  const copy = {
    ru:{ nick:'Ник Minecraft', pay:'Оплатить', wait:'Создаём счёт…', unavailable:'Оплата пока недоступна. Проверьте настройки магазина или попробуйте позже.', invalid:'Проверьте ник и количество товаров (до 99 каждого).', returned:'Вы вернулись со страницы оплаты. Проверьте результат в Millida. Корзина сохранена.' },
    en:{ nick:'Minecraft username', pay:'Pay', wait:'Creating invoice…', unavailable:'Payment is unavailable. Please try again later.', invalid:'Check your username and quantities (up to 99 per item).', returned:'You returned from checkout. Check the result in Millida. Your cart is saved.' },
    kk:{ nick:'Minecraft лақап аты', pay:'Төлеу', wait:'Шот жасалуда…', unavailable:'Төлем қолжетімсіз. Кейінірек қайталаңыз.', invalid:'Лақап атты және санын тексеріңіз (әр тауардан 99-ға дейін).', returned:'Төлем бетінен оралдыңыз. Нәтижені Millida жүйесінде тексеріңіз. Себет сақталды.' },
    uk:{ nick:'Нік Minecraft', pay:'Сплатити', wait:'Створюємо рахунок…', unavailable:'Оплата недоступна. Спробуйте пізніше.', invalid:'Перевірте нік і кількість товарів (до 99 кожного).', returned:'Ви повернулися зі сторінки оплати. Перевірте результат у Millida. Кошик збережено.' }
  };
  const t = () => copy[document.documentElement.lang] || copy.ru;
  let busy = false, fingerprint = '', requestId = '', messageKey = '';
  function localize() {
    label.textContent = t().nick;
    button.textContent = busy ? t().wait : t().pay;
    message.textContent = messageKey ? t()[messageKey] : '';
  }
  if (new URLSearchParams(location.search).get('payment') === 'return') messageKey = 'returned';
  document.addEventListener('outlawmc:language', localize);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const nickname = input.value.trim();
    const items = window.OUTLAW_CART_ITEMS ? window.OUTLAW_CART_ITEMS() : [];
    if (!/^[A-Za-z0-9_]{3,16}$/.test(nickname) || !items.length || items.some(p => p.quantity > 99)) {
      messageKey = 'invalid'; localize(); return;
    }
    const next = JSON.stringify([nickname, items]);
    if (next !== fingerprint) { fingerprint = next; requestId = crypto.randomUUID(); }
    busy = true; button.disabled = true; messageKey = ''; localize();
    try {
      const response = await fetch('/api/checkout', {
        method:'POST', headers:{ 'Content-Type':'application/json' },
        body:JSON.stringify({ nickname, items, requestId })
      });
      if (!response.ok) throw new Error('checkout');
      const result = await response.json();
      const url = new URL(result.paymentUrl);
      if (url.protocol !== 'https:' || !['millida.trade','www.millida.trade','millida.net','www.millida.net'].includes(url.hostname)) throw new Error('url');
      location.assign(url.href);
    } catch (_) {
      messageKey = 'unavailable';
    } finally {
      busy = false; button.disabled = false; localize();
    }
  });
  localize();
  if (messageKey === 'returned') {
    const dialog = document.getElementById('cart-dialog');
    if (dialog && !dialog.open) dialog.showModal();
    const url = new URL(location.href);
    for (const key of ['payment','order','external_id','status']) url.searchParams.delete(key);
    history.replaceState(history.state, '', url.href);
  }
})();
