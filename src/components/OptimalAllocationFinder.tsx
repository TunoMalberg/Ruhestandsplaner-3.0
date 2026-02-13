"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  ZAxis,
} from "recharts";
import { formatCurrency, type BucketConfig, DEFAULT_BUCKET_CONFIGS } from "@/lib/retirement-calculator";
import { 
  findOptimalAllocation, 
  type OptimalAllocationResult,
  type AllocationTestResult 
} from "@/lib/enhanced-monte-carlo";

interface OptimalAllocationFinderProps {
  initialCapital: number;
  annualWithdrawal: number;
  startAge: number;
  years: number;
  onAllocationSelect?: (allocation: [number, number, number]) => void;
}

export function OptimalAllocationFinder({
  initialCapital,
  annualWithdrawal,
  startAge,
  years,
  onAllocationSelect,
}: OptimalAllocationFinderProps) {
  const [isCalculating, setIsCalculating] = useState(false);
  const [result, setResult] = useState<OptimalAllocationResult | null>(null);
  const [optimizeFor, setOptimizeFor] = useState<'successRate' | 'finalValue' | 'yearsLasted'>('successRate');
  const [selectedAllocation, setSelectedAllocation] = useState<AllocationTestResult | null>(null);

  const handleOptimize = useCallback(() => {
    setIsCalculating(true);
    
    setTimeout(() => {
      const optResult = findOptimalAllocation(
        {
          initialCapital,
          annualWithdrawal,
          startAge,
          years,
          customBuckets: DEFAULT_BUCKET_CONFIGS,
          inflationEnabled: true,
          inflationRate: 0.02,
          numSimulations: 500,
        },
        optimizeFor
      );
      
      setResult(optResult);
      setSelectedAllocation(optResult.allocationResults[0]);
      setIsCalculating(false);
    }, 2000);
  }, [initialCapital, annualWithdrawal, startAge, years, optimizeFor]);

  const handleSelectAllocation = (allocation: AllocationTestResult) => {
    setSelectedAllocation(allocation);
    if (onAllocationSelect) {
      onAllocationSelect(allocation.allocation);
    }
  };

  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
    return value.toString();
  };

  // Transform data for scatter chart (recharts doesn't support array indexing in dataKey)
  const chartData = result?.allocationResults.map((item) => ({
    ...item,
    stocksPercent: item.allocation[2],
    bondsPercent: item.allocation[1],
    cashPercent: item.allocation[0],
  })) ?? [];

  interface ChartDataItem extends AllocationTestResult {
    stocksPercent: number;
    bondsPercent: number;
    cashPercent: number;
  }

  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: Array<{ payload: ChartDataItem | AllocationTestResult }>;
  }) => {
    if (!active || !payload || payload.length === 0) return null;
    
    const d = payload[0].payload;
    
    return (
      <div className="bg-slate-900/95 border border-slate-700 rounded-lg p-3 shadow-xl backdrop-blur-sm text-xs">
        <p className="font-semibold text-slate-200 mb-2">
          {d.allocation[0]}% Cash / {d.allocation[1]}% Anleihen / {d.allocation[2]}% Aktien
        </p>
        <div className="space-y-1">
          <div className="flex justify-between gap-3">
            <span className="text-emerald-400">Erfolgsquote:</span>
            <span className="font-mono text-slate-300">{d.successRate.toFixed(1)}%</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-blue-400">Median Endwert:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.medianFinalValue)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-purple-400">Median Jahre:</span>
            <span className="font-mono text-slate-300">{d.medianYearsLasted.toFixed(1)}</span>
          </div>
        </div>
      </div>
    );
  };

  // Color scale based on success rate
  const getColor = (successRate: number) => {
    if (successRate >= 95) return '#22c55e';
    if (successRate >= 85) return '#84cc16';
    if (successRate >= 75) return '#eab308';
    if (successRate >= 60) return '#f97316';
    return '#ef4444';
  };

  return (
    <Card data-design-id="optimal-allocation-card" className="bg-gradient-to-br from-teal-950/50 to-emerald-950/50 border-teal-500/30">
      <CardHeader data-design-id="optimal-allocation-header">
        <CardTitle data-design-id="optimal-allocation-title" className="flex items-center gap-3 text-slate-100">
          <span data-design-id="optimal-allocation-icon" className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600">
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </span>
          Optimale Topfaufteilung finden
        </CardTitle>
        <CardDescription data-design-id="optimal-allocation-description" className="text-slate-400">
          Berechnet die beste Aufteilung für Ihr Szenario durch Testen aller Kombinationen
        </CardDescription>
      </CardHeader>
      
      <CardContent data-design-id="optimal-allocation-content" className="space-y-6">
        {/* Current Parameters Display */}
        <div data-design-id="current-params" className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <p className="text-xs text-slate-400">Kapital</p>
            <p className="font-semibold text-slate-200">{formatCurrency(initialCapital)}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <p className="text-xs text-slate-400">Entnahme/Jahr</p>
            <p className="font-semibold text-slate-200">{formatCurrency(annualWithdrawal)}</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <p className="text-xs text-slate-400">Startalter</p>
            <p className="font-semibold text-slate-200">{startAge} Jahre</p>
          </div>
          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <p className="text-xs text-slate-400">Planungshorizont</p>
            <p className="font-semibold text-slate-200">{years} Jahre</p>
          </div>
        </div>
        
        {/* Optimization Target */}
        <div data-design-id="optimization-target" className="space-y-3">
          <Label className="text-slate-300">Optimierungsziel</Label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setOptimizeFor('successRate')}
              data-design-id="optimize-success-rate"
              className={`p-3 rounded-lg text-center transition-all ${
                optimizeFor === 'successRate'
                  ? 'bg-emerald-600/40 border-2 border-emerald-400'
                  : 'bg-slate-800/50 border border-slate-600 hover:border-slate-500'
              }`}
            >
              <span className="text-sm font-medium text-slate-200">Erfolgsquote</span>
              <p className="text-xs text-slate-400 mt-1">Maximiere Wahrscheinlichkeit</p>
            </button>
            
            <button
              type="button"
              onClick={() => setOptimizeFor('finalValue')}
              data-design-id="optimize-final-value"
              className={`p-3 rounded-lg text-center transition-all ${
                optimizeFor === 'finalValue'
                  ? 'bg-blue-600/40 border-2 border-blue-400'
                  : 'bg-slate-800/50 border border-slate-600 hover:border-slate-500'
              }`}
            >
              <span className="text-sm font-medium text-slate-200">Endwert</span>
              <p className="text-xs text-slate-400 mt-1">Maximiere Vermögen</p>
            </button>
            
            <button
              type="button"
              onClick={() => setOptimizeFor('yearsLasted')}
              data-design-id="optimize-years-lasted"
              className={`p-3 rounded-lg text-center transition-all ${
                optimizeFor === 'yearsLasted'
                  ? 'bg-purple-600/40 border-2 border-purple-400'
                  : 'bg-slate-800/50 border border-slate-600 hover:border-slate-500'
              }`}
            >
              <span className="text-sm font-medium text-slate-200">Auszahlungsdauer</span>
              <p className="text-xs text-slate-400 mt-1">Maximiere Jahre</p>
            </button>
          </div>
        </div>
        
        <Button
          onClick={handleOptimize}
          disabled={isCalculating}
          data-design-id="optimize-button"
          className="w-full h-12 text-base font-semibold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 transition-all duration-300"
        >
          {isCalculating ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Optimiere... (teste ~35 Kombinationen)
            </span>
          ) : (
            "Optimale Aufteilung berechnen"
          )}
        </Button>
        
        {/* Results */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            data-design-id="optimization-results"
            className="space-y-6"
          >
            {/* Best Allocation */}
            <div data-design-id="best-allocation" className="p-4 rounded-xl bg-gradient-to-br from-emerald-900/30 to-teal-900/30 border border-emerald-500/30">
              <h4 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Optimale Aufteilung gefunden
              </h4>
              
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div data-design-id="optimal-cash" className="text-center p-3 rounded-lg bg-emerald-500/20">
                  <div className="w-8 h-8 rounded-full bg-emerald-500 mx-auto mb-2 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{result.bestAllocation[0]}%</span>
                  </div>
                  <p className="text-xs text-slate-300">Cash</p>
                </div>
                <div data-design-id="optimal-bonds" className="text-center p-3 rounded-lg bg-blue-500/20">
                  <div className="w-8 h-8 rounded-full bg-blue-500 mx-auto mb-2 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{result.bestAllocation[1]}%</span>
                  </div>
                  <p className="text-xs text-slate-300">Anleihen</p>
                </div>
                <div data-design-id="optimal-stocks" className="text-center p-3 rounded-lg bg-purple-500/20">
                  <div className="w-8 h-8 rounded-full bg-purple-500 mx-auto mb-2 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{result.bestAllocation[2]}%</span>
                  </div>
                  <p className="text-xs text-slate-300">Aktien</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="text-center">
                  <p className="text-xs text-slate-400">Erfolgsquote</p>
                  <p className={`font-bold ${result.successRate >= 90 ? 'text-emerald-400' : result.successRate >= 75 ? 'text-amber-400' : 'text-rose-400'}`}>
                    {result.successRate.toFixed(1)}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-400">Median Endwert</p>
                  <p className="font-bold text-blue-400">{formatCurrency(result.medianFinalValue)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-400">Median Jahre</p>
                  <p className="font-bold text-purple-400">{result.medianYearsLasted.toFixed(1)}</p>
                </div>
              </div>
              
              {onAllocationSelect && (
                <Button
                  onClick={() => onAllocationSelect(result.bestAllocation)}
                  className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500"
                  data-design-id="apply-optimal-allocation"
                >
                  Diese Aufteilung übernehmen
                </Button>
              )}
            </div>
            
            {/* Scatter Plot of all allocations */}
            <div data-design-id="allocation-scatter-chart" className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-200">Alle getesteten Aufteilungen</h4>
              <p className="text-xs text-slate-400">
                Klicken Sie auf einen Punkt, um die Details zu sehen. Farbe = Erfolgsquote.
              </p>
              
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                    <XAxis 
                      type="number" 
                      dataKey="stocksPercent" 
                      name="Aktien %" 
                      stroke="#94a3b8"
                      fontSize={12}
                      domain={[0, 100]}
                      label={{ value: 'Aktien %', position: 'bottom', fill: '#94a3b8', fontSize: 12, offset: -5 }}
                    />
                    <YAxis 
                      type="number" 
                      dataKey="successRate" 
                      name="Erfolgsquote %" 
                      stroke="#94a3b8"
                      fontSize={12}
                      width={50}
                      domain={[0, 100]}
                      label={{ value: 'Erfolgsquote %', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
                    />
                    <ZAxis 
                      type="number" 
                      dataKey="medianFinalValue" 
                      range={[80, 250]} 
                      name="Endwert"
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Scatter 
                      data={chartData} 
                      cursor="pointer"
                    >
                      {chartData.map((entry, index) => (
                        <Cell 
                          key={`cell-${entry.allocation.join('-')}`} 
                          fill={getColor(entry.successRate)}
                          stroke={selectedAllocation?.allocation.join(',') === entry.allocation.join(',') ? '#fff' : 'transparent'}
                          strokeWidth={selectedAllocation?.allocation.join(',') === entry.allocation.join(',') ? 3 : 0}
                          onClick={() => handleSelectAllocation(entry)}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              
              <div className="flex justify-center gap-4 text-xs text-slate-400">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span>&gt;95%</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-lime-500" />
                  <span>85-95%</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <span>75-85%</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-orange-500" />
                  <span>60-75%</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <span>&lt;60%</span>
                </div>
              </div>
            </div>
            
            {/* Top 5 Allocations Table */}
            <div data-design-id="top-allocations-table" className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-200">Top 5 Aufteilungen</h4>
              <div className="rounded-lg border border-slate-700/50 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-800/80">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-slate-400">#</th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-slate-400">Aufteilung</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-slate-400">Erfolgsquote</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-slate-400">Endwert</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.allocationResults.slice(0, 5).map((item, index) => (
                      <tr 
                        key={index}
                        onClick={() => handleSelectAllocation(item)}
                        className={`cursor-pointer border-b border-slate-800 transition-colors ${
                          selectedAllocation?.allocation.join(',') === item.allocation.join(',')
                            ? 'bg-teal-900/30'
                            : 'hover:bg-slate-800/50'
                        }`}
                      >
                        <td className="px-4 py-2 text-slate-400">{index + 1}</td>
                        <td className="px-4 py-2">
                          <div className="flex items-center justify-center gap-2">
                            <span className="px-2 py-0.5 text-xs rounded bg-emerald-500/20 text-emerald-400">{item.allocation[0]}%</span>
                            <span className="px-2 py-0.5 text-xs rounded bg-blue-500/20 text-blue-400">{item.allocation[1]}%</span>
                            <span className="px-2 py-0.5 text-xs rounded bg-purple-500/20 text-purple-400">{item.allocation[2]}%</span>
                          </div>
                        </td>
                        <td className={`px-4 py-2 text-right font-mono ${
                          item.successRate >= 90 ? 'text-emerald-400' : 
                          item.successRate >= 75 ? 'text-amber-400' : 'text-rose-400'
                        }`}>
                          {item.successRate.toFixed(1)}%
                        </td>
                        <td className="px-4 py-2 text-right font-mono text-slate-300">
                          {formatCurrency(item.medianFinalValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}