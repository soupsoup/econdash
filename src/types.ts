export interface EconomicIndicator {
  id: string;
  name: string;
  description: string;
  unit: string;
  source: 'fred' | 'bls' | 'census' | 'metal';
  sourceUrl: string;
  frequency: 'weekly' | 'monthly' | 'quarterly' | 'annual';
  higherIsBetter: boolean;
  seriesId: string;
  transform: 'none' | 'percent_change' | 'yoy';
  fredUnits?: 'lin' | 'chg' | 'ch1' | 'pch' | 'pc1' | 'pca'; // FRED transformation; defaults to 'lin' (levels)
  csvData?: IndicatorDataPoint[]; // Optional CSV fallback data
}

export interface IndicatorDataPoint {
  date: string;
  value: number;
  president?: string;
}

export interface IndicatorData {
  indicator: EconomicIndicator;
  data: IndicatorDataPoint[];
  source: 'api' | 'cache' | 'csv'; // Add source field
} 