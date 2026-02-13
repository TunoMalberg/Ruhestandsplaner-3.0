"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts";
import type { YearlyPercentileData } from "@/lib/enhanced-monte-carlo";
import { formatCurrency } from "@/lib/retirement-calculator";

interface PercentileChartProps {
  data: YearlyPercentileData[];
  title?: string;
  showSuccessRate?: boolean;
}

export function PercentileChart({ 
  data, 
  title = "Portfolio-Entwicklung (Perzentile)",
  showSuccessRate = true 
}: PercentileChartProps) {
  const chartData = useMemo(() => {
    return data.map(d => ({
      ...d,
      // For area chart stacking, we need relative values
      p5_p10: d.p10 - d.p5,
      p10_p25: d.p25 - d.p10,
      p25_p50: d.p50 - d.p25,
      p50_p75: d.p75 - d.p50,
      p75_p90: d.p90 - d.p75,
      p90_p95: d.p95 - d.p90,
    }));
  }, [data]);

  const formatYAxis = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
    return value.toString();
  };

  const CustomTooltip = ({ active, payload, label }: { 
    active?: boolean; 
    payload?: Array<{ payload: YearlyPercentileData }>;
    label?: string;
  }) => {
    if (!active || !payload || payload.length === 0) return null;
    
    const d = payload[0].payload;
    
    return (
      <div data-design-id="percentile-tooltip" className="bg-slate-900/95 border border-slate-700 rounded-lg p-4 shadow-xl backdrop-blur-sm">
        <p className="text-sm font-semibold text-slate-200 mb-2">
          Jahr {d.year} (Alter {d.age})
        </p>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between gap-4">
            <span className="text-rose-400">5. Perzentil (Worst 5%):</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p5)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-orange-400">10. Perzentil:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p10)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-amber-400">25. Perzentil:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p25)}</span>
          </div>
          <div className="flex justify-between gap-4 font-semibold">
            <span className="text-emerald-400">50. Perzentil (Median):</span>
            <span className="font-mono text-emerald-300">{formatCurrency(d.p50)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-sky-400">75. Perzentil:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p75)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-blue-400">90. Perzentil:</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p90)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-indigo-400">95. Perzentil (Best 5%):</span>
            <span className="font-mono text-slate-300">{formatCurrency(d.p95)}</span>
          </div>
          {showSuccessRate && (
            <div className="flex justify-between gap-4 pt-2 border-t border-slate-700 mt-2">
              <span className="text-slate-400">Erfolgsquote:</span>
              <span className={`font-mono ${d.successRate >= 90 ? 'text-emerald-400' : d.successRate >= 75 ? 'text-amber-400' : 'text-rose-400'}`}>
                {d.successRate.toFixed(1)}%
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div data-design-id="percentile-chart-container" className="w-full">
      <h3 data-design-id="percentile-chart-title" className="text-lg font-semibold text-slate-100 mb-4">
        {title}
      </h3>
      <p data-design-id="percentile-chart-description" className="text-sm text-slate-400 mb-4">
        Bandbreite aller {chartData.length > 0 ? "1.000" : ""} Simulationen: Die dunklen Bereiche zeigen die wahrscheinlichsten Entwicklungen (25.-75. Perzentil),
        die hellen Bereiche zeigen extreme Szenarien (5.-95. Perzentil).
      </p>
      
      <div data-design-id="percentile-chart" className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="percentileGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#22c55e" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="medianGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0.2} />
              </linearGradient>
            </defs>
            
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
            
            <XAxis 
              dataKey="age" 
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#475569' }}
              label={{ value: 'Alter', position: 'bottom', fill: '#94a3b8', fontSize: 12, offset: -5 }}
            />
            
            <YAxis 
              tickFormatter={formatYAxis}
              stroke="#94a3b8"
              fontSize={12}
              tickLine={false}
              axisLine={{ stroke: '#475569' }}
              width={60}
            />
            
            <Tooltip content={<CustomTooltip />} />
            
            {/* Outer band: 5th to 95th percentile */}
            <Area
              type="monotone"
              dataKey="p95"
              stackId="1"
              stroke="none"
              fill="#6366f1"
              fillOpacity={0.1}
              name="95. Perzentil"
            />
            <Area
              type="monotone"
              dataKey="p5"
              stackId="2"
              stroke="none"
              fill="#1e1b4b"
              fillOpacity={1}
              name="5. Perzentil"
            />
            
            {/* Middle band: 10th to 90th percentile */}
            <Area
              type="monotone"
              dataKey="p90"
              stroke="none"
              fill="#3b82f6"
              fillOpacity={0.15}
              name="90. Perzentil"
            />
            <Area
              type="monotone"
              dataKey="p10"
              stroke="none"
              fill="#1e1b4b"
              fillOpacity={1}
              name="10. Perzentil"
            />
            
            {/* Inner band: 25th to 75th percentile */}
            <Area
              type="monotone"
              dataKey="p75"
              stroke="none"
              fill="#22c55e"
              fillOpacity={0.2}
              name="75. Perzentil"
            />
            <Area
              type="monotone"
              dataKey="p25"
              stroke="none"
              fill="#1e1b4b"
              fillOpacity={1}
              name="25. Perzentil"
            />
            
            {/* Median line */}
            <Area
              type="monotone"
              dataKey="p50"
              stroke="#10b981"
              strokeWidth={2}
              fill="none"
              name="Median (50.)"
            />
            
            <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="5 5" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <div data-design-id="percentile-legend" className="flex flex-wrap justify-center gap-4 mt-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500" />
          <span>Median (50%)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-emerald-500/30" />
          <span>25%-75%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-blue-500/20" />
          <span>10%-90%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-sm bg-indigo-500/15" />
          <span>5%-95%</span>
        </div>
      </div>
    </div>
  );
}