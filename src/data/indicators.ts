import { EconomicIndicator } from '../types';

export const economicIndicators: EconomicIndicator[] = [
  {
    id: 'unemployment',
    name: 'Unemployment Rate',
    description: 'Percentage of the labor force that is unemployed and actively seeking employment',
    unit: '%',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/UNRATE',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'UNRATE',
    transform: 'none'
  },
  {
    id: 'gdp-growth',
    name: 'GDP Growth Rate',
    description: 'Quarterly percent change in real Gross Domestic Product (GDP), seasonally adjusted annual rate',
    unit: '%',
    source: 'fred',
    sourceUrl: 'https://www.bea.gov/data/gdp/gross-domestic-product',
    frequency: 'quarterly',
    higherIsBetter: true,
    seriesId: 'BEA_GDP',
    transform: 'percent_change'
  },
  {
    id: 'job-creation',
    name: 'Total Nonfarm Employment',
    description: 'Total number of U.S. workers',
    unit: 'million jobs',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/PAYEMS',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'PAYEMS',
    transform: 'none'
  },
  {
    id: 'federal-debt',
    name: 'Federal Debt to GDP',
    description: 'Federal debt as a percentage of GDP',
    unit: '%',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/GFDEGDQ188S',
    frequency: 'quarterly',
    higherIsBetter: false,
    seriesId: 'GFDEGDQ188S',
    transform: 'none'
  },
  {
    id: 'gas-prices',
    name: 'Average Gas Price',
    description: 'U.S. regular all formulations retail gasoline prices',
    unit: '$/gallon',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/GASREGW',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'GASREGW',
    transform: 'none'
  },
  {
    id: 'median-income',
    name: 'Real Median Household Income',
    description: 'Inflation-adjusted median household income',
    unit: '$',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/MEHOINUSA672N',
    frequency: 'annual',
    higherIsBetter: true,
    seriesId: 'MEHOINUSA672N',
    transform: 'none'
  },
  {
    id: 'stock-market',
    name: 'S&P 500 Index',
    description: 'Stock market performance measured by the S&P 500 index',
    unit: 'index',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/SP500',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'SP500',
    transform: 'none'
  },
  {
    id: 'egg-prices',
    name: 'Egg Prices',
    description: 'Average Price: Eggs, Grade A, Large (Cost per Dozen) in U.S. City Average',
    unit: '$/dozen',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/APU0000708111',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'APU0000708111',
    transform: 'none'
  },
  {
    id: 'crude-oil',
    name: 'Crude Oil Prices (WTI)',
    description: 'Crude Oil Prices: West Texas Intermediate (WTI) - Cushing, Oklahoma',
    unit: '$/barrel',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/DCOILWTICO',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'DCOILWTICO',
    transform: 'none'
  },
  {
    id: 'mortgage-30yr',
    name: '30-Year Fixed Rate Mortgage Average',
    description: 'Average interest rate for 30-year fixed-rate mortgages in the United States',
    unit: '%',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/MORTGAGE30US',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'MORTGAGE30US',
    transform: 'none'
  },
  {
    id: 'cpi',
    name: 'Consumer Price Index (12-Month % Change)',
    description: '12-month percent change in Consumer Price Index for All Urban Consumers (CPI-U)',
    unit: '%',
    source: 'bls',
    sourceUrl: 'https://www.bls.gov/cpi/',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'CPI_12M_CHANGE',
    transform: 'none'
  },
  {
    id: 'core-pce',
    name: 'Core PCE Inflation (12-Month % Change)',
    description: "12-month percent change in the PCE price index excluding food and energy, the Federal Reserve's preferred inflation gauge",
    unit: '%',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/PCEPILFE',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'PCEPILFE',
    transform: 'none',
    fredUnits: 'pc1' // FRED returns the change from a year earlier
  },
  {
    id: 'jobless-claims',
    name: 'Initial Jobless Claims',
    description: 'New filings for unemployment insurance each week, seasonally adjusted. A fast read on layoffs.',
    unit: 'claims',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/ICSA',
    frequency: 'weekly',
    higherIsBetter: false,
    seriesId: 'ICSA',
    transform: 'none'
  },
  {
    id: 'industrial-production-mfg',
    name: 'Manufacturing Industrial Production',
    description: 'Federal Reserve index of real manufacturing output (2017 = 100), seasonally adjusted',
    unit: 'index',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/IPMAN',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'IPMAN',
    transform: 'none'
  },
  {
    id: 'capacity-utilization-mfg',
    name: 'Manufacturing Capacity Utilization',
    description: 'Percent of manufacturing capacity in use, Federal Reserve, seasonally adjusted',
    unit: '%',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/MCUMFN',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'MCUMFN',
    transform: 'none'
  },
  {
    id: 'manufacturing-employment',
    name: 'Manufacturing Employment',
    description: 'All employees in manufacturing, thousands of jobs, seasonally adjusted (BLS)',
    unit: 'thousands',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/MANEMP',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'MANEMP',
    transform: 'none'
  },
  {
    id: 'core-capital-goods-orders',
    name: 'Core Capital Goods Orders',
    description: 'New orders for nondefense capital goods excluding aircraft, millions of dollars (Census), a gauge of business investment',
    unit: '$M',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/NEWORDER',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'NEWORDER',
    transform: 'none'
  },
  {
    id: 'empire-state-manufacturing',
    name: 'Empire State Manufacturing Survey',
    description: 'NY Fed general business conditions diffusion index; above 0 means expansion',
    unit: 'index',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/GACDISA066MSFRBNY',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'GACDISA066MSFRBNY',
    transform: 'none'
  }
];

// Extra manufacturing series. They chart on the manufacturing pages only, so
// they stay out of the scoreboard, the administration comparison and the
// release schedule, which all read economicIndicators.
export const manufacturingExtras: EconomicIndicator[] = [
  {
    id: 'new-orders-mfg',
    name: 'Factory New Orders',
    description: 'New orders for all manufactured goods, millions of dollars (Census), seasonally adjusted',
    unit: '$M',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/AMTMNO',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'AMTMNO',
    transform: 'none'
  },
  {
    id: 'durable-goods-orders-mfg',
    name: 'Durable Goods Orders',
    description: 'New orders for durable goods, millions of dollars (Census), seasonally adjusted',
    unit: '$M',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/DGORDER',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'DGORDER',
    transform: 'none'
  },
  {
    id: 'job-openings-mfg',
    name: 'Manufacturing Job Openings',
    description: 'Open manufacturing jobs at month end, thousands (BLS JOLTS), seasonally adjusted',
    unit: 'thousands',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/JTS3000JOL',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'JTS3000JOL',
    transform: 'none'
  },
  {
    id: 'weekly-hours-mfg',
    name: 'Factory Workweek',
    description: 'Average weekly hours of production workers in manufacturing (BLS), seasonally adjusted',
    unit: 'hours',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/AWHMAN',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'AWHMAN',
    transform: 'none'
  },
  {
    id: 'hourly-earnings-mfg',
    name: 'Manufacturing Hourly Pay',
    description: 'Average hourly earnings of all manufacturing employees, dollars (BLS), seasonally adjusted',
    unit: '$/hr',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/CES3000000003',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'CES3000000003',
    transform: 'none'
  },
  {
    id: 'producer-prices-mfg',
    name: 'Factory Prices (12-Month % Change)',
    description: '12-month percent change in the producer price index for total manufacturing industries (BLS)',
    unit: '%',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/PCUOMFGOMFG',
    frequency: 'monthly',
    higherIsBetter: false,
    seriesId: 'PCUOMFGOMFG',
    transform: 'none',
    fredUnits: 'pc1'
  },
  {
    id: 'philly-fed-mfg',
    name: 'Philadelphia Fed Manufacturing Survey',
    description: 'Philadelphia Fed general activity diffusion index; above 0 means expansion',
    unit: 'index',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/GACDFSA066MSFRBPHI',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'GACDFSA066MSFRBPHI',
    transform: 'none'
  },
  {
    id: 'dallas-fed-mfg',
    name: 'Dallas Fed Manufacturing Survey',
    description: 'Texas manufacturing general business activity diffusion index (Dallas Fed); above 0 means expansion',
    unit: 'index',
    source: 'fred',
    sourceUrl: 'https://fred.stlouisfed.org/series/BACTSAMFRBDAL',
    frequency: 'monthly',
    higherIsBetter: true,
    seriesId: 'BACTSAMFRBDAL',
    transform: 'none'
  }
];

export const allIndicators: EconomicIndicator[] = [...economicIndicators, ...manufacturingExtras];

// Every manufacturing series, in the order the manufacturing pages list them.
export const MANUFACTURING_IDS: string[] = [
  'industrial-production-mfg',
  'capacity-utilization-mfg',
  'manufacturing-employment',
  'core-capital-goods-orders',
  'empire-state-manufacturing',
  ...manufacturingExtras.map(i => i.id),
];
