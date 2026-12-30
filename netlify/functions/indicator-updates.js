// Only the series used by More Indicators. CPIAUCNS mirrors BLS CUUR0000SA0.
const seriesIds = ['GFDEGDQ188S', 'MEHOINUSA672N', 'APU0000708111', 'CPIAUCNS', 'PCEPILFE', 'ICSA'];

async function readUpdate(id, key) {
  const params = new URLSearchParams({ series_id: id, api_key: key, file_type: 'json' });
  const response = await fetch('https://api.stlouisfed.org/fred/series?' + params, {
    signal: AbortSignal.timeout(4000)
  });
  if (!response.ok) return null;
  const series = (await response.json()).seriess?.[0];
  if (series?.id !== id || !series.observation_end || !series.last_updated) return null;
  // FRED supplies a space and hour-only UTC offset, e.g. 2026-12-23 08:02:00-06.
  const iso = series.last_updated.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00');
  const updatedAt = Date.parse(iso);
  if (!Number.isFinite(updatedAt)) return null;
  return [id, { period: series.observation_end, updatedAt }];
}

// Share one request per series across visitors, including simultaneous page loads.
let pending;
let expires = 0;
exports.handler = async ({ httpMethod }) => {
  if (httpMethod !== 'GET') return { statusCode: 405, body: '' };
  const key = process.env.FRED_API_KEY || process.env.VITE_FRED_API_KEY;
  if (!key) return { statusCode: 503, body: '{}' };

  if (Date.now() >= expires) {
    expires = Date.now() + 5 * 60_000;
    pending = Promise.all(seriesIds.map(id => readUpdate(id, key).catch(() => null)));
  }
  const updates = Object.fromEntries((await pending).filter(Boolean));
  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify(updates)
  };
};
