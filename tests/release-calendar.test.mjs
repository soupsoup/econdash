import assert from 'node:assert/strict';
import test from 'node:test';
import { getNextUpdateDate, formatDateTime } from '../src/utils/dateUtils.ts';
import { RELEASE_CALENDARS } from '../src/data/releaseCalendars.ts';

const next = (id, at) => getNextUpdateDate({ id }, new Date(at));

test('January dates match BLS and BEA and display Eastern time', () => {
  const at = '2026-12-28T14:00:00Z';
  for (const [id, expected] of [
    ['unemployment', '2027-01-08T13:30:00.000Z'],
    ['job-creation', '2027-01-08T13:30:00.000Z'],
    ['manufacturing-employment', '2027-01-08T13:30:00.000Z'],
    ['cpi', '2027-01-13T13:30:00.000Z'],
    ['gdp-growth', '2027-01-28T13:30:00.000Z'],
    ['core-pce', '2027-01-28T13:30:00.000Z'],
  ]) {
    const date = next(id, at);
    assert.equal(date.toISOString(), expected);
    assert.match(formatDateTime(date), /8:30 AM EST/);
  }
});

test('moves to next official release at the current release time', () => {
  assert.equal(next('job-creation', '2027-01-08T13:29:59Z').toISOString(), '2027-01-08T13:30:00.000Z');
  assert.equal(next('job-creation', '2027-01-08T13:30:00Z').toISOString(), '2027-02-05T13:30:00.000Z');
  assert.equal(next('gdp-growth', '2027-01-28T13:30:00Z').toISOString(), '2027-02-25T13:30:00.000Z');
});

test('daylight-saving time and advance, second and third GDP estimates', () => {
  const date = next('gdp-growth', '2027-02-25T13:30:00Z');
  assert.equal(date.toISOString(), '2027-03-31T12:30:00.000Z');
  assert.match(formatDateTime(date), /8:30 AM EDT/);
  assert.equal(next('gdp-growth', '2027-10-28T12:30:00Z').toISOString(), '2027-11-24T13:30:00.000Z');
});

test('never manufactures dates for unsupported or exhausted calendars', () => {
  assert.equal(next('unlisted', '2026-12-28T14:00:00Z'), null);
  assert.equal(next('stock-market', '2026-12-28T14:00:00Z'), null);
  assert.equal(next('cpi', '2028-01-01T00:00:00Z'), null);
});

test('all source calendars contain unique, valid, ascending release timestamps', () => {
  for (const calendar of Object.values(RELEASE_CALENDARS)) {
    let previous = -Infinity;
    for (const value of calendar.dates) {
      assert.match(value, /T\d\d:\d\d:00-0[45]:00$/);
      const timestamp = Date.parse(value);
      assert.ok(Number.isFinite(timestamp) && timestamp > previous);
      previous = timestamp;
    }
    assert.match(calendar.source, /^https:\/\//);
  }
});

test('weekly claims follow published holiday exceptions', () => {
  assert.equal(next('jobless-claims', '2026-12-28T14:00:00Z').toISOString(), '2026-12-31T13:30:00.000Z');
  assert.equal(next('jobless-claims', '2027-11-05T00:00:00Z').toISOString(), '2027-11-10T13:30:00.000Z');
  assert.equal(next('jobless-claims', '2027-11-19T00:00:00Z').toISOString(), '2027-11-24T13:30:00.000Z');
});
