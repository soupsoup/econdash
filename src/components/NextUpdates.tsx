import React, { useState, useEffect, useMemo } from 'react';
import { economicIndicators } from '../data/indicators';
import { getNextUpdateDate, formatDateTime } from '../utils/dateUtils';
import { useVisibleCharts } from '../hooks/useVisibleCharts';
import { RELEASE_CALENDARS, RELEASE_SCHEDULE_CHECKED } from '../data/releaseCalendars';

interface UpdateInfo {
  id: string;
  name: string;
  nextUpdate: Date | null;
}

// ErrorBoundary component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: any, info: any) {
    // Log error if needed
    console.error('ErrorBoundary caught an error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return <div className="border-y-2 border-accent text-accent py-3">An error occurred while loading updates. Please try again later.</div>;
    }
    return this.props.children;
  }
}

const NextUpdates: React.FC = () => {
  const [now, setNow] = useState(() => new Date());
  const [visibleCharts] = useVisibleCharts();

  useEffect(() => {
    // Recompute the release list as well as the countdown on long-open tabs.
    const updateClock = () => setNow(new Date());
    const interval = setInterval(updateClock, 60000);
    return () => clearInterval(interval);
  }, []);

  const updates = useMemo(() => economicIndicators
    .filter(indicator => visibleCharts.includes(indicator.id))
    .map((indicator): UpdateInfo => ({
      id: indicator.id,
      name: indicator.name,
      nextUpdate: getNextUpdateDate(indicator, now)
    }))
    .sort((a, b) => (a.nextUpdate?.getTime() ?? Infinity) - (b.nextUpdate?.getTime() ?? Infinity)),
    [visibleCharts, now]);

  const nextRelease = updates.find(update => update.nextUpdate !== null);
  const diff = nextRelease?.nextUpdate ? nextRelease.nextUpdate.getTime() - now.getTime() : 0;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const timeUntilNextUpdate = diff < 60000
    ? 'less than 1m'
    : `${days ? `${days}d ` : ''}${hours ? `${hours}h ` : ''}${minutes}m`;

  return (
    <ErrorBoundary>
      <section className="border-t-[3px] border-ink pt-5 min-w-0">
        <div className="flex items-baseline justify-between gap-3 mb-4">
          <h2 className="section-title">Upcoming Data Updates</h2>
          <span className="eyebrow">Release schedule</span>
        </div>

        {nextRelease && (
          <div className="mb-2 py-4 border-y border-ink">
            <div className="eyebrow !text-accent">Next release</div>
            <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <span className="font-display font-extrabold text-2xl tracking-tight">{nextRelease.name}</span>
              <span className="font-mono text-sm">in {timeUntilNextUpdate}</span>
            </div>
          </div>
        )}

        <ul>
          {updates.map(update => (
            <li
              key={update.id}
              className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3 border-b border-rule"
            >
              <span className="font-semibold">{update.name}</span>
              <span className="font-mono text-sm text-ink-soft sm:text-right">
                {update.nextUpdate && RELEASE_CALENDARS[update.id] ? (
                  <a href={RELEASE_CALENDARS[update.id]?.source} target="_blank" rel="noreferrer" className="underline">
                    {formatDateTime(update.nextUpdate)}
                  </a>
                ) : 'Date not confirmed'}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-ink-soft">
          Published agency dates checked {RELEASE_SCHEDULE_CHECKED}. Release schedules may change.
        </p>
      </section>
    </ErrorBoundary>
  );
};

export default NextUpdates; 