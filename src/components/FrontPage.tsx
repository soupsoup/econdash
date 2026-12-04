import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { IndicatorData, IndicatorDataPoint } from '../types';
import { presidents } from '../data/presidents';

// Indicators shown on the front page; the dashboard hides these from its card grid.
export const FRONT_PAGE_IDS = [
  'gdp-growth',
  'unemployment',
  'job-creation',
  'gas-prices',
  'crude-oil',
  'mortgage-30yr',
  'stock-market',
  'industrial-production-mfg',
  'capacity-utilization-mfg',
  'manufacturing-employment',
  'core-capital-goods-orders',
  'empire-state-manufacturing',
];

interface Reading {
  indicator: IndicatorData['indicator'];
  latest: IndicatorDataPoint;
  // The reading the tile compares against: the one nearest `target`.
  yearAgo?: IndicatorDataPoint;
  // The date exactly `months` before `latest`. When the source never published
  // that period (e.g. Oct 2025 unemployment, skipped in the shutdown), yearAgo
  // falls back to the nearest period and the tile says so.
  target: string;
}

// The comparison periods a visitor can pick on the report card.
export const PERIODS = [
  { months: 12, tab: 'Year ago', against: 'a year ago', summary: 'on the year', note: 'the same period a year earlier' },
  { months: 6, tab: '6 months ago', against: 'six months ago', summary: 'over six months', note: 'the same period six months earlier' },
  { months: 1, tab: '1 month ago', against: 'a month ago', summary: 'on the month', note: 'the previous reading about a month earlier' },
] as const;
type Period = typeof PERIODS[number];

function PeriodSwitch({ value, onChange, label, className = '' }: {
  value: Period;
  onChange: (p: Period) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={`inline-flex border-2 border-ink font-display font-bold tracking-[0.06em] uppercase ${className}`}>
      {PERIODS.map(p => (
        <button
          key={p.months}
          type="button"
          role="tab"
          aria-selected={p.months === value.months}
          onClick={() => onChange(p)}
          className={`px-4 py-1.5 border-r-2 border-ink last:border-r-0 ${
            p.months === value.months ? 'bg-ink text-paper' : 'text-ink hover:bg-ink/10'
          }`}
        >
          {p.tab}
        </button>
      ))}
    </div>
  );
}

const time = (d: string) => new Date(d + 'T00:00:00').getTime();
const monthYear = (d: string) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
// Quarterly series are dated on the quarter's first day (2026-07-01 is Q3 2026).
const quarter = (d: string) => {
  const dt = new Date(d + 'T00:00:00');
  return `Q${Math.floor(dt.getMonth() / 3) + 1} ${dt.getFullYear()}`;
};

function read(all: IndicatorData[], id: string, months: number): Reading | null {
  const item = all.find(d => d.indicator?.id === id);
  if (!item || !item.data) return null;
  const asc = item.data
    .filter(p => p && Number.isFinite(p.value) && p.date)
    .sort((a, b) => time(a.date) - time(b.date));
  if (asc.length === 0) return null;
  const latest = asc[asc.length - 1];
  // A quarterly series has nothing a month back; compare with the prior quarter.
  const back = item.indicator.frequency === 'quarterly' ? Math.max(months, 3) : months;
  const target = new Date(latest.date + 'T00:00:00');
  target.setMonth(target.getMonth() - back);
  let yearAgo: IndicatorDataPoint | undefined;
  // Must land near the target: ~45 days for 6- and 12-month looks, ~20 for one month.
  let best = (back === 1 ? 20 : 45) * 86400000;
  for (const p of asc) {
    if (p === latest) continue;
    const diff = Math.abs(time(p.date) - target.getTime());
    if (diff < best) {
      best = diff;
      yearAgo = p;
    }
  }
  return { indicator: item.indicator, latest, yearAgo, target: `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}${latest.date.slice(7)}` };
}

type Verdict = 'better' | 'worse' | 'flat';
function verdict(r: Reading): Verdict | null {
  if (!r.yearAgo) return null;
  const d = r.latest.value - r.yearAgo.value;
  if (Math.abs(d) < 1e-9) return 'flat';
  return d > 0 === r.indicator.higherIsBetter ? 'better' : 'worse';
}

// ---------- Scoreboard tiles ----------

const TILES: { id: string; label: string; fmt: (v: number) => string; period?: (d: string) => string }[] = [
  { id: 'gdp-growth', label: 'GDP growth', fmt: v => `${v.toFixed(1)}%`, period: quarter },
  { id: 'unemployment', label: 'Unemployment', fmt: v => `${v.toFixed(1)}%` },
  { id: 'job-creation', label: 'Jobs', fmt: v => `${(v / 1000).toFixed(1)}M` },
  { id: 'gas-prices', label: 'Gas', fmt: v => `$${v.toFixed(2)}` },
  { id: 'mortgage-30yr', label: 'Mortgage rate', fmt: v => `${v.toFixed(2)}%` },
  { id: 'stock-market', label: 'S&P 500', fmt: v => Math.round(v).toLocaleString() },
  { id: 'crude-oil', label: 'Crude oil', fmt: v => `$${v.toFixed(2)}` },
];

const TILE_STYLE: Record<Verdict, { box: string; badge: string; word: string }> = {
  better: { box: 'bg-ink text-paper', badge: 'bg-paper text-ink', word: 'Better' },
  worse: { box: 'bg-flag text-white', badge: 'bg-white text-[#8A0F20]', word: 'Worse' },
  flat: { box: 'border-2 border-ink text-ink', badge: 'bg-ink text-paper', word: 'Flat' },
};

function Tiles({ all, period }: { all: IndicatorData[]; period: Period }) {
  const tiles = TILES.map(t => ({ t, r: read(all, t.id, period.months) })).filter(x => x.r) as { t: typeof TILES[number]; r: Reading }[];
  if (tiles.length === 0) return null;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {tiles.map(({ t, r }) => {
        const v = verdict(r);
        const style = v ? TILE_STYLE[v] : TILE_STYLE.flat;
        return (
          <Link
            key={t.id}
            to={`/indicator/${t.id}`}
            className={`block p-5 hover:text-inherit hover:brightness-95 ${style.box}`}
          >
            <div className="flex items-center justify-between gap-2 font-display font-bold text-lg tracking-[0.08em]">
              <span>{t.label}</span>
              {v && <span className={`px-2.5 py-0.5 text-sm ${style.badge}`}>{style.word}</span>}
            </div>
            <div className="mt-2 font-display font-extrabold text-6xl sm:text-7xl leading-none">{t.fmt(r.latest.value)}</div>
            {r.yearAgo && (
              <div className="mt-1 text-base font-medium">
                Was {t.fmt(r.yearAgo.value)} in {(t.period ?? monthYear)(r.yearAgo.date)}
                {Math.abs(time(r.yearAgo.date) - time(r.target)) > 20 * 86400000 &&
                  (t.period ?? monthYear)(r.yearAgo.date) !== (t.period ?? monthYear)(r.target) &&
                  ` (${(t.period ?? monthYear)(r.target)} not collected)`}
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );
}

// ---------- Manufacturing ("Made in America") ----------

const MFG: { id: string; label: string; fmt: (v: number) => string; dfmt?: (v: number) => string }[] = [
  { id: 'industrial-production-mfg', label: 'Production', fmt: v => v.toFixed(1) },
  { id: 'capacity-utilization-mfg', label: 'Capacity used', fmt: v => `${v.toFixed(1)}%` },
  { id: 'manufacturing-employment', label: 'Factory jobs', fmt: v => `${(v / 1000).toFixed(2)}M`, dfmt: v => `${Math.round(v)}K` },
  { id: 'core-capital-goods-orders', label: 'Capital orders', fmt: v => `$${(v / 1000).toFixed(1)}B` },
  { id: 'empire-state-manufacturing', label: 'Empire State', fmt: v => v.toFixed(1) },
];
const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five'];

const GOOD = '#7FD69B'; // green on navy for a move that helps households

function Manufacturing({ all }: { all: IndicatorData[] }) {
  const [period, setPeriod] = useState<Period>(PERIODS[0]);
  const cells = MFG.map(m => ({ m, r: read(all, m.id, period.months) })).filter(x => x.r) as { m: typeof MFG[number]; r: Reading }[];
  if (cells.length === 0) return null;
  const withYear = cells.filter(c => c.r.yearAgo);
  const up = withYear.filter(c => c.r.latest.value > (c.r.yearAgo as IndicatorDataPoint).value).length;
  const summary =
    withYear.length === 0
      ? 'Manufacturing'
      : up === withYear.length
        ? `Manufacturing, all ${NUMBER_WORDS[up] ?? up} up ${period.summary}`
        : `Manufacturing, ${up} of ${withYear.length} up ${period.summary}`;
  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-[3px] border-ink pb-2">
        <h2 className="section-title !text-5xl sm:!text-6xl">Made in America</h2>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="font-display font-bold text-lg tracking-[0.12em] uppercase text-accent">{summary}</span>
          <PeriodSwitch value={period} onChange={setPeriod} label="Compare manufacturing with" className="text-sm" />
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {cells.map(({ m, r }) => (
          <Link
            key={m.id}
            to={`/indicator/${m.id}`}
            className="flex flex-col px-5 first:pl-0 py-6 border-r border-b lg:border-b-0 border-rule last:border-r-0 hover:text-inherit hover:bg-white/5"
          >
            <div className="eyebrow !text-base flex-1">{m.label}</div>
            <div className="mt-1 font-display font-extrabold text-6xl leading-none">{m.fmt(r.latest.value)}</div>
            {r.yearAgo && (() => {
              const raw = r.latest.value - r.yearAgo.value;
              // Treat a change too small to show at this precision as flat.
              const d = m.fmt(r.latest.value) === m.fmt(r.yearAgo.value) ? 0 : raw;
              const v = d === 0 ? 'flat' : verdict(r);
              const arrow = d > 0 ? '▲' : d < 0 ? '▼' : '■';
              return (
                <>
                  <div
                    className={`mt-2 font-display font-bold text-xl tracking-[0.04em] ${v === 'worse' ? 'text-accent' : v === 'better' ? '' : 'text-ink-soft'}`}
                    style={v === 'better' ? { color: GOOD } : undefined}
                    aria-label={`${d > 0 ? 'Up' : d < 0 ? 'Down' : 'Unchanged'} ${(m.dfmt ?? m.fmt)(Math.abs(d))} from ${period.against}`}
                  >
                    {arrow} {d === 0 ? 'Flat' : `${d > 0 ? '+' : '−'}${(m.dfmt ?? m.fmt)(Math.abs(d))}`}
                  </div>
                  <div className="mt-0.5 text-base text-ink-soft">Was {m.fmt(r.yearAgo.value)}</div>
                </>
              );
            })()}
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function FrontPage({ indicators }: { indicators: IndicatorData[] }) {
  const month = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const [period, setPeriod] = useState<Period>(PERIODS[0]);
  return (
    <>
      <section className="pt-4 pb-10">
        <div className="font-display font-bold text-xl tracking-[0.14em] uppercase text-accent">{month} report card</div>
        <h1 className="mt-2 font-display font-extrabold text-7xl sm:text-9xl leading-[0.9] tracking-tight max-w-4xl">
          Is it getting better?
        </h1>
        <p className="mt-6 max-w-2xl text-xl leading-snug text-ink-soft">
          Every indicator, compared with {period.against}. No spin, just the direction of travel.
        </p>
        <PeriodSwitch value={period} onChange={setPeriod} label="Compare report card with" className="mt-6 text-lg" />
      </section>

      <Tiles all={indicators} period={period} />
      <Manufacturing all={indicators} />

      <section className="mt-12 bg-ink text-paper px-7 py-6 flex flex-wrap items-center justify-between gap-5">
        <div className="font-display font-extrabold text-4xl sm:text-5xl leading-none">Compare administrations</div>
        <div className="flex flex-wrap items-center gap-2 font-display font-bold text-lg tracking-[0.06em] uppercase">
          {presidents.map(p => (
            <span key={`${p.name}-${p.term.start}`} className="border-2 border-paper px-3 py-1">
              {p.name.split(' ').slice(-1)[0]}
            </span>
          ))}
          <a href="#presidential-comparison" className="bg-flag border-2 border-flag text-white px-4 py-1 hover:text-white hover:brightness-110">
            Compare →
          </a>
        </div>
      </section>

      <p className="mt-4 text-sm text-ink-soft">
        Better and Worse judge each move by whether it is generally good for households. Comparisons are to {period.note}.
      </p>
    </>
  );
}
