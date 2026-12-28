(() => {
  const copy = {
    en: {
      home:'← Home', eyebrow:'OUTLAWMC · Store', title:'Store',
      intro:'Explore OUTLAWMC privileges and the conveniences they bring to your Wild West adventure.',
      privileges:'Privileges', tag:'OUTLAWMC · Privilege', bundle:'Privilege bundle',
      description:'More storage space, a custom player-list prefix, and easier access to the server.',
      slots:'32 starting storage slots', prefix:'Custom prefix in TAB', queue:'Join the server without a queue',
      sheriff:'Become a sheriff without completing the story', priceLabel:'Price', price:'Ask support',
      priceNote:'Contact server support for pricing and purchase terms.', contact:'Contact support ↗',
      compare:'Storage and privileges', standard:'Standard storage',
      standardNote:'Starting capacity. Buy additional slots one at a time with in-game money.',
      premium:'Storage with privilege', premiumNote:'More room from the start. The privilege also includes a prefix, queue-free access, and the sheriff path without the story.',
      language:'Site language'
    },
    kk: {
      home:'← Басты бетке', eyebrow:'OUTLAWMC · Дүкен', title:'Дүкен',
      intro:'OUTLAWMC артықшылықтарымен және олардың Жабайы Батыстағы ойыныңа беретін мүмкіндіктерімен таныс.',
      privileges:'Артықшылықтар', tag:'OUTLAWMC · Артықшылық', bundle:'Артықшылықтар жинағы',
      description:'Қоймада көбірек орын, ойыншылар тізімінде жеке префикс және серверге ыңғайлы кіру.',
      slots:'Қоймада 32 бастапқы ұяшық', prefix:'TAB тізіміндегі жеке префикс', queue:'Серверге кезексіз кіру',
      sheriff:'Сюжеттен өтпей шериф болу', priceLabel:'Бағасы', price:'Қолдаудан сұраңыз',
      priceNote:'Бағасы мен сатып алу шарттарын сервер қолдауынан біліңіз.', contact:'Қолдауға жазу ↗',
      compare:'Қойма және артықшылықтар', standard:'Қалыпты қойма',
      standardNote:'Бастапқы сыйымдылық. Қосымша ұяшықтарды ойын ақшасына бір-бірден сатып алуға болады.',
      premium:'Артықшылығы бар қойма', premiumNote:'Бастапқыда көбірек орын беріледі. Сондай-ақ префикс, кезексіз кіру және сюжетсіз шериф болу мүмкіндігі бар.',
      language:'Сайт тілі'
    },
    uk: {
      home:'← На головну', eyebrow:'OUTLAWMC · Магазин', title:'Магазин',
      intro:'Переглянь привілеї OUTLAWMC та зручності, які вони дають у пригодах на Дикому Заході.',
      privileges:'Привілеї', tag:'OUTLAWMC · Привілей', bundle:'Набір привілеїв',
      description:'Більше місця на складі, власний префікс у списку гравців і зручний вхід на сервер.',
      slots:'32 початкові слоти складу', prefix:'Власний префікс у TAB', queue:'Вхід на сервер без черги',
      sheriff:'Статус шерифа без проходження сюжету', priceLabel:'Вартість', price:'Запитай у підтримки',
      priceNote:'Дізнайся про ціну й умови купівлі в підтримки сервера.', contact:'Зв’язатися з підтримкою ↗',
      compare:'Склад і привілеї', standard:'Звичайний склад',
      standardNote:'Початкова місткість. Додаткові слоти можна купувати по одному за ігрові гроші.',
      premium:'Склад із привілеєм', premiumNote:'Більше місця від початку. Привілей також дає префікс, вхід без черги та шлях шерифа без сюжету.',
      language:'Мова сайту'
    }
  };
  const elements = [...document.querySelectorAll('[data-t]')].map(el => [el, el.textContent]);
  const select = document.getElementById('shop-language');
  const languages = ['ru','en','kk','uk'];
  function apply(lang) {
    if (!languages.includes(lang)) lang = 'ru';
    for (const [el, original] of elements) el.textContent = lang === 'ru' ? original : (copy[lang][el.dataset.t] || original);
    document.documentElement.lang = lang;
    document.title = (lang === 'ru' ? 'Магазин' : copy[lang].title) + ' — OUTLAWMC';
    select.value = lang;
    document.querySelectorAll('.brand, .back').forEach(link => { link.href = 'index.html?lang=' + lang; });
    try {
      const url = new URL(location.href); url.searchParams.set('lang', lang);
      history.replaceState(history.state, '', url.href);
      localStorage.setItem('outlawmc-language', lang);
    } catch (_) {}
  }
  let initial = 'ru';
  try { initial = new URLSearchParams(location.search).get('lang') || localStorage.getItem('outlawmc-language') || 'ru'; } catch (_) {}
  select.addEventListener('change', () => apply(select.value));
  window.addEventListener('pageshow', () => {
    const lang = new URLSearchParams(location.search).get('lang');
    if (lang) apply(lang);
  });
  apply(initial);
})();
