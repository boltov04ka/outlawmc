const { createHash } = require('node:crypto');

const prices = {
  plus:200, prime:400, weapon:50, clothes:35,
  'money-1000':25, 'money-5000':115, 'money-10000':230,
  'money-25000':470, 'money-100000':999
};
const names = {
  plus:'PLUS', prime:'PRIME', weapon:'Кейс с оружием', clothes:'Кейс с одеждой',
  'money-1000':'1000 долларов', 'money-5000':'5000 долларов',
  'money-10000':'10000 долларов', 'money-25000':'25000 долларов',
  'money-100000':'100000 долларов'
};
const normalizeName = value => String(value || '').normalize('NFKC').trim().toLowerCase()
  .replace(/(?<=\d)[\s\u00a0]+(?=\d)/g, '').replace(/\s+/g, ' ');
function matchesName(id, value) {
  const name = normalizeName(value);
  if (name === normalizeName(names[id])) return true;
  const caseName = /кейс|сундук|case|chest/.test(name);
  if (id === 'weapon') return caseName && /оруж|револьвер|пистолет|weapon/.test(name);
  if (id === 'clothes') return caseName && /одежд|костюм|наряд|clothing/.test(name);
  if (id.startsWith('money-')) {
    const amount = id.slice(6);
    const hasAmount = new RegExp('(?:^|\\D)' + amount + '(?!\\d)').test(name);
    const hasCurrency = /доллар|валют|\$|usd|dollars?/.test(name) || /^\d+$/.test(name);
    return hasAmount && hasCurrency;
  }
  return false;
}
const base = 'https://api.millida.net/v2/merchant';
const site = 'https://outlawmc.vercel.app';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function millida(path, options = {}) {
  const response = await fetch(base + path, {
    ...options,
    headers:{ Authorization:'Bearer ' + process.env.MILLIDA_API_KEY, 'Content-Type':'application/json' },
    signal:AbortSignal.timeout(12000)
  });
  if (!response.ok) {
    const error = new Error('Millida request failed: ' + response.status);
    error.upstreamStatus = response.status;
    if (path === '/invoices') {
      const detail = await response.json().catch(() => null);
      const message = typeof detail?.message === 'string' ? detail.message : '';
      if (message) console.error('Millida invoice response:', message.replace(/mtk_live_[A-Za-z0-9_-]+/g, '[redacted]').slice(0, 300));
    }
    throw error;
  }
  return response.json();
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error:'method' }); }
  if (req.headers.origin !== site || !String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return res.status(403).json({ error:'origin' });
  }
  if (!process.env.MILLIDA_API_KEY) return res.status(503).json({ error:'not_configured' });
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || typeof body.nickname !== 'string' || !/^[A-Za-z0-9_]{3,16}$/.test(body.nickname)
      || typeof body.requestId !== 'string' || !uuid.test(body.requestId)
      || !Array.isArray(body.items) || !body.items.length || body.items.length > Object.keys(prices).length) throw new Error();
    const seen = new Set();
    for (const item of body.items) {
      if (!item || !Object.hasOwn(prices, item.id) || seen.has(item.id) || !Number.isSafeInteger(item.quantity)
        || item.quantity < 1 || item.quantity > 99) throw new Error();
      seen.add(item.id);
    }
  } catch (_) { return res.status(400).json({ error:'invalid_order' }); }

  try {
    const products = await millida('/products');
    if (!Array.isArray(products)) throw new Error('configuration');
    const used = new Set(), servers = new Set(), items = [];
    for (const { id, quantity } of body.items) {
      const named = products.filter(p => matchesName(id, p.name));
      const matches = named.filter(p => p.priceKopecks === prices[id] * 100);
      if (matches.length !== 1) return res.status(409).json({ error:'product_mismatch', item:id });
      const product = matches[0];
      if (typeof product.id !== 'string' || used.has(product.id) || (Array.isArray(product.variants) && product.variants.length)) {
        return res.status(409).json({ error:'product_mismatch', item:id });
      }
      used.add(product.id);
      if (typeof product.serverId === 'string' && product.serverId) servers.add(product.serverId);
      items.push({ productId:product.id, quantity });
    }
    if (servers.size > 1) return res.status(409).json({ error:'different_servers' });
    const serverId = servers.size === 1 ? [...servers][0] : undefined;
    // Bind the retry identifier to the exact order without exposing the nickname in the ID.
    const digest = createHash('sha256').update(JSON.stringify([body.requestId, body.nickname, items])).digest('hex').slice(0, 32);
    const invoice = await millida('/invoices', {
      method:'POST',
      body:JSON.stringify({
        externalId:'outlaw-' + digest, playerNickname:body.nickname, items, serverId,
        successUrl:site + '/shop.html?payment=return',
        failureUrl:site + '/shop.html?payment=return'
      })
    });
    const url = new URL(invoice.paymentUrl);
    if (url.protocol !== 'https:' || !['millida.trade','www.millida.trade','millida.net','www.millida.net'].includes(url.hostname)) {
      throw new Error('unexpected payment URL');
    }
    return res.status(200).json({ paymentUrl:url.href });
  } catch (error) {
    console.error('Checkout failed:', error.message);
    return res.status(503).json({ error:error.upstreamStatus ? 'millida_rejected' : 'checkout_unavailable' });
  }
};
