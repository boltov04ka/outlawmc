(() => {
  const config = window.OUTLAW_SERVER || {};
  const root = document.getElementById('server-info');
  if (!root) return;
  const copy = {
    ru:{title:'Сервер OUTLAWMC',ip:'IP сервера',unset:'IP пока не указан',copy:'Скопировать',copied:'Скопировано!',failed:'Не удалось скопировать',online:'Игроков в игре',status:'Статус',unknown:'Нет данных',up:'Онлайн',down:'Оффлайн',version:'Версия Minecraft',guide:'Как зайти',steps:['Открой Minecraft и выбери подходящую версию.','Перейди в «Сетевая игра» или «Серверы» в зависимости от издания.','Добавь сервер, введи его IP и подключись.']},
    en:{title:'OUTLAWMC Server',ip:'Server IP',unset:'IP not set yet',copy:'Copy',copied:'Copied!',failed:'Could not copy',online:'Players online',status:'Status',unknown:'No data',up:'Online',down:'Offline',version:'Minecraft version',guide:'How to join',steps:['Open Minecraft and select the supported version.','Open Multiplayer or Servers, depending on your edition.','Add the server, enter its IP and connect.']},
    kk:{title:'OUTLAWMC сервері',ip:'Сервер IP',unset:'IP әлі көрсетілмеген',copy:'Көшіру',copied:'Көшірілді!',failed:'Көшіру мүмкін болмады',online:'Ойындағы ойыншылар',status:'Күйі',unknown:'Дерек жоқ',up:'Онлайн',down:'Оффлайн',version:'Minecraft нұсқасы',guide:'Қалай кіруге болады',steps:['Minecraft ашып, қажетті нұсқаны таңдаңыз.','Ойын нұсқасына қарай «Желілік ойын» немесе «Серверлер» бөліміне өтіңіз.','Серверді қосып, IP мекенжайын енгізіп, кіріңіз.']},
    uk:{title:'Сервер OUTLAWMC',ip:'IP сервера',unset:'IP ще не вказано',copy:'Скопіювати',copied:'Скопійовано!',failed:'Не вдалося скопіювати',online:'Гравців у грі',status:'Статус',unknown:'Немає даних',up:'Онлайн',down:'Офлайн',version:'Версія Minecraft',guide:'Як зайти',steps:['Відкрий Minecraft і вибери потрібну версію.','Перейди до «Мережева гра» або «Сервери» залежно від видання.','Додай сервер, введи його IP та підключись.']}
  };
  const lang = () => copy[document.documentElement.lang] || copy.ru;
  const openingLabels = { ru:'Открытие сервера', en:'Server opening', kk:'Сервердің ашылуы', uk:'Відкриття сервера' };
  const locales = { ru:'ru-RU', en:'en-US', kk:'kk-KZ', uk:'uk-UA' };
  const address = typeof config.address === 'string' ? config.address.trim() : '';
  const button = root.querySelector('#copy-server-ip');
  let timer;
  function render() {
    const t = lang();
    document.querySelectorAll('[data-server-text]').forEach(el => { el.textContent = el.dataset.serverText === 'opening' ? (openingLabels[document.documentElement.lang] || openingLabels.ru) : t[el.dataset.serverText]; });
    root.querySelector('#server-address').textContent = address || t.unset;
    button.disabled = !address;
    root.querySelector('#server-online').textContent = Number.isSafeInteger(config.online) && config.online >= 0
      ? config.online + (Number.isSafeInteger(config.maxPlayers) && config.maxPlayers > 0 ? ' / ' + config.maxPlayers : '') : '—';
    const state = config.status === 'online' ? 'up' : config.status === 'offline' ? 'down' : 'unknown';
    const status = root.querySelector('#server-status');
    status.textContent = t[state]; status.dataset.state = state;
    root.querySelector('#server-version').textContent = config.version || '—';
    const opening = root.querySelector('#server-opening');
    const date = new Date(config.openingDate + 'T12:00:00Z');
    opening.hidden = !config.openingDate || Number.isNaN(date.getTime());
    if (!opening.hidden) {
      opening.querySelector('[data-server-text="opening"]').textContent = openingLabels[document.documentElement.lang] || openingLabels.ru;
      const time = opening.querySelector('time');
      time.dateTime = config.openingDate;
      const kkMonths = ['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
      time.textContent = document.documentElement.lang === 'kk'
        ? date.getUTCFullYear() + ' жылғы ' + date.getUTCDate() + ' ' + kkMonths[date.getUTCMonth()]
        : new Intl.DateTimeFormat(locales[document.documentElement.lang] || locales.ru, {
          day:'numeric', month:'long', year:'numeric', timeZone:'UTC'
        }).format(date);
    }
    const steps = root.querySelector('#server-steps');
    steps.replaceChildren(...t.steps.map(s => { const li = document.createElement('li'); li.textContent = s; return li; }));
  }
  button.addEventListener('click', async () => {
    if (!address) return;
    let ok = false;
    try { await navigator.clipboard.writeText(address); ok = true; } catch (_) {
      const input = document.createElement('textarea'); input.value = address;
      input.style.cssText = 'position:fixed;left:-9999px'; document.body.append(input); input.select();
      try { ok = document.execCommand('copy'); } catch (_) {}
      input.remove(); button.focus();
    }
    button.textContent = ok ? lang().copied : lang().failed;
    button.classList.toggle('copy-success', ok);
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = lang().copy; button.classList.remove('copy-success'); }, 1800);
  });
  document.addEventListener('outlawmc:language', render);
  render();
})();
