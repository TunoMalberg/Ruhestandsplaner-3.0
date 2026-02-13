/**
 * Enhanced Monte Carlo Simulation
 * 
 * Erweiterte Simulation mit:
 * - Perzentil-Daten für jeden Jahresschritt (für Charts)
 * - Optimale Topfaufteilung Berechnung
 * - Unterstützung für Anspar- und Entnahmephase
 */

import { 
  type BucketAllocation, 
  type BucketConfig,
  type TwoPhaseWithdrawal,
  DEFAULT_BUCKET_CONFIGS,
} from "./retirement-calculator";

export interface YearlyPercentileData {
  year: number;
  age: number;
  p5: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  p95: number;
  min: number;
  max: number;
  mean: number;
  successRate: number; // Percentage still having money at this year
}

export interface EnhancedSimulationResult {
  yearlyPercentiles: YearlyPercentileData[];
  finalPercentiles: {
    p5: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
    p95: number;
  };
  successRate: number;
  medianYearsLasted: number;
  averageYearsLasted: number;
  medianFinalValue: number;
  averageFinalValue: number;
  worstCase: number;
  bestCase: number;
  allSimulations: SingleSimulationData[];
}

export interface SingleSimulationData {
  id: number;
  yearlyValues: number[];
  finalValue: number;
  success: boolean;
  yearsLasted: number;
}

export interface EnhancedSimulationOptions {
  initialCapital: number;
  annualWithdrawal: number;
  startAge: number;
  years: number;
  bucketWeights: [number, number, number];
  customBuckets?: BucketConfig[];
  inflationEnabled?: boolean;
  inflationRate?: number;
  twoPhaseWithdrawal?: TwoPhaseWithdrawal;
  numSimulations?: number;
}

function boxMullerTransform(): number {
  const u1 = Math.random();
  const u2 = Math.random();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function generateReturn(expectedReturn: number, volatility: number): number {
  const z = boxMullerTransform();
  return expectedReturn + volatility * z;
}

export function runEnhancedMonteCarlo(
  options: EnhancedSimulationOptions
): EnhancedSimulationResult {
  const {
    initialCapital,
    annualWithdrawal,
    startAge,
    years,
    bucketWeights,
    customBuckets = DEFAULT_BUCKET_CONFIGS,
    inflationEnabled = true,
    inflationRate = 0.02,
    twoPhaseWithdrawal,
    numSimulations = 1000,
  } = options;
  
  // Normalize weights
  const totalWeight = bucketWeights[0] + bucketWeights[1] + bucketWeights[2];
  const weights = bucketWeights.map(w => w / totalWeight);
  
  // Store all simulation data
  const allSimulations: SingleSimulationData[] = [];
  const yearlyValues: number[][] = []; // yearlyValues[year][simulation]
  const yearlySuccess: boolean[][] = []; // Track if simulation still has money
  
  // Initialize arrays
  for (let i = 0; i < years; i++) {
    yearlyValues.push([]);
    yearlySuccess.push([]);
  }
  
  for (let sim = 0; sim < numSimulations; sim++) {
    let bucket1 = initialCapital * weights[0];
    let bucket2 = initialCapital * weights[1];
    let bucket3 = initialCapital * weights[2];
    
    let baseWithdrawal = twoPhaseWithdrawal?.enabled 
      ? twoPhaseWithdrawal.phase1Withdrawal 
      : annualWithdrawal;
    let currentWithdrawal = baseWithdrawal;
    let success = true;
    let yearsLasted = years;
    const simYearlyValues: number[] = [];
    
    for (let i = 0; i < years; i++) {
      const year = i + 1;
      const age = startAge + year;
      
      // Check for two-phase transition
      if (twoPhaseWithdrawal?.enabled && age === twoPhaseWithdrawal.transitionAge) {
        if (inflationEnabled && i > 0) {
          const yearsElapsed = age - startAge - 1;
          baseWithdrawal = twoPhaseWithdrawal.phase2Withdrawal * Math.pow(1 + inflationRate, yearsElapsed);
          currentWithdrawal = baseWithdrawal;
        } else {
          baseWithdrawal = twoPhaseWithdrawal.phase2Withdrawal;
          currentWithdrawal = baseWithdrawal;
        }
      } else if (i > 0 && inflationEnabled) {
        currentWithdrawal *= (1 + inflationRate);
      }
      
      // Generate returns
      const return1 = generateReturn(customBuckets[0].expectedReturn, customBuckets[0].volatility);
      const return2 = generateReturn(customBuckets[1].expectedReturn, customBuckets[1].volatility);
      const return3 = generateReturn(customBuckets[2].expectedReturn, customBuckets[2].volatility);
      
      // Apply returns
      bucket1 = Math.max(0, bucket1 * (1 + return1));
      bucket2 = Math.max(0, bucket2 * (1 + return2));
      bucket3 = Math.max(0, bucket3 * (1 + return3));
      
      // Withdrawal
      const totalBefore = bucket1 + bucket2 + bucket3;
      
      if (bucket1 >= currentWithdrawal) {
        bucket1 -= currentWithdrawal;
      } else if (bucket1 + bucket2 >= currentWithdrawal) {
        const remaining = currentWithdrawal - bucket1;
        bucket1 = 0;
        bucket2 -= remaining;
      } else if (totalBefore >= currentWithdrawal) {
        const remaining = currentWithdrawal - bucket1 - bucket2;
        bucket1 = 0;
        bucket2 = 0;
        bucket3 -= remaining;
      } else {
        bucket1 = 0;
        bucket2 = 0;
        bucket3 = 0;
        if (success) {
          success = false;
          yearsLasted = year;
        }
      }
      
      // Rebalance (simplified)
      const total = bucket1 + bucket2 + bucket3;
      if (total > currentWithdrawal * 2) {
        bucket1 = total * weights[0];
        bucket2 = total * weights[1];
        bucket3 = total * weights[2];
      }
      
      const yearEndValue = bucket1 + bucket2 + bucket3;
      simYearlyValues.push(yearEndValue);
      yearlyValues[i].push(yearEndValue);
      yearlySuccess[i].push(yearEndValue > 0);
    }
    
    const finalValue = bucket1 + bucket2 + bucket3;
    
    allSimulations.push({
      id: sim,
      yearlyValues: simYearlyValues,
      finalValue,
      success,
      yearsLasted,
    });
  }
  
  // Calculate percentiles
  const getPercentile = (arr: number[], p: number): number => {
    const sorted = [...arr].sort((a, b) => a - b);
    const index = Math.ceil(sorted.length * (p / 100)) - 1;
    return sorted[Math.max(0, index)];
  };
  
  const getMean = (arr: number[]): number => {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  };
  
  // Calculate yearly percentiles
  const yearlyPercentiles: YearlyPercentileData[] = yearlyValues.map((values, i) => {
    const sorted = [...values].sort((a, b) => a - b);
    const successCount = yearlySuccess[i].filter(s => s).length;
    
    return {
      year: i + 1,
      age: startAge + i + 1,
      p5: getPercentile(values, 5),
      p10: getPercentile(values, 10),
      p25: getPercentile(values, 25),
      p50: getPercentile(values, 50),
      p75: getPercentile(values, 75),
      p90: getPercentile(values, 90),
      p95: getPercentile(values, 95),
      min: sorted[0],
      max: sorted[sorted.length - 1],
      mean: Math.round(getMean(values)),
      successRate: (successCount / numSimulations) * 100,
    };
  });
  
  // Final value percentiles
  const finalValues = allSimulations.map(s => s.finalValue);
  const sortedFinalValues = [...finalValues].sort((a, b) => a - b);
  
  // Years lasted statistics
  const yearsLastedArr = allSimulations.map(s => s.yearsLasted);
  const sortedYearsLasted = [...yearsLastedArr].sort((a, b) => a - b);
  
  const successCount = allSimulations.filter(s => s.success).length;
  
  return {
    yearlyPercentiles,
    finalPercentiles: {
      p5: getPercentile(finalValues, 5),
      p10: getPercentile(finalValues, 10),
      p25: getPercentile(finalValues, 25),
      p50: getPercentile(finalValues, 50),
      p75: getPercentile(finalValues, 75),
      p90: getPercentile(finalValues, 90),
      p95: getPercentile(finalValues, 95),
    },
    successRate: (successCount / numSimulations) * 100,
    medianYearsLasted: sortedYearsLasted[Math.floor(sortedYearsLasted.length / 2)],
    averageYearsLasted: getMean(yearsLastedArr),
    medianFinalValue: getPercentile(finalValues, 50),
    averageFinalValue: Math.round(getMean(finalValues)),
    worstCase: sortedFinalValues[0],
    bestCase: sortedFinalValues[sortedFinalValues.length - 1],
    allSimulations,
  };
}

// Optimal bucket allocation finder
export interface OptimalAllocationResult {
  bestAllocation: [number, number, number];
  successRate: number;
  medianFinalValue: number;
  medianYearsLasted: number;
  allocationResults: AllocationTestResult[];
}

export interface AllocationTestResult {
  allocation: [number, number, number];
  successRate: number;
  medianFinalValue: number;
  medianYearsLasted: number;
}

export function findOptimalAllocation(
  options: Omit<EnhancedSimulationOptions, 'bucketWeights'>,
  optimizeFor: 'successRate' | 'finalValue' | 'yearsLasted' = 'successRate'
): OptimalAllocationResult {
  const allocationsToTest: [number, number, number][] = [];
  
  // Generate allocation combinations (step of 10%)
  for (let cash = 0; cash <= 40; cash += 10) {
    for (let bonds = 0; bonds <= 100 - cash; bonds += 10) {
      const stocks = 100 - cash - bonds;
      if (stocks >= 0) {
        allocationsToTest.push([cash, bonds, stocks]);
      }
    }
  }
  
  const allocationResults: AllocationTestResult[] = [];
  
  for (const allocation of allocationsToTest) {
    const result = runEnhancedMonteCarlo({
      ...options,
      bucketWeights: allocation,
      numSimulations: 500, // Fewer simulations for optimization
    });
    
    allocationResults.push({
      allocation,
      successRate: result.successRate,
      medianFinalValue: result.medianFinalValue,
      medianYearsLasted: result.medianYearsLasted,
    });
  }
  
  // Sort by optimization target
  let sortedResults: AllocationTestResult[];
  switch (optimizeFor) {
    case 'successRate':
      sortedResults = [...allocationResults].sort((a, b) => b.successRate - a.successRate);
      break;
    case 'finalValue':
      sortedResults = [...allocationResults].sort((a, b) => b.medianFinalValue - a.medianFinalValue);
      break;
    case 'yearsLasted':
      sortedResults = [...allocationResults].sort((a, b) => b.medianYearsLasted - a.medianYearsLasted);
      break;
  }
  
  const best = sortedResults[0];
  
  return {
    bestAllocation: best.allocation,
    successRate: best.successRate,
    medianFinalValue: best.medianFinalValue,
    medianYearsLasted: best.medianYearsLasted,
    allocationResults: sortedResults,
  };
}

// Find optimal withdrawal for given success rate target
export function findOptimalWithdrawal(
  options: Omit<EnhancedSimulationOptions, 'annualWithdrawal'>,
  targetSuccessRate = 95,
  minWithdrawal = 10000,
  maxWithdrawal = 100000
): { withdrawal: number; successRate: number; medianYearsLasted: number } {
  let low = minWithdrawal;
  let high = maxWithdrawal;
  let bestWithdrawal = low;
  let bestSuccessRate = 100;
  let bestYearsLasted = options.years;
  
  // Binary search for optimal withdrawal
  for (let i = 0; i < 12; i++) {
    const mid = Math.round((low + high) / 1000) * 1000;
    
    const result = runEnhancedMonteCarlo({
      ...options,
      annualWithdrawal: mid,
      numSimulations: 300,
    });
    
    if (result.successRate >= targetSuccessRate) {
      bestWithdrawal = mid;
      bestSuccessRate = result.successRate;
      bestYearsLasted = result.medianYearsLasted;
      low = mid;
    } else {
      high = mid;
    }
    
    if (high - low < 1000) break;
  }
  
  return {
    withdrawal: bestWithdrawal,
    successRate: bestSuccessRate,
    medianYearsLasted: bestYearsLasted,
  };
}