import type { IndicatorData } from '../types';

export type SeriesUpdates = Record<string, { period: string; updatedAt: number }>;

export async function fetchSeriesUpdates(): Promise<SeriesUpdates> {
  const response = await fetch('/.netlify/functions/indicator-updates');
  if (!response.ok) return {};
  return response.json();
}

export function newestFirst(items: IndicatorData[], updates: SeriesUpdates = {}) {
  return items.map(item => {
    let latest = -Infinity;
    for (const point of item.data) {
      const time = Date.parse(point.date);
      if (Number.isFinite(point.value) && time > latest) latest = time;
    }
    // The BLS transformation in api.ts labels CPI with the following month.
    const cpi = item.indicator.id === 'cpi';
    if (cpi && Number.isFinite(latest)) {
      const date = new Date(latest);
      latest = date.setUTCMonth(date.getUTCMonth() - 1, 1);
    }
    const update = updates[cpi ? 'CPIAUCNS' : item.indicator.seriesId];
    // A cached reading may lag the series. Never stamp it with a newer release.
    const updatedAt = item.source === 'api' && update && Date.parse(update.period) === latest
      ? update.updatedAt : undefined;
    return { item, updatedAt, rank: updatedAt ?? latest };
  }).sort((a, b) => b.rank - a.rank);
}
