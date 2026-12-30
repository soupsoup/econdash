import assert from 'node:assert/strict';
import test from 'node:test';
import { newestFirst } from '../src/utils/indicatorUpdates.ts';
import { handler } from '../netlify/functions/indicator-updates.js';

function card(id, ...dates) {
  return { indicator: { id, seriesId: id }, source: 'api', data: dates.map(date => ({ date, value: 1 })) };
}

test('ranks releases, including revisions, ahead of older updates for more recent periods', () => {
  const cards = [card('cpi', '2026-11-01', '2026-12-01'), card('debt', '2026-07-01', '2026-04-01')];
  const updates = {
    CPIAUCNS: { period: '2026-11-01', updatedAt: Date.parse('2026-12-10') },
    debt: { period: '2026-07-01', updatedAt: Date.parse('2026-12-23') }
  };
  const result = newestFirst(cards, updates);
  assert.deepEqual(result.map(row => row.item.indicator.id), ['debt', 'cpi']);
  assert.equal(result[1].updatedAt, updates.CPIAUCNS.updatedAt);
  assert.equal(cards[0].indicator.id, 'cpi');
  updates.CPIAUCNS.updatedAt = Date.parse('2026-12-24');
  assert.equal(newestFirst(cards, updates)[0].item.indicator.id, 'cpi');
});

test('falls back to latest valid readings, preserving ties and placing empty data last', () => {
  const cards = [
    card('missing'), card('old', '2025-01-01'), card('a', '2026-03-01', 'invalid', '2025-01-01'),
    card('b', '2026-01-01', '2026-03-01'), card('bad', 'invalid')
  ];
  const result = newestFirst(cards, { old: { period: '2026-01-01', updatedAt: Date.parse('2026-12-23') } });
  assert.deepEqual(result.map(row => row.item.indicator.id), ['a', 'b', 'old', 'missing', 'bad']);
  assert.ok(result.every(row => row.updatedAt === undefined));
});

test('series metadata normalizes FRED offsets, shares requests and isolates provider failures', async t => {
  const previous = process.env.FRED_API_KEY;
  process.env.FRED_API_KEY = 'fixture';
  t.after(() => {
    if (previous === undefined) delete process.env.FRED_API_KEY;
    else process.env.FRED_API_KEY = previous;
  });
  const request = t.mock.method(globalThis, 'fetch', async url => {
    const id = new URL(url).searchParams.get('series_id');
    if (id !== 'ICSA') throw new Error('unavailable');
    return Response.json({ seriess: [{ id, observation_end: '2026-12-19', last_updated: '2026-12-24 07:34:00-06' }] });
  });
  const get = () => handler({ httpMethod: 'GET' });
  const [first, second] = await Promise.all([get(), get()]);
  assert.equal(request.mock.callCount(), 6);
  assert.deepEqual(first, second);
  assert.deepEqual(JSON.parse(first.body), {
    ICSA: { period: '2026-12-19', updatedAt: Date.parse('2026-12-24T13:34:00Z') }
  });
});
