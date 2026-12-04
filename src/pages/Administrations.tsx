import React, { useEffect } from 'react';
import { useQuery } from 'react-query';
import { AlertTriangle } from 'lucide-react';
import Header from '../components/Header';
import PresidentialComparison from '../components/PresidentialComparison';
import { fetchAllIndicatorsData } from '../services/api';
import { presidents } from '../data/presidents';
import { IndicatorData } from '../types';

export default function Administrations() {
  // Same query key as the scoreboard, so a visit from the home page reuses its data.
  const { data: indicators, isLoading, isError, error } = useQuery<IndicatorData[]>(
    'allIndicatorsData',
    fetchAllIndicatorsData,
    { refetchOnWindowFocus: false, retry: 3, retryDelay: 1000 }
  );

  useEffect(() => {
    document.title = 'Compare Administrations | The Economy';
    return () => { document.title = 'The Economy'; };
  }, []);

  return (
    <div className="min-h-screen bg-paper">
      <Header />
      <main className="container mx-auto px-4 pt-10 pb-16 max-w-6xl">
        <section className="border-b-[3px] border-ink pb-8 mb-10">
          <div className="eyebrow">Administrations</div>
          <h1 className="mt-2 font-display font-extrabold text-5xl sm:text-7xl leading-[0.95] tracking-tight">
            Compare administrations
          </h1>
          <p className="mt-5 max-w-2xl text-xl leading-snug text-ink-soft">
            Pick an indicator to see its average under each president since 2001, ranked from best to worst for households.
          </p>
          <div className="mt-6 flex flex-wrap gap-2 font-display font-bold text-lg tracking-[0.06em] uppercase">
            {presidents.map(p => (
              <span key={`${p.name}-${p.term.start}`} className="border-2 border-ink px-3 py-1">
                {p.name.split(' ').slice(-1)[0]}{' '}
                <span className="font-mono text-sm font-normal text-ink-soft">
                  {p.term.start.substring(0, 4)}–{p.term.end ? p.term.end.substring(0, 4) : 'now'}
                </span>
              </span>
            ))}
          </div>
        </section>

        {isError && (
          <div className="border-y-2 border-accent text-accent px-1 py-3 mb-6 flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            <span>Error loading data: {error instanceof Error ? error.message : 'Unknown error'}</span>
          </div>
        )}

        {isLoading && <div className="eyebrow">Loading comparison data...</div>}

        {!isLoading && indicators && indicators.length > 0 && (
          <PresidentialComparison indicatorsData={indicators} />
        )}
      </main>
    </div>
  );
}
