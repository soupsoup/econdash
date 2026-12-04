import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { subYears } from 'date-fns';
import { fetchIndicatorData } from '../services/api';
import { allIndicators, MANUFACTURING_IDS } from '../data/indicators';
import { EconomicIndicator, IndicatorData, IndicatorDataPoint } from '../types';
import DetailChart from './DetailChart';

const CHART_YEARS = 5;

function formatValue(value: number, unit: string): string {
  switch (unit) {
    case '$M': return `$${(value / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })}B`;
    case 'thousands': return value >= 1000 ? `${(value / 1000).toFixed(2)}M` : `${Math.round(value)}K`;
    case '%': return `${value.toFixed(1)}%`;
    case '$/hr': return `$${value.toFixed(2)}`;
    case 'hours': return `${value.toFixed(1)} hrs`;
    default: return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
  }
}

function formatChange(change: number, unit: string): string {
  const sign = change > 0 ? '+' : change < 0 ? '−' : '';
  const abs = Math.abs(change);
  switch (unit) {
    case '$M': return `${sign}$${(abs / 1000).toFixed(1)}B`;
    case 'thousands': return abs >= 1000 ? `${sign}${(abs / 1000).toFixed(2)}M` : `${sign}${Math.round(abs)}K`;
    case '%': return `${sign}${abs.toFixed(1)} pp`;
    case '$/hr': return `${sign}$${abs.toFixed(2)}`;
    case 'hours': return `${sign}${abs.toFixed(1)} hrs`;
    default: return `${sign}${abs.toFixed(1)}`;
  }
}

// The reading closest to one year before the latest.
function yearAgo(points: IndicatorDataPoint[], latest: IndicatorDataPoint): IndicatorDataPoint | undefined {
  const target = subYears(new Date(latest.date), 1).getTime();
  let best: IndicatorDataPoint | undefined;
  for (const p of points) {
    if (p === latest) continue;
    if (!best || Math.abs(new Date(p.date).getTime() - target) < Math.abs(new Date(best.date).getTime() - target)) best = p;
  }
  return best;
}

function ChartCard({ indicator }: { indicator: EconomicIndicator }) {
  // Same key as the detail page, so opening a chart reuses what this card fetched.
  const { data, isLoading, isError } = useQuery<IndicatorData>(
    ['indicatorData', indicator.id],
    () => fetchIndicatorData(indicator.id),
    { refetchOnWindowFocus: false, retry: 2, retryDelay: 1000, staleTime: 1000 * 60 * 15 }
  );

  const points = [...(data?.data ?? [])].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const latest = points[points.length - 1];
  const prior = latest ? yearAgo(points, latest) : undefined;
  const change = latest && prior ? latest.value - prior.value : undefined;
  const better = change === undefined || change === 0 ? undefined : (change > 0) === indicator.higherIsBetter;
  const cutoff = subYears(new Date(), CHART_YEARS);
  const recent = points.filter(p => new Date(p.date) >= cutoff);

  return (
    <Link
      to={`/indicator/${indicator.id}`}
      className="group border-t-2 border-ink pt-4 pb-5 flex flex-col h-full text-ink hover:text-ink"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-mono text-sm uppercase tracking-widest group-hover:text-accent">{indicator.name}</h3>
        <span className="font-mono text-sm shrink-0" aria-hidden="true">→</span>
      </div>
      <p className="mt-1 text-sm leading-snug text-ink-soft flex-1">{indicator.description}</p>

      {isLoading && <div className="mt-4 h-40 bg-rule/40 animate-pulse" />}
      {!isLoading && (isError || !latest) && (
        <div className="mt-4 h-40 flex items-center justify-center font-mono text-sm text-ink-soft border border-rule">
          Data unavailable right now
        </div>
      )}
      {!isLoading && latest && data && (
        <>
          <div className="mt-4 flex items-baseline gap-3 flex-wrap">
            <span className="font-display font-extrabold text-4xl tracking-tight">{formatValue(latest.value, indicator.unit)}</span>
            {change !== undefined && (
              <span className={`font-mono text-sm ${better === undefined ? 'text-ink-soft' : better ? 'text-good' : 'text-accent'}`}>
                {better === undefined ? '' : better ? '▲ ' : '▼ '}{formatChange(change, indicator.unit)} on the year
              </span>
            )}
          </div>
          <div className="font-mono text-xs uppercase tracking-wide text-ink-soft">
            {new Date(latest.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </div>
          <div className="mt-3 h-40 pointer-events-none">
            <DetailChart data={data} filteredData={recent} />
          </div>
        </>
      )}
    </Link>
  );
}

export default function ManufacturingCharts({ currentId }: { currentId: string }) {
  const others = MANUFACTURING_IDS
    .filter(id => id !== currentId)
    .map(id => allIndicators.find(i => i.id === id))
    .filter((i): i is EconomicIndicator => !!i);

  return (
    <section className="mt-12 border-t-[3px] border-ink pt-5">
      <div className="flex items-baseline justify-between gap-3 mb-6">
        <h2 className="section-title">More Manufacturing Charts</h2>
        <span className="eyebrow hidden sm:inline">Last {CHART_YEARS} years · Tap a chart for the full history</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-6">
        {others.map(indicator => <ChartCard key={indicator.id} indicator={indicator} />)}
      </div>
    </section>
  );
}
