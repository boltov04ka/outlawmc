(() => {
  const select = document.getElementById('rule-language');
  const search = document.getElementById('rule-search');
  const chapters = [...document.querySelectorAll('.chapter')];
  const links = [...document.querySelectorAll('.chapter-link')];
  const elements = [...document.querySelectorAll('[data-i18n]')].map(el => [el, el.textContent]);
  const notice = document.querySelector('.translation-notice');
  const noResults = document.querySelector('.no-results');
  const status = document.querySelector('.search-status');
  const languages = ['ru', 'en', 'kk', 'uk'];
  const header = document.querySelector('header');
  const menuImages = [...document.querySelectorAll('.menu img')].map(img => [img, img.getAttribute('src'), img.alt]);
  const menuLabels = {
    en: ['Store','Forum','Rules','Discord','YouTube','TikTok','Support'],
    kk: ['Дүкен','Форум','Ережелер','Discord','YouTube','TikTok','Қолдау'],
    uk: ['Магазин','Форум','Правила','Discord','YouTube','TikTok','Підтримка']
  };
  function updateHeader() {
    header.classList.toggle('is-scrolled', window.scrollY > 0);
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader);
  updateHeader();

  const translations = window.RULE_TRANSLATIONS || {};
  function filter() {
    const query = search.value.trim().toLocaleLowerCase(document.documentElement.lang);
    let count = 0;
    chapters.forEach((chapter, i) => {
      const visible = !query || chapter.textContent.toLocaleLowerCase(document.documentElement.lang).includes(query);
      chapter.hidden = !visible;
      links[i].hidden = !visible;
      if (visible) count++;
    });
    noResults.hidden = count !== 0;
    status.textContent = query ? count + ' / ' + chapters.length : '';
  }
  function applyLanguage(lang) {
    if (!languages.includes(lang) || (lang !== 'ru' && !translations[lang])) lang = 'ru';
    for (const [el, original] of elements) {
      el.textContent = lang === 'ru' ? original : (translations[lang][Number(el.dataset.i18n)] || original);
    }
    document.documentElement.lang = lang;
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(history.state, '', url.href);
    } catch (_) {}
    select.value = lang;
    document.dispatchEvent(new CustomEvent("outlawmc:language", { detail: lang }));
    menuImages.forEach(([img, original, alt], i) => {
      img.src = lang === 'ru' ? original : 'localized/' + lang + '/nav-' + original.split('/').pop();
      img.alt = lang === 'ru' ? alt : menuLabels[lang][i];
    });
    document.querySelectorAll('.home-link').forEach(link => { link.href = 'index.html?lang=' + lang; });
    document.querySelectorAll('.store-link').forEach(link => { link.href = 'shop.html?lang=' + lang; });
    document.querySelectorAll('.rules-link').forEach(link => { link.href = 'rules.html?lang=' + lang; });

    document.querySelectorAll('a[href^="index.html"]').forEach(link => { link.href = 'index.html?lang=' + lang; });
    document.title = (lang === 'ru' ? 'Правила OUTLAWMC' : translations[lang][0]) + ' — OUTLAWMC';
    notice.hidden = lang === 'ru';
    const placeholder = document.querySelector('label[for="rule-search"]').textContent;
    search.placeholder = placeholder;
    try { localStorage.setItem('outlawmc-language', lang); } catch (_) {}
    filter();
  }
  let initial = 'ru';
  try { initial = new URLSearchParams(location.search).get('lang') || localStorage.getItem('outlawmc-language') || 'ru'; } catch (_) {}
  select.addEventListener('change', () => applyLanguage(select.value));
  window.addEventListener('pageshow', () => {
    const lang = new URLSearchParams(location.search).get('lang');
    if (lang && languages.includes(lang)) applyLanguage(lang);
  });
  search.addEventListener('input', filter);
  const toc = document.querySelector('.toc');
  if (window.matchMedia('(max-width: 850px)').matches) toc.open = false;
  links.forEach(link => link.addEventListener('click', () => {
    if (window.matchMedia('(max-width: 850px)').matches) toc.open = false;
  }));
  function updateActive() {
    let active = chapters.findIndex(c => !c.hidden);
    chapters.forEach((chapter, i) => {
      if (!chapter.hidden && chapter.getBoundingClientRect().top <= 105) active = i;
    });
    links.forEach((link, i) => {
      link.classList.toggle('active', i === active);
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateActive, { passive: true });
  applyLanguage(initial);
  updateActive();
})();
