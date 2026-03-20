const express = require('express');
const app = express();

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  next();
});

const UA_LIST = [
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
];

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.get('/sofa*', async (req, res) => {
  // Extraer todo lo que viene despues de /sofa
  const sofaPath = req.path.replace(/^\/sofa/, '');
  const query = Object.keys(req.query).length
    ? '?' + new URLSearchParams(req.query).toString()
    : '';
  const url = `https://api.sofascore.com/api/v1${sofaPath}${query}`;
  const ua = UA_LIST[Math.floor(Math.random() * UA_LIST.length)];

  console.log('Proxying:', url);

  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': ua,
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'es-ES,es;q=0.9',
        'Referer': 'https://www.sofascore.com/',
        'Origin': 'https://www.sofascore.com',
        'Sec-Fetch-Dest': 'empty',
        'Sec-Fetch-Mode': 'cors',
        'Sec-Fetch-Site': 'same-site',
        'Cache-Control': 'no-cache',
      },
    });

    const text = await response.text();
    console.log('SofaScore status:', response.status, '| body:', text.slice(0, 100));

    if (!response.ok) {
      return res.status(response.status).json({ error: `SofaScore ${response.status}`, body: text.slice(0, 200) });
    }

    return res.json(JSON.parse(text));
  } catch (err) {
    console.error('Error:', err.message);
    return res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Proxy corriendo en puerto ${PORT}`));
