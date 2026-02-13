/**
 * Ansparphase (Accumulation Phase) Simulation
 * 
 * Ermöglicht die Simulation einer Ansparphase vor dem Ruhestand,
 * wobei keine Entnahmen stattfinden und regelmäßige Einzahlungen möglich sind.
 */

import { type BucketConfig, DEFAULT_BUCKET_CONFIGS } from "./retirement-calculator";

export interface AccumulationInput {
  initialCapital: number;
  monthlyContribution: number;
  yearsToRetirement: number;
  currentAge: number;
  bucketWeights: [number, number, number]; // [cash, bonds, stocks]
  customBuckets?: BucketConfig[];
}

export interface AccumulationYear {
  year: number;
  age: number;
  startValue: number;
  contributions: number;
  returns: {
    bucket1: number;
    bucket2: number;
    bucket3: number;
  };
  returnRates: {
    bucket1: number;
    bucket2: number;
    bucket3: number;
  };
  endValue: number;
  buckets: {
    bucket1: number;
    bucket2: number;
    bucket3: number;
  };
}

export interface AccumulationResult {
  years: AccumulationYear[];
  finalValue: number;
  totalContributions: number;
  totalReturns: number;
  percentiles?: {
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  };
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

export function runAccumulationSimulation(
  input: AccumulationInput
): AccumulationResult {
  const { 
    initialCapital, 
    monthlyContribution, 
    yearsToRetirement, 
    currentAge,
    bucketWeights,
    customBuckets = DEFAULT_BUCKET_CONFIGS 
  } = input;
  
  // Normalize weights
  const totalWeight = bucketWeights[0] + bucketWeights[1] + bucketWeights[2];
  const weights = bucketWeights.map(w => w / totalWeight);
  
  let bucket1 = initialCapital * weights[0];
  let bucket2 = initialCapital * weights[1];
  let bucket3 = initialCapital * weights[2];
  
  const yearlyContribution = monthlyContribution * 12;
  let totalContributions = initialCapital;
  
  const years: AccumulationYear[] = [];
  
  for (let i = 0; i < yearsToRetirement; i++) {
    const year = i + 1;
    const age = currentAge + year;
    const startValue = bucket1 + bucket2 + bucket3;
    
    // Generate returns
    const return1 = generateReturn(customBuckets[0].expectedReturn, customBuckets[0].volatility);
    const return2 = generateReturn(customBuckets[1].expectedReturn, customBuckets[1].volatility);
    const return3 = generateReturn(customBuckets[2].expectedReturn, customBuckets[2].volatility);
    
    // Apply returns
    bucket1 *= (1 + return1);
    bucket2 *= (1 + return2);
    bucket3 *= (1 + return3);
    
    // Add contributions (distributed according to weights)
    bucket1 += yearlyContribution * weights[0];
    bucket2 += yearlyContribution * weights[1];
    bucket3 += yearlyContribution * weights[2];
    totalContributions += yearlyContribution;
    
    // Rebalance annually
    const total = bucket1 + bucket2 + bucket3;
    bucket1 = total * weights[0];
    bucket2 = total * weights[1];
    bucket3 = total * weights[2];
    
    years.push({
      year,
      age,
      startValue: Math.round(startValue),
      contributions: yearlyContribution,
      returns: {
        bucket1: Math.round(bucket1 * return1 / (1 + return1)),
        bucket2: Math.round(bucket2 * return2 / (1 + return2)),
        bucket3: Math.round(bucket3 * return3 / (1 + return3)),
      },
      returnRates: {
        bucket1: return1,
        bucket2: return2,
        bucket3: return3,
      },
      endValue: Math.round(total),
      buckets: {
        bucket1: Math.round(bucket1),
        bucket2: Math.round(bucket2),
        bucket3: Math.round(bucket3),
      },
    });
  }
  
  const finalValue = bucket1 + bucket2 + bucket3;
  
  return {
    years,
    finalValue: Math.round(finalValue),
    totalContributions: Math.round(totalContributions),
    totalReturns: Math.round(finalValue - totalContributions),
  };
}

// Monte Carlo for accumulation phase
export interface AccumulationMonteCarloSummary {
  simulations: number;
  medianFinalValue: number;
  averageFinalValue: number;
  worstCase: number;
  bestCase: number;
  percentiles: {
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  };
  // Percentile data for each year (for charting)
  yearlyPercentiles: {
    year: number;
    age: number;
    p10: number;
    p25: number;
    p50: number;
    p75: number;
    p90: number;
  }[];
}

export function runAccumulationMonteCarlo(
  input: AccumulationInput,
  numSimulations = 1000
): AccumulationMonteCarloSummary {
  const finalValues: number[] = [];
  const yearlyValues: number[][] = []; // yearlyValues[year][simulation]
  
  // Initialize yearly values array
  for (let i = 0; i < input.yearsToRetirement; i++) {
    yearlyValues.push([]);
  }
  
  for (let sim = 0; sim < numSimulations; sim++) {
    const result = runAccumulationSimulation(input);
    finalValues.push(result.finalValue);
    
    // Store yearly values
    for (let i = 0; i < result.years.length; i++) {
      yearlyValues[i].push(result.years[i].endValue);
    }
  }
  
  // Sort for percentiles
  finalValues.sort((a, b) => a - b);
  
  const getPercentile = (arr: number[], p: number): number => {
    const sorted = [...arr].sort((a, b) => a - b);
    const index = Math.ceil(sorted.length * (p / 100)) - 1;
    return sorted[Math.max(0, index)];
  };
  
  // Calculate yearly percentiles
  const yearlyPercentiles = yearlyValues.map((values, i) => ({
    year: i + 1,
    age: input.currentAge + i + 1,
    p10: getPercentile(values, 10),
    p25: getPercentile(values, 25),
    p50: getPercentile(values, 50),
    p75: getPercentile(values, 75),
    p90: getPercentile(values, 90),
  }));
  
  return {
    simulations: numSimulations,
    medianFinalValue: getPercentile(finalValues, 50),
    averageFinalValue: Math.round(finalValues.reduce((a, b) => a + b, 0) / numSimulations),
    worstCase: finalValues[0],
    bestCase: finalValues[finalValues.length - 1],
    percentiles: {
      p10: getPercentile(finalValues, 10),
      p25: getPercentile(finalValues, 25),
      p50: getPercentile(finalValues, 50),
      p75: getPercentile(finalValues, 75),
      p90: getPercentile(finalValues, 90),
    },
    yearlyPercentiles,
  };
}