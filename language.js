(() => {
  const dictionaries = window.OUTLAW_TRANSLATIONS || {};
  const select = document.getElementById('language-select');
  const languages = ['ru', 'en', 'kk', 'uk'];
  const controls = {ru:'Язык сайта', en:'Site language', kk:'Сайт тілі', uk:'Мова сайту'};
  const nodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue.trim() || node.parentElement.closest('script, style, svg, [data-no-i18n]')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  while (walker.nextNode()) nodes.push([walker.currentNode, walker.currentNode.nodeValue]);
  const attributes = [...document.querySelectorAll('[alt], [aria-label]')]
    .filter(el => !el.closest('[data-no-i18n]'))
    .flatMap(el => ['alt', 'aria-label'].filter(attr => el.hasAttribute(attr)).map(attr => [el, attr, el.getAttribute(attr)]));
  const images = [...document.querySelectorAll('.menu img, .card-tile img')].map(img => {
    const original = img.getAttribute('src');
    const filename = original.split('/').pop();
    const localized = original.startsWith('assets/') ? 'nav-' + filename : filename;
    return [img, original, localized];
  });
  function applyLanguage(lang) {
    if (!languages.includes(lang)) lang = 'ru';
    const dictionary = dictionaries[lang] || {};
    const translate = text => lang === 'ru' ? text : (dictionary[text] || text);
    for (const [node, original] of nodes) node.nodeValue = original.replace(original.trim(), translate(original.trim()));
    for (const [el, attr, original] of attributes) el.setAttribute(attr, translate(original));
    for (const [img, original, localized] of images) {
      img.setAttribute('src', lang === 'ru' ? original : 'localized/' + lang + '/' + localized);
    }
    document.documentElement.lang = lang;
    document.body.dataset.language = lang;
    document.querySelectorAll('.rules-link').forEach(link => { link.href = 'rules.html?lang=' + lang; });
    document.querySelectorAll('.store-link').forEach(link => { link.href = 'shop.html?lang=' + lang; });
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(history.state, '', url.href);
    } catch (_) {}
    document.querySelectorAll('.home-link').forEach(link => { link.href = 'index.html?lang=' + lang; });
    select.value = lang;
    select.setAttribute('aria-label', controls[lang]);
    document.dispatchEvent(new CustomEvent('outlawmc:language', { detail: lang }));
    try { localStorage.setItem('outlawmc-language', lang); } catch (_) {}
  }
  let initial = 'ru';
  try { initial = new URLSearchParams(location.search).get('lang') || localStorage.getItem('outlawmc-language') || 'ru'; } catch (_) {}
  select.addEventListener('change', () => applyLanguage(select.value));
  window.addEventListener('pageshow', () => {
    const lang = new URLSearchParams(location.search).get('lang');
    if (lang && languages.includes(lang)) applyLanguage(lang);
  });
  applyLanguage(initial);
})();
