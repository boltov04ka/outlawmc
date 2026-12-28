async function main() {
  if (!process.env.MILLIDA_API_KEY) throw new Error('Set MILLIDA_API_KEY in the local environment first.');
  const response = await fetch('https://api.millida.net/v2/merchant/products', {
    headers:{ Authorization:'Bearer ' + process.env.MILLIDA_API_KEY },
    signal:AbortSignal.timeout(12000)
  });
  if (!response.ok) throw new Error('Millida returned HTTP ' + response.status);
  const products = await response.json();
  if (!Array.isArray(products)) throw new Error('Unexpected response');
  for (const product of products) console.log(product.id, '|', product.name, '|', product.priceKopecks / 100, 'RUB equivalent');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });

Фильтр файлов
