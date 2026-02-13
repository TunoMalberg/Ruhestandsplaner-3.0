"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
  ReferenceLine,
} from "recharts";
import {
  type HistoricalSimulationResult,
  calculateHistoricalSuccessRate,
} from "@/lib/historical-data";
import { formatCurrency } from "@/lib/retirement-calculator";

interface HistoricalBacktestProps {
  results: HistoricalSimulationResult[];
  years: number;
}

export function HistoricalBacktest({ results, years }: HistoricalBacktestProps) {
  const [selectedSimulation, setSelectedSimulation] = useState<HistoricalSimulationResult | null>(null);
  const [viewMode, setViewMode] = useState<'chart' | 'list'>('chart');
  
  const stats = useMemo(() => calculateHistoricalSuccessRate(results), [results]);
  
  const chartData = useMemo(() => {
    return results.map(r => ({
      startYear: r.startYear,
      endYear: r.endYear,
      finalValue: r.finalValue,
      success: r.success,
      yearsLasted: r.yearsLasted,
      label: `${r.startYear}-${r.endYear}`,
    })).sort((a, b) => a.startYear - b.startYear);
  }, [results]);
  
  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
    return value.toString();
  };

  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: Array<{ payload: typeof chartData[0] }>;
  }) => {
    if (!active || !payload || payload.length === 0) return null;
    
    const d = payload[0].payload;
    
    return (
      <div data-design-id="historical-tooltip" className="bg-slate-900/95 border border-slate-700 rounded-lg p-4 shadow-xl backdrop-blur-sm">
        <p className="text-sm font-semibold text-slate-200 mb-2">
          Zeitraum: {d.startYear} - {d.endYear}
        </p>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Endwert:</span>
            <span className={`font-mono ${d.success ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatCurrency(d.finalValue)}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-400">Status:</span>
            <span className={`font-mono ${d.success ? 'text-emerald-400' : 'text-rose-400'}`}>
              {d.success ? 'Erfolgreich' : `Erschöpft nach ${d.yearsLasted} Jahren`}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div data-design-id="historical-backtest-container" className="space-y-6">
      <div data-design-id="historical-header" className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h3 data-design-id="historical-title" className="text-lg font-semibold text-slate-100 flex items-center gap-2">
            <svg className="h-5 w-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Historische Analyse (Backtesting)
          </h3>
          <p data-design-id="historical-description" className="text-sm text-slate-400 mt-1">
            Simulation mit echten historischen Marktdaten (MSCI World, Euro-Anleihen, Euro-/Schilling-Zinsen)
          </p>
        </div>
        
        <div data-design-id="view-mode-toggle" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              viewMode === 'chart'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Chart
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              viewMode === 'list'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Liste
          </button>
        </div>
      </div>
      
      {/* Success Rate Summary */}
      <div data-design-id="historical-summary" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div data-design-id="success-rate-card" className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-1">Erfolgsquote</p>
          <p className={`text-2xl font-bold ${
            stats.successRate >= 90 ? 'text-emerald-400' : 
            stats.successRate >= 75 ? 'text-amber-400' : 'text-rose-400'
          }`}>
            {stats.successRate.toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {stats.successCount} von {stats.totalCount} Perioden
          </p>
        </div>
        
        <div data-design-id="median-value-card" className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-1">Median Endwert</p>
          <p className="text-2xl font-bold text-blue-400">
            {formatCurrency(stats.medianFinalValue)}
          </p>
        </div>
        
        <div data-design-id="worst-case-card" className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-1">Schlechteste Periode</p>
          <p className="text-lg font-bold text-rose-400">
            {stats.worstCase?.startYear}-{stats.worstCase?.endYear}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {formatCurrency(stats.worstCase?.finalValue ?? 0)}
          </p>
        </div>
        
        <div data-design-id="best-case-card" className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50">
          <p className="text-xs text-slate-400 mb-1">Beste Periode</p>
          <p className="text-lg font-bold text-emerald-400">
            {stats.bestCase?.startYear}-{stats.bestCase?.endYear}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {formatCurrency(stats.bestCase?.finalValue ?? 0)}
          </p>
        </div>
      </div>
      
      {viewMode === 'chart' ? (
        <div data-design-id="historical-chart" className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis 
                dataKey="startYear" 
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                interval={Math.floor(chartData.length / 10)}
                angle={-45}
                textAnchor="end"
                height={50}
              />
              <YAxis 
                tickFormatter={formatYAxis}
                stroke="#94a3b8"
                fontSize={12}
                tickLine={false}
                width={60}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="5 5" />
              <Bar 
                dataKey="finalValue" 
                radius={[2, 2, 0, 0]}
                onClick={(data) => {
                  const sim = results.find(r => r.startYear === data.startYear);
                  if (sim) setSelectedSimulation(sim);
                }}
                cursor="pointer"
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.success ? '#22c55e' : '#ef4444'}
                    fillOpacity={selectedSimulation?.startYear === entry.startYear ? 1 : 0.7}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div data-design-id="historical-list" className="max-h-[400px] overflow-y-auto rounded-lg border border-slate-700/50">
          <table className="w-full text-sm">
            <thead className="bg-slate-800/80 sticky top-0">
              <tr>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-400">Zeitraum</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-400">Endwert</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-slate-400">Status</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-400">Jahre</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((item, index) => (
                <tr 
                  key={item.startYear}
                  onClick={() => {
                    const sim = results.find(r => r.startYear === item.startYear);
                    if (sim) setSelectedSimulation(sim);
                  }}
                  className={`cursor-pointer border-b border-slate-800 transition-colors ${
                    selectedSimulation?.startYear === item.startYear 
                      ? 'bg-amber-900/30' 
                      : 'hover:bg-slate-800/50'
                  }`}
                >
                  <td className="px-4 py-2 text-slate-300 font-mono">{item.startYear}-{item.endYear}</td>
                  <td className={`px-4 py-2 text-right font-mono ${item.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatCurrency(item.finalValue)}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {item.success ? (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-emerald-500/20 text-emerald-400">
                        Erfolg
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 text-xs rounded-full bg-rose-500/20 text-rose-400">
                        Erschöpft
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right text-slate-400">{item.yearsLasted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {/* Selected Simulation Details */}
      <AnimatePresence>
        {selectedSimulation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            data-design-id="selected-simulation-details"
            className="p-4 rounded-xl bg-amber-900/20 border border-amber-500/30"
          >
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-semibold text-amber-400">
                Details: {selectedSimulation.startYear} - {selectedSimulation.endYear}
              </h4>
              <button
                type="button"
                onClick={() => setSelectedSimulation(null)}
                className="p-1 hover:bg-slate-800 rounded"
              >
                <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs mb-4">
              <div>
                <span className="text-slate-400">Endwert:</span>
                <p className={`font-mono font-semibold ${selectedSimulation.success ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {formatCurrency(selectedSimulation.finalValue)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Inflationsbereinigt:</span>
                <p className="font-mono font-semibold text-blue-400">
                  {formatCurrency(selectedSimulation.inflationAdjustedFinalValue)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Gesamt entnommen:</span>
                <p className="font-mono font-semibold text-purple-400">
                  {formatCurrency(selectedSimulation.totalWithdrawn)}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Jahre gedauert:</span>
                <p className="font-mono font-semibold text-slate-200">
                  {selectedSimulation.yearsLasted} / {years}
                </p>
              </div>
            </div>
            
            {/* Yearly breakdown mini chart */}
            <div data-design-id="yearly-breakdown" className="h-[150px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={selectedSimulation.years.map(y => ({
                    year: y.calendarYear,
                    value: y.portfolioValue,
                    stocks: y.actualReturns.stocks,
                  }))}
                  margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis 
                    dataKey="year" 
                    stroke="#94a3b8"
                    fontSize={9}
                    tickLine={false}
                    interval={Math.floor(selectedSimulation.years.length / 5)}
                  />
                  <YAxis 
                    tickFormatter={formatYAxis}
                    stroke="#94a3b8"
                    fontSize={9}
                    tickLine={false}
                    width={50}
                  />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(label) => `Jahr ${label}`}
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }}
                  />
                  <Bar dataKey="value" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <p data-design-id="historical-disclaimer" className="text-xs text-slate-500 italic">
        Hinweis: Historische Renditen sind keine Garantie für zukünftige Ergebnisse. 
        Die Daten umfassen MSCI World (Aktien), Euro-Anleihenindex (Anleihen) und 
        EZB-Leitzins/Schilling-Zinsen (Cash) von 1970-2024.
      </p>
    </div>
  );
}