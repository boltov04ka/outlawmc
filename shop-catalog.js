(() => {
  const products = [
    { id:'plus', category:'privileges', art:'plus', price:200 },
    { id:'prime', category:'privileges', art:'prime', price:400 },
    { id:'weapon', category:'cases', art:'weapon', price:50 },
    { id:'clothes', category:'cases', art:'clothes', price:35 },
    ...[[1000,25],[5000,115],[10000,230],[25000,470],[100000,999]].map(([amount,price]) =>
      ({ id:'money-' + amount, category:'currency', art:'money', amount, price }))
  ];
  const copy = {
    ru:{ title:'Магазин',subtitle:'Привилегии, кейсы и игровая валюта',cart:'Корзина',privileges:'Привилегии',cases:'Кейсы',currency:'Валюта',
      plus:'PLUS',prime:'PRIME',weapon:'Кейс с оружием',clothes:'Кейс с одеждой',dollars:'долларов',deal:'ВЫГОДНО!',add:'В корзину',added:'Добавлено в корзину',
      benefits:['32 стартовых слота склада','Кастомный префикс в TAB','Вход на сервер без очереди','Статус шерифа без прохождения сюжета'],
            primeBenefits:["64 стартовых слота склада", "Кастомный префикс в TAB", "Вход на сервер без очереди + оповещение о вашем входе", "Статус шерифа без прохождения сюжета"],
      empty:'Корзина пуста.',total:'Итого',checkout:'Оплата скоро',clear:'Очистить корзину',close:'Закрыть',minus:'Уменьшить',increase:'Увеличить',remove:'Удалить' },
    en:{ title:'Store',subtitle:'Privileges, cases and in-game currency',cart:'Cart',privileges:'Privileges',cases:'Cases',currency:'Currency',
      plus:'PLUS',prime:'PRIME',weapon:'Weapon case',clothes:'Clothing case',dollars:'dollars',deal:'GREAT VALUE!',add:'Add to cart',added:'Added to cart',
      benefits:['32 starting storage slots','Custom prefix in TAB','Join without a queue','Sheriff status without completing the story'],
            primeBenefits:["64 starting storage slots", "Custom prefix in TAB", "Join without a queue + notification when you join", "Sheriff status without completing the story"],
      empty:'Your cart is empty.',total:'Total',checkout:'Payment coming soon',clear:'Clear cart',close:'Close',minus:'Decrease',increase:'Increase',remove:'Remove' },
    kk:{ title:'Дүкен',subtitle:'Артықшылықтар, кейстер және ойын валютасы',cart:'Себет',privileges:'Артықшылықтар',cases:'Кейстер',currency:'Валюта',
      plus:'PLUS',prime:'PRIME',weapon:'Қару кейсі',clothes:'Киім кейсі',dollars:'доллар',deal:'ТИІМДІ!',add:'Себетке қосу',added:'Себетке қосылды',
      benefits:['Қоймада 32 бастапқы ұяшық','TAB тізіміндегі жеке префикс','Серверге кезексіз кіру','Сюжеттен өтпей шериф болу'],
            primeBenefits:["Қоймада 64 бастапқы ұяшық", "TAB тізіміндегі жеке префикс", "Серверге кезексіз кіру және кіргеніңіз туралы хабарлама", "Сюжеттен өтпей шериф болу"],
      empty:'Себет бос.',total:'Барлығы',checkout:'Төлем кейінірек',clear:'Себетті тазалау',close:'Жабу',minus:'Азайту',increase:'Арттыру',remove:'Жою' },
    uk:{ title:'Магазин',subtitle:'Привілеї, кейси та ігрова валюта',cart:'Кошик',privileges:'Привілеї',cases:'Кейси',currency:'Валюта',
      plus:'PLUS',prime:'PRIME',weapon:'Кейс зі зброєю',clothes:'Кейс з одягом',dollars:'доларів',deal:'ВИГІДНО!',add:'У кошик',added:'Додано до кошика',
      benefits:['32 початкові слоти складу','Власний префікс у TAB','Вхід без черги','Статус шерифа без проходження сюжету'],
            primeBenefits:["64 початкові слоти складу", "Власний префікс у TAB", "Вхід без черги та сповіщення про ваш вхід", "Статус шерифа без проходження сюжету"],
      empty:'Кошик порожній.',total:'Разом',checkout:'Оплата незабаром',clear:'Очистити кошик',close:'Закрити',minus:'Зменшити',increase:'Збільшити',remove:'Видалити' }
  };
  const grid = document.getElementById('product-grid');
  const panel = document.getElementById('product-panel');
  const tabs = [...document.querySelectorAll('.catalog-tab')];
  const dialog = document.getElementById('cart-dialog');
  const cartItems = document.getElementById('cart-items');
  const toast = document.getElementById('shop-toast');
  const storageKey = 'outlawmc-cart-v2';
  let category = 'privileges', cart = {}, toastTimer;
  window.OUTLAW_CART_ITEMS = () => products.filter(p => cart[p.id] > 0).map(p => ({ id:p.id, quantity:cart[p.id] }));
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      for (const p of products) if (Number.isSafeInteger(saved[p.id]) && saved[p.id] > 0) cart[p.id] = Math.min(999, saved[p.id]);
    } else {
      const old = Number(localStorage.getItem('outlawmc-cart-v1'));
      if (Number.isSafeInteger(old) && old > 0) cart.plus = Math.min(999, old);
    }
  } catch (_) {}
  const lang = () => copy[document.documentElement.lang] || copy.ru;
  const number = n => new Intl.NumberFormat(document.documentElement.lang || 'ru').format(n);
  const currencies = { ru:'RUB', en:'USD', kk:'KZT', uk:'UAH' };
  const locales = { ru:'ru-RU', en:'en-US', kk:'kk-KZ', uk:'uk-UA' };
  const name = p => p.amount ? number(p.amount) + ' ' + lang().dollars : lang()[p.id];
  window.OUTLAW_PRODUCT_NAME = id => {
    const product = products.find(p => p.id === id);
    return product ? name(product) : '';
  };
  const rateKey = 'outlawmc-rates-rub-v2';
  let rateData = null;
  const validRates = data => data && ['USD','KZT','UAH'].every(code => Number.isFinite(data.rates?.[code]) && data.rates[code] > 0)
    && Number.isFinite(data.updated) && Number.isFinite(data.next);
  try {
    const cached = JSON.parse(localStorage.getItem(rateKey) || 'null');
    if (validRates(cached) && Date.now() - cached.updated < 7 * 86400000) rateData = cached;
  } catch (_) {}
  const currentLanguage = () => document.documentElement.lang in currencies ? document.documentElement.lang : 'ru';
  const displayCurrency = () => rateData ? currencies[currentLanguage()] : 'RUB';
  function wholeAmount(base) {
    const code = displayCurrency();
    if (code === 'RUB') return base;
    return base > 0 ? Math.max(1, Math.round(base * rateData.rates[code])) : 0;
  }
  function formatAmount(amount) {
    return new Intl.NumberFormat(locales[currentLanguage()], {
      style:'currency', currency:displayCurrency(), currencyDisplay:'narrowSymbol',
      minimumFractionDigits:0, maximumFractionDigits:0
    }).format(amount);
  }
  function price(base, quantity = 1) { return formatAmount(wholeAmount(base) * quantity); }
  function cartPriceTotal() {
    return formatAmount(products.reduce((sum, p) => sum + wholeAmount(p.price) * (cart[p.id] || 0), 0));
  }
  function refreshPrices() {
    document.querySelectorAll('[data-base-price]').forEach(el => {
      el.textContent = el.dataset.priceTotal ? cartPriceTotal() : price(Number(el.dataset.basePrice), Number(el.dataset.quantity || 1));
    });
  }
  async function loadRates() {
    if (rateData && rateData.next > Date.now()) { refreshPrices(); return; }
    const urls = [
      'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/rub.json',
      'https://unpkg.com/@fawazahmed0/currency-api@latest/v1/currencies/rub.json'
    ];
    for (const url of urls) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      try {
        const response = await fetch(url, { signal:controller.signal });
        if (!response.ok) throw new Error('Exchange rate request failed');
        const data = await response.json();
        const next = { rates:{ USD:data.rub?.usd, KZT:data.rub?.kzt, UAH:data.rub?.uah },
          updated:Date.parse(data.date + 'T00:00:00Z'), next:Date.now() + 12 * 3600000 };
        if (!validRates(next)) throw new Error('Invalid exchange rate data');
        rateData = next;
        try { localStorage.setItem(rateKey, JSON.stringify(next)); } catch (_) {}
        break;
      } catch (_) {
        // Try the alternate CDN, then retain a recent cached rate or show RUB.
      } finally { clearTimeout(timeout); }
    }
    refreshPrices();
  }
  const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch (_) {} };
  const totalCount = () => Object.values(cart).reduce((a,b) => a+b, 0);
  function notify() {
    toast.textContent = lang().added;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 1900);
  }
  function renderProducts() {
    grid.dataset.category = category;
    grid.replaceChildren();
    for (const p of products.filter(p => p.category === category)) {
      const card = document.createElement('article');
      card.className = 'product-card ' + (p.category === 'privileges' ? 'privilege-card ' + p.id : p.art);
      const artwork = p.amount
        ? '<div class="product-art currency-art"><img class="currency-image" src="assets/currency/' + p.amount + '.webp" alt=""></div>'
        : p.category === 'privileges'
          ? '<div class="product-art privilege-art"><img class="privilege-avatar" src="assets/privileges/' + p.id + '.png" alt=""></div>'
          : '<div class="product-art case-art"><img class="case-image" src="assets/cases/' + p.art + '.webp" alt=""></div>';
      card.innerHTML = artwork +
        '<div class="product-body"><div class="product-kind"></div><h2></h2><div class="product-extra"></div><div class="product-bottom"><span class="product-price"></span><button class="cart-add" type="button"></button></div></div>';
      card.querySelector('.product-kind').textContent = lang()[p.category];
      card.querySelector('h2').textContent = name(p);
      if (p.id === 'plus') {
        const ul = document.createElement('ul');
        lang().benefits.forEach(b => { const li = document.createElement('li'); li.textContent = b; ul.appendChild(li); });
        card.querySelector('.product-extra').appendChild(ul);
      } else if (p.id === 'prime') {
        const ul = document.createElement('ul');
        lang().primeBenefits.forEach(b => { const li = document.createElement('li'); li.textContent = b; ul.appendChild(li); });
        card.querySelector('.product-extra').appendChild(ul);
      } else {
        card.querySelector('.product-extra').remove();
      }
      if (p.amount) {
        const mark = document.createElement('span');
        mark.className = 'currency-mark';
        mark.textContent = (p.amount / 1000) + 'K';
        card.querySelector('.product-art').appendChild(mark);
      }
      if (p.amount === 100000) {
        const badge = document.createElement('span'); badge.className = 'deal-badge'; badge.textContent = lang().deal;
        card.querySelector('.product-art').appendChild(badge);
      }
      const priceElement = card.querySelector('.product-price');
      priceElement.dataset.basePrice = String(p.price);
      priceElement.textContent = price(p.price);
      const button = card.querySelector('.cart-add');
      button.textContent = lang().add;
      button.addEventListener('click', () => {
        cart[p.id] = Math.min(999, (cart[p.id] || 0) + 1);
        save(); renderCart(); notify();
      });
      grid.appendChild(card);
    }
  }
  function adjust(id, delta) {
    const next = (cart[id] || 0) + delta;
    if (next <= 0) delete cart[id]; else cart[id] = Math.min(999, next);
    save(); renderCart();
  }
  function renderCart() {
    document.getElementById('cart-count').textContent = String(totalCount());
    cartItems.replaceChildren();
    let sum = 0;
    for (const p of products) {
      const qty = cart[p.id] || 0;
      if (!qty) continue;
      sum += qty * p.price;
      const row = document.createElement('div'); row.className = 'cart-item-row';
      const info = document.createElement('div'); info.className = 'cart-item-name';
      const title = document.createElement('strong'); title.textContent = name(p);
      const unit = document.createElement('div'); unit.className = 'cart-unit'; unit.dataset.basePrice = String(p.price); unit.dataset.quantity = String(qty); unit.textContent = price(p.price, qty);
      info.append(title, unit);
      const controls = document.createElement('div'); controls.className = 'cart-quantity';
      function quantityButton(symbol, label, delta) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'cart-action';
        b.textContent = symbol; b.setAttribute('aria-label', label + ': ' + name(p));
        b.addEventListener('click', () => {
          adjust(p.id, delta);
          const replacement = [...cartItems.querySelectorAll('button')].find(el => el.dataset.focus === p.id + ':' + delta);
          if (replacement) replacement.focus(); else document.getElementById('close-cart').focus();
        });
        b.dataset.focus = p.id + ':' + delta;
        return b;
      }
      const n = document.createElement('span'); n.textContent = String(qty);
      controls.append(quantityButton('−',lang().minus,-1), n, quantityButton('+',lang().increase,1));
      row.append(info, controls); cartItems.appendChild(row);
    }
    const hasItems = sum > 0;
    document.getElementById('cart-empty').hidden = hasItems;
    document.getElementById('cart-summary').hidden = !hasItems;
    const total = document.getElementById('cart-total');
    total.dataset.basePrice = String(sum); total.dataset.priceTotal = "true"; total.textContent = cartPriceTotal();
  }
  function localize() {
    document.querySelectorAll('[data-shop-text]').forEach(el => { el.textContent = lang()[el.dataset.shopText]; });
    document.querySelector('.catalog-tabs').setAttribute('aria-label', lang().title);
    document.getElementById('close-cart').setAttribute('aria-label', lang().close);
    renderProducts(); renderCart();
    toast.classList.remove('visible');
  }
  function selectTab(tab) {
    category = tab.dataset.category;
    for (const t of tabs) {
      const selected = t === tab; t.setAttribute('aria-selected', String(selected)); t.tabIndex = selected ? 0 : -1;
    }
    panel.setAttribute('aria-labelledby', tab.id);
    renderProducts();
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault(); selectTab(tabs[next]); tabs[next].focus();
    });
  });
  document.getElementById('open-cart').addEventListener('click', () => dialog.showModal());
  document.getElementById('close-cart').addEventListener('click', () => dialog.close());
  document.getElementById('clear-cart').addEventListener('click', () => { cart = {}; save(); renderCart(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  document.addEventListener('outlawmc:language', localize);
  window.addEventListener('storage', event => {
    if (event.key !== storageKey || !event.newValue) return;
    try {
      const saved = JSON.parse(event.newValue); cart = {};
      for (const p of products) if (Number.isSafeInteger(saved[p.id]) && saved[p.id] > 0) cart[p.id] = Math.min(999,saved[p.id]);
      renderCart();
    } catch (_) {}
  });
  localize();
  loadRates();
})();

