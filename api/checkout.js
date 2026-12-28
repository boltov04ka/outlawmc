const { createHash } = require('node:crypto');

const prices = {
  plus:200, prime:400, weapon:50, clothes:35,
  'money-1000':25, 'money-5000':115, 'money-10000':230,
  'money-25000':470, 'money-100000':999
};
const base = 'https://api.millida.net/v2/merchant';
const site = 'https://outlawmc.vercel.app';
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function millida(path, options = {}) {
  const response = await fetch(base + path, {
    ...options,
    headers:{ Authorization:'Bearer ' + process.env.MILLIDA_API_KEY, 'Content-Type':'application/json' },
    signal:AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error('Millida request failed: ' + response.status);
  return response.json();
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error:'method' }); }
  if (req.headers.origin !== site || !String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return res.status(403).json({ error:'origin' });
  }
  if (!process.env.MILLIDA_API_KEY || !process.env.MILLIDA_PRODUCT_IDS) return res.status(503).json({ error:'not_configured' });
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
    const ids = JSON.parse(process.env.MILLIDA_PRODUCT_IDS);
    const products = await millida('/products');
    if (!ids || typeof ids !== 'object' || !Array.isArray(products)) throw new Error('configuration');
    const used = new Set();
    const items = body.items.map(({ id, quantity }) => {
      const productId = ids[id];
      const product = products.find(p => p.id === productId);
      if (typeof productId !== 'string' || used.has(productId) || !product
        || product.priceKopecks !== prices[id] * 100 || (Array.isArray(product.variants) && product.variants.length)) {
        throw new Error('configuration');
      }
      used.add(productId);
      return { productId, quantity };
    });
    // Bind the retry identifier to the exact order without exposing the nickname in the ID.
    const digest = createHash('sha256').update(JSON.stringify([body.requestId, body.nickname, items])).digest('hex').slice(0, 32);
    const invoice = await millida('/invoices', {
      method:'POST',
      body:JSON.stringify({
        externalId:'outlaw-' + digest, playerNickname:body.nickname, items,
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
    return res.status(503).json({ error:'checkout_unavailable' });
  }
};
