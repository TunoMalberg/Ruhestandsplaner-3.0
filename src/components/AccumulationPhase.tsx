"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatCurrency, type BucketConfig, DEFAULT_BUCKET_CONFIGS } from "@/lib/retirement-calculator";
import { runAccumulationMonteCarlo, type AccumulationMonteCarloSummary } from "@/lib/accumulation-phase";

interface AccumulationPhaseProps {
  onComplete?: (result: AccumulationMonteCarloSummary) => void;
}

export function AccumulationPhase({ onComplete }: AccumulationPhaseProps) {
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<AccumulationMonteCarloSummary | null>(null);
  
  // Input state
  const [initialCapital, setInitialCapital] = useState(50000);
  const [monthlyContribution, setMonthlyContribution] = useState(1000);
  const [yearsToRetirement, setYearsToRetirement] = useState(20);
  const [currentAge, setCurrentAge] = useState(45);
  
  // Bucket weights for accumulation (typically more aggressive)
  const [cashWeight, setCashWeight] = useState(5);
  const [bondsWeight, setBondsWeight] = useState(20);
  const [stocksWeight, setStocksWeight] = useState(75);
  
  // Custom bucket returns
  const [cashReturn, setCashReturn] = useState(2);
  const [bondsReturn, setBondsReturn] = useState(4);
  const [stocksReturn, setStocksReturn] = useState(7);
  
  const handleCalculate = useCallback(() => {
    setIsCalculating(true);
    
    setTimeout(() => {
      const customBuckets: BucketConfig[] = [
        { name: "Liquidität", weight: cashWeight, expectedReturn: cashReturn / 100, volatility: 0.01, color: "#22c55e" },
        { name: "Anleihen", weight: bondsWeight, expectedReturn: bondsReturn / 100, volatility: 0.06, color: "#3b82f6" },
        { name: "Aktien", weight: stocksWeight, expectedReturn: stocksReturn / 100, volatility: 0.18, color: "#8b5cf6" },
      ];
      
      const mcResult = runAccumulationMonteCarlo({
        initialCapital,
        monthlyContribution,
        yearsToRetirement,
        currentAge,
        bucketWeights: [cashWeight, bondsWeight, stocksWeight],
        customBuckets,
      }, 1000);
      
      setResult(mcResult);
      setIsCalculating(false);
      
      if (onComplete) {
        onComplete(mcResult);
      }
    }, 500);
  }, [initialCapital, monthlyContribution, yearsToRetirement, currentAge, cashWeight, bondsWeight, stocksWeight, cashReturn, bondsReturn, stocksReturn, onComplete]);
  
  const totalWeight = cashWeight + bondsWeight + stocksWeight;
  const normalizedWeights = {
    cash: (cashWeight / totalWeight) * 100,
    bonds: (bondsWeight / totalWeight) * 100,
    stocks: (stocksWeight / totalWeight) * 100,
  };
  
  const totalContributions = initialCapital + (monthlyContribution * 12 * yearsToRetirement);

  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
    return value.toString();
  };

  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: Array<{ payload: { year: number; age: number; p10: number; p25: number; p50: number; p75: number; p90: number } }>;
  }) => {
    if (!active || !payload || payload.length === 0) return null;
    
    const d = payload[0].payload;
    
    return (
      <div className="bg-slate-900/95 border border-slate-700 rounded-lg p-3 shadow-xl backdrop-blur-sm text-xs">
        <p className="font-semibold text-slate-200 mb-2">Jahr {d.year} (Alter {d.age})</p>
        <div className="space-y-1">
          <div className="flex justify-between gap-3">
            <span className="text-rose-400">10%:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p10)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-amber-400">25%:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p25)}</span>
          </div>
          <div className="flex justify-between gap-3 font-semibold">
            <span className="text-emerald-400">50% (Median):</span>
            <span className="font-mono text-emerald-300">{formatCurrency(d.p50)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-sky-400">75%:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p75)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-indigo-400">90%:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p90)}</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card data-design-id="accumulation-phase-card" className="bg-gradient-to-br from-indigo-950/50 to-purple-950/50 border-indigo-500/30">
      <CardHeader data-design-id="accumulation-phase-header">
        <CardTitle data-design-id="accumulation-phase-title" className="flex items-center gap-3 text-slate-100">
          <span data-design-id="accumulation-phase-icon" className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600">
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </span>
          Ansparphase
        </CardTitle>
        <CardDescription data-design-id="accumulation-phase-description" className="text-slate-400">
          Simulieren Sie das Wachstum Ihres Vermögens vor dem Ruhestand
        </CardDescription>
      </CardHeader>
      
      <CardContent data-design-id="accumulation-phase-content" className="space-y-6">
        {/* Input Section */}
        <div data-design-id="accumulation-inputs" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-slate-300">Startkapital</Label>
              <span className="text-lg font-semibold text-indigo-400">{formatCurrency(initialCapital)}</span>
            </div>
            <Slider
              data-design-id="initial-capital-slider"
              min={0}
              max={500000}
              step={1000}
              value={[initialCapital]}
              onValueChange={(v) => setInitialCapital(v[0])}
              className="py-2"
            />
            <Input
              type="number"
              data-design-id="initial-capital-input"
              value={initialCapital}
              onChange={(e) => setInitialCapital(Number(e.target.value))}
              className="bg-slate-800/50 border-slate-600 text-slate-200"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-slate-300">Monatliche Sparrate</Label>
              <span className="text-lg font-semibold text-purple-400">{formatCurrency(monthlyContribution)}</span>
            </div>
            <Slider
              data-design-id="monthly-contribution-slider"
              min={0}
              max={5000}
              step={50}
              value={[monthlyContribution]}
              onValueChange={(v) => setMonthlyContribution(v[0])}
              className="py-2"
            />
            <Input
              type="number"
              data-design-id="monthly-contribution-input"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(Number(e.target.value))}
              className="bg-slate-800/50 border-slate-600 text-slate-200"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-slate-300">Aktuelles Alter</Label>
              <span className="text-lg font-semibold text-blue-400">{currentAge} Jahre</span>
            </div>
            <Slider
              data-design-id="current-age-slider"
              min={20}
              max={60}
              step={1}
              value={[currentAge]}
              onValueChange={(v) => setCurrentAge(v[0])}
              className="py-2"
            />
          </div>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label className="text-slate-300">Jahre bis Ruhestand</Label>
              <span className="text-lg font-semibold text-emerald-400">{yearsToRetirement} Jahre</span>
            </div>
            <Slider
              data-design-id="years-to-retirement-slider"
              min={2}
              max={40}
              step={1}
              value={[yearsToRetirement]}
              onValueChange={(v) => setYearsToRetirement(v[0])}
              className="py-2"
            />
            <p className="text-xs text-slate-500">Ruhestand mit {currentAge + yearsToRetirement} Jahren</p>
          </div>
        </div>
        
        <Separator className="bg-slate-700/50" />
        
        {/* Allocation Section */}
        <div data-design-id="accumulation-allocation" className="space-y-4">
          <h4 className="text-sm font-semibold text-slate-200">Anspar-Aufteilung (Töpfe)</h4>
          <p className="text-xs text-slate-400">
            In der Ansparphase empfiehlt sich typischerweise eine höhere Aktienquote für mehr Wachstum.
          </p>
          
          <div className="grid grid-cols-3 gap-3">
            <div data-design-id="cash-allocation" className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-emerald-400">Cash ({normalizedWeights.cash.toFixed(0)}%)</span>
              </div>
              <Input
                type="number"
                data-design-id="cash-weight-input"
                value={cashWeight}
                onChange={(e) => setCashWeight(Math.max(0, Number(e.target.value)))}
                className="h-8 text-sm bg-slate-900/50 border-slate-600 text-slate-200"
                min={0}
                max={100}
              />
            </div>
            
            <div data-design-id="bonds-allocation" className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-xs font-medium text-blue-400">Anleihen ({normalizedWeights.bonds.toFixed(0)}%)</span>
              </div>
              <Input
                type="number"
                data-design-id="bonds-weight-input"
                value={bondsWeight}
                onChange={(e) => setBondsWeight(Math.max(0, Number(e.target.value)))}
                className="h-8 text-sm bg-slate-900/50 border-slate-600 text-slate-200"
                min={0}
                max={100}
              />
            </div>
            
            <div data-design-id="stocks-allocation" className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/30">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 rounded-full bg-purple-500" />
                <span className="text-xs font-medium text-purple-400">Aktien ({normalizedWeights.stocks.toFixed(0)}%)</span>
              </div>
              <Input
                type="number"
                data-design-id="stocks-weight-input"
                value={stocksWeight}
                onChange={(e) => setStocksWeight(Math.max(0, Number(e.target.value)))}
                className="h-8 text-sm bg-slate-900/50 border-slate-600 text-slate-200"
                min={0}
                max={100}
              />
            </div>
          </div>
        </div>
        
        {/* Summary */}
        <div data-design-id="accumulation-summary" className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-700/30">
          <div className="text-center">
            <p className="text-xs text-slate-400">Gesamteinzahlungen</p>
            <p className="text-xl font-bold text-slate-200">{formatCurrency(totalContributions)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-400">Jährliche Sparrate</p>
            <p className="text-xl font-bold text-purple-400">{formatCurrency(monthlyContribution * 12)}</p>
          </div>
        </div>
        
        <Button
          onClick={handleCalculate}
          disabled={isCalculating}
          data-design-id="calculate-accumulation-button"
          className="w-full h-12 text-base font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 transition-all duration-300"
        >
          {isCalculating ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Berechne...
            </span>
          ) : (
            "Ansparphase simulieren"
          )}
        </Button>
        
        {/* Results */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            data-design-id="accumulation-results"
            className="space-y-6"
          >
            <Separator className="bg-slate-700/50" />
            
            <h4 className="text-sm font-semibold text-slate-200">Simulationsergebnis (1.000 Szenarien)</h4>
            
            <div data-design-id="accumulation-results-summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-center">
                <p className="text-xs text-slate-400">Median Endwert</p>
                <p className="text-lg font-bold text-emerald-400">{formatCurrency(result.medianFinalValue)}</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-center">
                <p className="text-xs text-slate-400">Durchschnitt</p>
                <p className="text-lg font-bold text-blue-400">{formatCurrency(result.averageFinalValue)}</p>
              </div>
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-center">
                <p className="text-xs text-slate-400">Worst Case (10%)</p>
                <p className="text-lg font-bold text-rose-400">{formatCurrency(result.percentiles.p10)}</p>
              </div>
              <div className="p-3 rounded-lg bg-purple-500/10 border border-purple-500/30 text-center">
                <p className="text-xs text-slate-400">Best Case (90%)</p>
                <p className="text-lg font-bold text-purple-400">{formatCurrency(result.percentiles.p90)}</p>
              </div>
            </div>
            
            {/* Percentile Chart */}
            <div data-design-id="accumulation-chart" className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.yearlyPercentiles} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="accGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis 
                    dataKey="age" 
                    stroke="#94a3b8"
                    fontSize={12}
                    tickLine={false}
                    label={{ value: 'Alter', position: 'bottom', fill: '#94a3b8', fontSize: 12, offset: -5 }}
                  />
                  <YAxis 
                    tickFormatter={formatYAxis}
                    stroke="#94a3b8"
                    fontSize={12}
                    tickLine={false}
                    width={60}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  
                  {/* Outer band */}
                  <Area type="monotone" dataKey="p90" stroke="none" fill="#6366f1" fillOpacity={0.1} />
                  <Area type="monotone" dataKey="p10" stroke="none" fill="#1e1b4b" fillOpacity={1} />
                  
                  {/* Inner band */}
                  <Area type="monotone" dataKey="p75" stroke="none" fill="#8b5cf6" fillOpacity={0.2} />
                  <Area type="monotone" dataKey="p25" stroke="none" fill="#1e1b4b" fillOpacity={1} />
                  
                  {/* Median */}
                  <Area type="monotone" dataKey="p50" stroke="#a855f7" strokeWidth={2} fill="none" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            <p className="text-xs text-slate-500 text-center">
              Erwartetes Kapital bei Rentenbeginn (Alter {currentAge + yearsToRetirement}): <strong className="text-emerald-400">{formatCurrency(result.medianFinalValue)}</strong>
            </p>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}