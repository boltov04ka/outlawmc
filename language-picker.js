(() => {
  const select = document.querySelector('#language-select, #rule-language');
  if (!select) return;
  const names = { ru:'Русский', en:'English', kk:'Қазақша', uk:'Українська' };
  const labels = { ru:'Язык сайта', en:'Site language', kk:'Сайт тілі', uk:'Мова сайту' };
  const languages = Object.keys(names);
  let field = select.parentElement;
  if (field.tagName === 'LABEL') {
    const replacement = document.createElement('div');
    for (const a of field.attributes) replacement.setAttribute(a.name, a.value);
    while (field.firstChild) replacement.appendChild(field.firstChild);
    field.replaceWith(replacement); field = replacement;
  }
  field.classList.add('language-field');
  const wrapper = document.createElement('div');
  wrapper.className = 'language-picker';
  wrapper.setAttribute('data-no-i18n', '');
  select.after(wrapper);
  select.hidden = true;
  const trigger = document.createElement('button');
  trigger.type = 'button'; trigger.className = 'language-trigger';
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', 'site-language-options');
  wrapper.appendChild(trigger);
  const popup = document.createElement('div');
  popup.id = 'site-language-options'; popup.className = 'language-popover';
  popup.setAttribute('role', 'listbox'); popup.hidden = true;
  popup.setAttribute('data-no-i18n', '');
  document.body.appendChild(popup);
  function flag(code) {
    const image = document.createElement('img');
    image.className = 'language-flag'; image.src = 'flags/' + code + '.svg'; image.alt = '';
    return image;
  }
  const options = languages.map(code => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'language-option';
    button.setAttribute('role', 'option'); button.tabIndex = -1;
    button.append(flag(code), document.createTextNode(names[code]));
    button.addEventListener('click', () => {
      select.value = code;
      select.dispatchEvent(new Event('change', { bubbles:true }));
      close(true); sync();
    });
    popup.appendChild(button); return button;
  });
  function sync() {
    const code = languages.includes(select.value) ? select.value : 'ru';
    trigger.replaceChildren(flag(code), document.createTextNode(names[code]));
    const chevron = document.createElement('span'); chevron.className = 'language-chevron'; chevron.setAttribute('aria-hidden','true');
    trigger.appendChild(chevron);
    trigger.setAttribute('aria-label', labels[code] + ': ' + names[code]);
    popup.setAttribute('aria-label', labels[code]);
    options.forEach((option,i) => option.setAttribute('aria-selected', String(languages[i] === code)));
  }
  function place() {
    const rect = trigger.getBoundingClientRect();
    const width = Math.max(170, rect.width);
    popup.style.width = width + 'px';
    popup.style.left = Math.max(8, Math.min(innerWidth - width - 8, rect.left)) + 'px';
    const height = popup.getBoundingClientRect().height;
    const top = rect.top >= height + 12 ? rect.top - height - 7 : Math.min(innerHeight - height - 8, rect.bottom + 7);
    popup.style.top = Math.max(8, top) + 'px';
  }
  function show() {
    popup.hidden = false; trigger.setAttribute('aria-expanded','true'); place();
    options[Math.max(0,languages.indexOf(select.value))].focus();
  }
  function close(restore) {
    popup.hidden = true; trigger.setAttribute('aria-expanded','false');
    if (restore) trigger.focus();
  }
  trigger.addEventListener('click', () => popup.hidden ? show() : close(false));
  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); show(); }
  });
  popup.addEventListener('keydown', event => {
    const i = options.indexOf(document.activeElement);
    let next;
    if (event.key === 'ArrowDown') next = (i + 1) % options.length;
    else if (event.key === 'ArrowUp') next = (i + options.length - 1) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else if (event.key === 'Escape') { event.preventDefault(); close(true); return; }
    else if (event.key === 'Tab') { close(true); return; }
    else return;
    event.preventDefault(); options[next].focus();
  });
  document.addEventListener('pointerdown', event => {
    if (!popup.hidden && !popup.contains(event.target) && !wrapper.contains(event.target)) close(false);
  });
  window.addEventListener('resize', () => { if (!popup.hidden) place(); });
  window.addEventListener('scroll', () => { if (!popup.hidden) place(); }, {passive:true});
  select.addEventListener('change', sync);
  document.addEventListener('outlawmc:language', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
