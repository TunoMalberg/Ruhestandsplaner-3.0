/**
 * Historische Marktdaten für Backtesting
 * 
 * Quellen:
 * - MSCI World: Total Return Index (USD, seit 1970)
 * - Euro-Zinsen: EZB Leitzins / Tagesgeld (seit 1999)
 * - Schilling-Zinsen: Österreichische Nationalbank (vor 1999)
 * - Euro-Anleihen: iBoxx Euro Sovereign / Bloomberg Euro Aggregate
 */

export interface YearlyMarketData {
  year: number;
  msciWorld: number;      // MSCI World Total Return (%)
  euroBonds: number;      // Euro Aggregate Bond Index (%)
  cashRate: number;       // Tagesgeld/Leitzins (%)
  inflation: number;      // Eurozone Inflation (%)
}

// Historische Marktdaten von 1970-2024
// MSCI World: Historische jährliche Renditen
// Vor 1999: Schilling-Zinsen und deutsche Staatsanleihen als Proxy
// Ab 1999: Euro-Zinsen und Euro-Anleihen
export const HISTORICAL_MARKET_DATA: YearlyMarketData[] = [
  // 1970er - Schilling-Ära
  { year: 1970, msciWorld: -3.1, euroBonds: 5.0, cashRate: 4.5, inflation: 4.4 },
  { year: 1971, msciWorld: 14.4, euroBonds: 6.0, cashRate: 5.0, inflation: 4.7 },
  { year: 1972, msciWorld: 17.5, euroBonds: 5.5, cashRate: 5.5, inflation: 5.5 },
  { year: 1973, msciWorld: -14.7, euroBonds: 3.0, cashRate: 7.0, inflation: 7.6 },
  { year: 1974, msciWorld: -25.5, euroBonds: 2.0, cashRate: 8.0, inflation: 9.5 },
  { year: 1975, msciWorld: 35.4, euroBonds: 8.0, cashRate: 5.5, inflation: 6.0 },
  { year: 1976, msciWorld: 14.1, euroBonds: 9.0, cashRate: 4.5, inflation: 4.5 },
  { year: 1977, msciWorld: 0.7, euroBonds: 5.0, cashRate: 4.0, inflation: 3.7 },
  { year: 1978, msciWorld: 16.5, euroBonds: 4.5, cashRate: 3.5, inflation: 2.7 },
  { year: 1979, msciWorld: 10.5, euroBonds: 2.0, cashRate: 6.0, inflation: 4.1 },
  // 1980er
  { year: 1980, msciWorld: 26.0, euroBonds: 3.0, cashRate: 9.0, inflation: 5.5 },
  { year: 1981, msciWorld: -4.8, euroBonds: 1.5, cashRate: 10.0, inflation: 6.3 },
  { year: 1982, msciWorld: 9.7, euroBonds: 10.0, cashRate: 8.5, inflation: 5.4 },
  { year: 1983, msciWorld: 21.9, euroBonds: 6.0, cashRate: 6.0, inflation: 3.3 },
  { year: 1984, msciWorld: 4.7, euroBonds: 9.0, cashRate: 6.0, inflation: 2.4 },
  { year: 1985, msciWorld: 40.6, euroBonds: 15.0, cashRate: 5.5, inflation: 2.2 },
  { year: 1986, msciWorld: 41.9, euroBonds: 10.0, cashRate: 4.5, inflation: 0.2 },
  { year: 1987, msciWorld: 16.2, euroBonds: 2.0, cashRate: 4.0, inflation: 1.4 },
  { year: 1988, msciWorld: 23.3, euroBonds: 5.5, cashRate: 4.5, inflation: 1.3 },
  { year: 1989, msciWorld: 16.6, euroBonds: 6.0, cashRate: 7.0, inflation: 2.8 },
  // 1990er
  { year: 1990, msciWorld: -17.0, euroBonds: 4.0, cashRate: 8.0, inflation: 2.7 },
  { year: 1991, msciWorld: 18.3, euroBonds: 9.0, cashRate: 9.0, inflation: 3.5 },
  { year: 1992, msciWorld: -5.2, euroBonds: 8.0, cashRate: 9.5, inflation: 4.0 },
  { year: 1993, msciWorld: 22.5, euroBonds: 12.0, cashRate: 7.5, inflation: 3.5 },
  { year: 1994, msciWorld: 5.1, euroBonds: -3.0, cashRate: 5.0, inflation: 2.7 },
  { year: 1995, msciWorld: 20.7, euroBonds: 17.0, cashRate: 4.5, inflation: 2.2 },
  { year: 1996, msciWorld: 13.5, euroBonds: 8.0, cashRate: 3.3, inflation: 2.2 },
  { year: 1997, msciWorld: 15.8, euroBonds: 6.0, cashRate: 3.3, inflation: 1.6 },
  { year: 1998, msciWorld: 24.3, euroBonds: 10.0, cashRate: 3.5, inflation: 1.1 },
  // Euro-Ära ab 1999
  { year: 1999, msciWorld: 24.9, euroBonds: -1.5, cashRate: 2.7, inflation: 1.1 },
  { year: 2000, msciWorld: -13.2, euroBonds: 7.5, cashRate: 4.4, inflation: 2.1 },
  { year: 2001, msciWorld: -16.8, euroBonds: 5.0, cashRate: 4.3, inflation: 2.3 },
  { year: 2002, msciWorld: -19.9, euroBonds: 9.0, cashRate: 3.3, inflation: 2.3 },
  { year: 2003, msciWorld: 33.1, euroBonds: 4.0, cashRate: 2.3, inflation: 2.1 },
  { year: 2004, msciWorld: 14.7, euroBonds: 7.5, cashRate: 2.1, inflation: 2.1 },
  { year: 2005, msciWorld: 9.5, euroBonds: 5.5, cashRate: 2.2, inflation: 2.2 },
  { year: 2006, msciWorld: 20.1, euroBonds: 0.5, cashRate: 3.1, inflation: 2.2 },
  { year: 2007, msciWorld: 9.0, euroBonds: 2.0, cashRate: 4.3, inflation: 2.1 },
  { year: 2008, msciWorld: -40.7, euroBonds: 9.0, cashRate: 4.6, inflation: 3.3 },
  { year: 2009, msciWorld: 30.0, euroBonds: 4.5, cashRate: 1.2, inflation: 0.3 },
  { year: 2010, msciWorld: 11.8, euroBonds: 1.0, cashRate: 1.0, inflation: 1.6 },
  { year: 2011, msciWorld: -5.5, euroBonds: 3.0, cashRate: 1.4, inflation: 2.7 },
  { year: 2012, msciWorld: 15.8, euroBonds: 11.0, cashRate: 0.9, inflation: 2.5 },
  { year: 2013, msciWorld: 26.7, euroBonds: 2.0, cashRate: 0.5, inflation: 1.4 },
  { year: 2014, msciWorld: 4.9, euroBonds: 11.0, cashRate: 0.2, inflation: 0.4 },
  { year: 2015, msciWorld: -0.9, euroBonds: 1.0, cashRate: 0.1, inflation: 0.0 },
  { year: 2016, msciWorld: 7.5, euroBonds: 3.0, cashRate: 0.0, inflation: 0.2 },
  { year: 2017, msciWorld: 22.4, euroBonds: 0.5, cashRate: 0.0, inflation: 1.5 },
  { year: 2018, msciWorld: -8.7, euroBonds: 0.4, cashRate: 0.0, inflation: 1.8 },
  { year: 2019, msciWorld: 27.7, euroBonds: 6.0, cashRate: 0.0, inflation: 1.2 },
  { year: 2020, msciWorld: 15.9, euroBonds: 5.0, cashRate: 0.0, inflation: 0.3 },
  { year: 2021, msciWorld: 21.8, euroBonds: -3.0, cashRate: 0.0, inflation: 2.6 },
  { year: 2022, msciWorld: -18.1, euroBonds: -18.0, cashRate: 0.5, inflation: 8.4 },
  { year: 2023, msciWorld: 23.8, euroBonds: 7.0, cashRate: 3.5, inflation: 5.4 },
  { year: 2024, msciWorld: 18.5, euroBonds: 2.5, cashRate: 4.0, inflation: 2.4 },
];

// Statistiken berechnen
export function calculateHistoricalStats() {
  const data = HISTORICAL_MARKET_DATA;
  
  const calcStats = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    return {
      average: avg,
      median: sorted[Math.floor(sorted.length / 2)],
      min: sorted[0],
      max: sorted[sorted.length - 1],
      stdDev,
      p10: sorted[Math.floor(sorted.length * 0.1)],
      p90: sorted[Math.floor(sorted.length * 0.9)],
    };
  };
  
  return {
    msciWorld: calcStats(data.map(d => d.msciWorld)),
    euroBonds: calcStats(data.map(d => d.euroBonds)),
    cashRate: calcStats(data.map(d => d.cashRate)),
    inflation: calcStats(data.map(d => d.inflation)),
    yearsOfData: data.length,
    startYear: data[0].year,
    endYear: data[data.length - 1].year,
  };
}

// Historische Simulation für einen bestimmten Startzeitraum
export interface HistoricalSimulationResult {
  startYear: number;
  endYear: number;
  years: HistoricalSimulationYear[];
  finalValue: number;
  success: boolean;
  yearsLasted: number;
  totalWithdrawn: number;
  inflationAdjustedFinalValue: number;
}

export interface HistoricalSimulationYear {
  year: number;
  calendarYear: number;
  age: number;
  portfolioValue: number;
  withdrawal: number;
  returns: {
    stocks: number;
    bonds: number;
    cash: number;
  };
  actualReturns: {
    stocks: number;
    bonds: number;
    cash: number;
  };
  inflation: number;
  buckets: {
    bucket1: number;
    bucket2: number;
    bucket3: number;
  };
}

export interface HistoricalSimulationOptions {
  initialCapital: number;
  annualWithdrawal: number;
  startAge: number;
  years: number;
  bucketWeights: [number, number, number]; // [cash, bonds, stocks]
  adjustForInflation: boolean;
}

export function runHistoricalSimulation(
  startYear: number,
  options: HistoricalSimulationOptions
): HistoricalSimulationResult | null {
  const { initialCapital, annualWithdrawal, startAge, years, bucketWeights, adjustForInflation } = options;
  
  // Normalize weights
  const totalWeight = bucketWeights[0] + bucketWeights[1] + bucketWeights[2];
  const weights = bucketWeights.map(w => w / totalWeight);
  
  // Find start index
  const startIndex = HISTORICAL_MARKET_DATA.findIndex(d => d.year === startYear);
  if (startIndex === -1 || startIndex + years > HISTORICAL_MARKET_DATA.length) {
    return null;
  }
  
  let bucket1 = initialCapital * weights[0]; // Cash
  let bucket2 = initialCapital * weights[1]; // Bonds
  let bucket3 = initialCapital * weights[2]; // Stocks
  let currentWithdrawal = annualWithdrawal;
  let totalWithdrawn = 0;
  let cumulativeInflation = 1;
  
  const simulationYears: HistoricalSimulationYear[] = [];
  let success = true;
  let yearsLasted = years;
  
  for (let i = 0; i < years; i++) {
    const marketData = HISTORICAL_MARKET_DATA[startIndex + i];
    const year = i + 1;
    const age = startAge + year;
    
    // Apply returns
    const return1 = marketData.cashRate / 100;
    const return2 = marketData.euroBonds / 100;
    const return3 = marketData.msciWorld / 100;
    
    bucket1 *= (1 + return1);
    bucket2 *= (1 + return2);
    bucket3 *= (1 + return3);
    
    // Inflation adjustment
    if (adjustForInflation && i > 0) {
      currentWithdrawal *= (1 + marketData.inflation / 100);
    }
    cumulativeInflation *= (1 + marketData.inflation / 100);
    
    // Withdrawal from bucket 1 first
    const totalBefore = bucket1 + bucket2 + bucket3;
    
    if (bucket1 >= currentWithdrawal) {
      bucket1 -= currentWithdrawal;
      totalWithdrawn += currentWithdrawal;
    } else if (bucket1 + bucket2 >= currentWithdrawal) {
      const remaining = currentWithdrawal - bucket1;
      bucket1 = 0;
      bucket2 -= remaining;
      totalWithdrawn += currentWithdrawal;
    } else if (totalBefore >= currentWithdrawal) {
      const remaining = currentWithdrawal - bucket1 - bucket2;
      bucket1 = 0;
      bucket2 = 0;
      bucket3 -= remaining;
      totalWithdrawn += currentWithdrawal;
    } else {
      // Not enough money
      totalWithdrawn += totalBefore;
      bucket1 = 0;
      bucket2 = 0;
      bucket3 = 0;
      if (success) {
        success = false;
        yearsLasted = year;
      }
    }
    
    // Rebalance yearly (simplified)
    const totalAfter = bucket1 + bucket2 + bucket3;
    if (totalAfter > 0 && i % 1 === 0) { // Rebalance every year
      bucket1 = totalAfter * weights[0];
      bucket2 = totalAfter * weights[1];
      bucket3 = totalAfter * weights[2];
    }
    
    simulationYears.push({
      year,
      calendarYear: marketData.year,
      age,
      portfolioValue: Math.round(bucket1 + bucket2 + bucket3),
      withdrawal: Math.round(currentWithdrawal),
      returns: {
        stocks: return3,
        bonds: return2,
        cash: return1,
      },
      actualReturns: {
        stocks: marketData.msciWorld,
        bonds: marketData.euroBonds,
        cash: marketData.cashRate,
      },
      inflation: marketData.inflation,
      buckets: {
        bucket1: Math.round(bucket1),
        bucket2: Math.round(bucket2),
        bucket3: Math.round(bucket3),
      },
    });
  }
  
  const finalValue = bucket1 + bucket2 + bucket3;
  
  return {
    startYear,
    endYear: startYear + years - 1,
    years: simulationYears,
    finalValue: Math.round(finalValue),
    success,
    yearsLasted,
    totalWithdrawn: Math.round(totalWithdrawn),
    inflationAdjustedFinalValue: Math.round(finalValue / cumulativeInflation),
  };
}

// Run all possible historical simulations
export function runAllHistoricalSimulations(
  options: HistoricalSimulationOptions
): HistoricalSimulationResult[] {
  const results: HistoricalSimulationResult[] = [];
  const maxStartYear = HISTORICAL_MARKET_DATA[HISTORICAL_MARKET_DATA.length - 1].year - options.years + 1;
  
  for (let startYear = HISTORICAL_MARKET_DATA[0].year; startYear <= maxStartYear; startYear++) {
    const result = runHistoricalSimulation(startYear, options);
    if (result) {
      results.push(result);
    }
  }
  
  return results;
}

// Calculate success rate from historical simulations
export function calculateHistoricalSuccessRate(results: HistoricalSimulationResult[]): {
  successRate: number;
  successCount: number;
  totalCount: number;
  medianFinalValue: number;
  worstCase: HistoricalSimulationResult | null;
  bestCase: HistoricalSimulationResult | null;
  averageYearsLasted: number;
} {
  if (results.length === 0) {
    return {
      successRate: 0,
      successCount: 0,
      totalCount: 0,
      medianFinalValue: 0,
      worstCase: null,
      bestCase: null,
      averageYearsLasted: 0,
    };
  }
  
  const successCount = results.filter(r => r.success).length;
  const sortedByFinal = [...results].sort((a, b) => a.finalValue - b.finalValue);
  const avgYears = results.reduce((sum, r) => sum + r.yearsLasted, 0) / results.length;
  
  return {
    successRate: (successCount / results.length) * 100,
    successCount,
    totalCount: results.length,
    medianFinalValue: sortedByFinal[Math.floor(sortedByFinal.length / 2)].finalValue,
    worstCase: sortedByFinal[0],
    bestCase: sortedByFinal[sortedByFinal.length - 1],
    averageYearsLasted: avgYears,
  };
}