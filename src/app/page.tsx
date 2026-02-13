"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { InputForm } from "@/components/InputForm";
import { BucketChart } from "@/components/BucketChart";
import { BucketDetails } from "@/components/BucketDetails";
import { SimulationTimeline } from "@/components/SimulationTimeline";
import { YearlyResultsTable } from "@/components/YearlyResultsTable";
import { MonteCarloSummaryCard } from "@/components/MonteCarloSummary";
import { StrategyExplanation } from "@/components/StrategyExplanation";
import { OptimalResult } from "@/components/OptimalResult";
import { ExportActions } from "@/components/ExportActions";
import { UserMenu } from "@/components/UserMenu";
import { PercentileChart } from "@/components/PercentileChart";
import { HistoricalBacktest } from "@/components/HistoricalBacktest";
import { AccumulationPhase } from "@/components/AccumulationPhase";
import { OptimalAllocationFinder } from "@/components/OptimalAllocationFinder";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  calculateInitialAllocation, 
  type BucketAllocation,
  type BucketConfig,
  type RetirementInput,
  type TwoPhaseWithdrawal,
  type CalculationMode,
  DEFAULT_BUCKET_CONFIGS
} from "@/lib/retirement-calculator";
import { 
  runMonteCarloSimulation, 
  type SimulationResult,
  type MonteCarloSummary,
  type SimulationOptions
} from "@/lib/monte-carlo";
import {
  runEnhancedMonteCarlo,
  type EnhancedSimulationResult,
} from "@/lib/enhanced-monte-carlo";
import {
  runAllHistoricalSimulations,
  type HistoricalSimulationResult,
} from "@/lib/historical-data";

interface ExtendedInputData extends RetirementInput {
  customBuckets: BucketConfig[];
  inflationEnabled: boolean;
  inflationRate: number;
  avoidLossRealization: boolean;
  twoPhaseWithdrawal?: TwoPhaseWithdrawal;
  calculationMode: CalculationMode;
  targetSuccessRate?: number;
}

type MainTab = 'withdrawal' | 'accumulation' | 'optimize';

export default function Home() {
  const [mainTab, setMainTab] = useState<MainTab>('withdrawal');
  const [allocation, setAllocation] = useState<BucketAllocation | null>(null);
  const [simulation, setSimulation] = useState<SimulationResult | null>(null);
  const [summary, setSummary] = useState<MonteCarloSummary | null>(null);
  const [inputData, setInputData] = useState<ExtendedInputData | null>(null);
  const [customBuckets, setCustomBuckets] = useState<BucketConfig[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // Enhanced Monte Carlo results
  const [enhancedResults, setEnhancedResults] = useState<EnhancedSimulationResult | null>(null);
  
  // Historical backtest results
  const [historicalResults, setHistoricalResults] = useState<HistoricalSimulationResult[]>([]);

  const handleCalculate = useCallback((data: {
    capital: number;
    age: number;
    withdrawal: number;
    lifeExpectancy: number;
    customBuckets: BucketConfig[];
    inflationEnabled: boolean;
    inflationRate: number;
    avoidLossRealization: boolean;
    twoPhaseWithdrawal?: TwoPhaseWithdrawal;
    calculationMode: CalculationMode;
    targetSuccessRate?: number;
  }) => {
    setIsLoading(true);
    
    setTimeout(() => {
      const input: ExtendedInputData = {
        totalCapital: data.capital,
        age: data.age,
        annualWithdrawal: data.withdrawal,
        lifeExpectancy: data.lifeExpectancy,
        customBuckets: data.customBuckets,
        inflationEnabled: data.inflationEnabled,
        inflationRate: data.inflationRate,
        avoidLossRealization: data.avoidLossRealization,
        twoPhaseWithdrawal: data.twoPhaseWithdrawal,
        calculationMode: data.calculationMode,
        targetSuccessRate: data.targetSuccessRate,
      };
      
      setInputData(input);
      setCustomBuckets(data.customBuckets);
      
      const initialAllocation = calculateInitialAllocation(input, data.customBuckets);
      setAllocation(initialAllocation);
      
      const years = data.lifeExpectancy - data.age;
      const simulationOptions: SimulationOptions = {
        customBuckets: data.customBuckets,
        inflationEnabled: data.inflationEnabled,
        inflationRate: data.inflationRate,
        avoidLossRealization: data.avoidLossRealization,
        twoPhaseWithdrawal: data.twoPhaseWithdrawal,
      };
      
      // Run standard Monte Carlo
      const { summary: mcSummary, sampleSimulation } = runMonteCarloSimulation(
        initialAllocation,
        data.withdrawal,
        data.age,
        years,
        1000,
        simulationOptions
      );
      
      setSummary(mcSummary);
      setSimulation(sampleSimulation);
      
      // Run enhanced Monte Carlo for percentile data
      const bucketWeights: [number, number, number] = [
        data.customBuckets[0].weight,
        data.customBuckets[1].weight,
        data.customBuckets[2].weight,
      ];
      
      const enhanced = runEnhancedMonteCarlo({
        initialCapital: data.capital,
        annualWithdrawal: data.withdrawal,
        startAge: data.age,
        years,
        bucketWeights,
        customBuckets: data.customBuckets,
        inflationEnabled: data.inflationEnabled,
        inflationRate: data.inflationRate,
        twoPhaseWithdrawal: data.twoPhaseWithdrawal,
        numSimulations: 1000,
      });
      
      setEnhancedResults(enhanced);
      
      // Run historical backtests
      const historical = runAllHistoricalSimulations({
        initialCapital: data.capital,
        annualWithdrawal: data.withdrawal,
        startAge: data.age,
        years: Math.min(years, 30), // Limit to 30 years for historical
        bucketWeights,
        adjustForInflation: data.inflationEnabled,
      });
      
      setHistoricalResults(historical);
      setIsLoading(false);
    }, 800);
  }, []);

  const handleAllocationChange = useCallback((newAllocation: [number, number, number]) => {
    if (customBuckets && inputData) {
      const updatedBuckets = customBuckets.map((bucket, i) => ({
        ...bucket,
        weight: newAllocation[i],
      }));
      setCustomBuckets(updatedBuckets);
    }
  }, [customBuckets, inputData]);

  return (
    <div data-design-id="page-container" className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div data-design-id="background-effects" className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <header data-design-id="header" className="relative z-10 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div data-design-id="header-content" className="flex items-center justify-between">
            <div data-design-id="logo-section" className="flex items-center gap-4">
              <div data-design-id="logo-icon" className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-900/30">
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 data-design-id="site-title" className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                  Ruhestandsplaner Pro
                </h1>
                <p data-design-id="site-subtitle" className="text-sm text-slate-400">
                  3-Töpfe-Strategie mit Monte Carlo & historischem Backtesting
                </p>
              </div>
            </div>
            <div data-design-id="header-right" className="flex items-center gap-4">
              <div data-design-id="header-badges" className="hidden lg:flex items-center gap-2">
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  1.000 Simulationen
                </span>
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  55+ Jahre Historie
                </span>
              </div>
              <UserMenu />
            </div>
          </div>
        </div>
        
        {/* Main Navigation Tabs */}
        <div data-design-id="main-nav" className="container mx-auto px-4">
          <div className="flex gap-1 pb-0">
            <button
              type="button"
              onClick={() => setMainTab('withdrawal')}
              data-design-id="nav-withdrawal"
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all ${
                mainTab === 'withdrawal'
                  ? 'bg-slate-800 text-emerald-400 border-t border-x border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Entnahmephase
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMainTab('accumulation')}
              data-design-id="nav-accumulation"
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all ${
                mainTab === 'accumulation'
                  ? 'bg-slate-800 text-indigo-400 border-t border-x border-indigo-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                Ansparphase
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMainTab('optimize')}
              data-design-id="nav-optimize"
              className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all ${
                mainTab === 'optimize'
                  ? 'bg-slate-800 text-teal-400 border-t border-x border-teal-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Optimierung
              </span>
            </button>
          </div>
        </div>
      </header>

      <main data-design-id="main-content" className="relative z-10 container mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {/* WITHDRAWAL PHASE TAB */}
          {mainTab === 'withdrawal' && (
            <motion.div
              key="withdrawal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              data-design-id="withdrawal-phase"
              className="grid lg:grid-cols-3 gap-6"
            >
              <div data-design-id="sidebar" className="lg:col-span-1 space-y-6">
                <InputForm onCalculate={handleCalculate} isLoading={isLoading} />
                
                <AnimatePresence mode="wait">
                  {allocation && inputData && customBuckets && (
                    <motion.div
                      key="chart"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      data-design-id="chart-section"
                      className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm"
                    >
                      <h3 data-design-id="chart-title" className="text-lg font-semibold text-slate-100 mb-4 text-center">
                        Vermögensaufteilung
                      </h3>
                      <BucketChart allocation={allocation} customBuckets={customBuckets} />
                      
                      <div className="mt-4 space-y-2">
                        {inputData.inflationEnabled && (
                          <div data-design-id="inflation-indicator" className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                            <div className="flex items-center gap-2 text-amber-400 text-xs">
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                              </svg>
                              <span>Inflation: {(inputData.inflationRate * 100).toFixed(1)}% p.a.</span>
                            </div>
                          </div>
                        )}
                        
                        {inputData.twoPhaseWithdrawal?.enabled && (
                          <div data-design-id="two-phase-indicator" className="p-2 rounded-lg bg-orange-500/10 border border-orange-500/20">
                            <div className="flex items-center gap-2 text-orange-400 text-xs">
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span>Zwei-Phasen ab {inputData.twoPhaseWithdrawal.transitionAge}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div data-design-id="content-area" className="lg:col-span-2 space-y-6">
                <AnimatePresence mode="wait">
                  {!allocation ? (
                    <motion.div
                      key="intro"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <StrategyExplanation />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="results"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      {inputData && inputData.calculationMode !== 'standard' && (
                        <OptimalResult
                          calculationMode={inputData.calculationMode}
                          capital={inputData.totalCapital}
                          withdrawal={inputData.annualWithdrawal}
                          targetSuccessRate={inputData.targetSuccessRate}
                          actualSuccessRate={summary?.successRate}
                        />
                      )}

                      {summary && (
                        <MonteCarloSummaryCard summary={summary} />
                      )}

                      {simulation && summary && inputData && customBuckets && allocation && (
                        <ExportActions
                          simulation={simulation}
                          summary={summary}
                          allocation={allocation}
                          inputData={inputData}
                          customBuckets={customBuckets}
                        />
                      )}

                      {inputData && customBuckets && (
                        <BucketDetails 
                          allocation={allocation} 
                          annualWithdrawal={inputData.annualWithdrawal}
                          customBuckets={customBuckets}
                        />
                      )}

                      {simulation && customBuckets && inputData && (
                        <Tabs defaultValue="percentiles" data-design-id="results-tabs" className="w-full">
                          <TabsList data-design-id="results-tabs-list" className="grid w-full grid-cols-5 bg-slate-800/50 p-1 rounded-xl">
                            <TabsTrigger 
                              value="percentiles" 
                              data-design-id="percentiles-tab-trigger"
                              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white rounded-lg text-xs"
                            >
                              Szenarien
                            </TabsTrigger>
                            <TabsTrigger 
                              value="historical" 
                              data-design-id="historical-tab-trigger"
                              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white rounded-lg text-xs"
                            >
                              Historie
                            </TabsTrigger>
                            <TabsTrigger 
                              value="chart" 
                              data-design-id="chart-tab-trigger"
                              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white rounded-lg text-xs"
                            >
                              Beispiel
                            </TabsTrigger>
                            <TabsTrigger 
                              value="table" 
                              data-design-id="table-tab-trigger"
                              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white rounded-lg text-xs"
                            >
                              Details
                            </TabsTrigger>
                            <TabsTrigger 
                              value="info" 
                              data-design-id="info-tab-trigger"
                              className="data-[state=active]:bg-slate-700 data-[state=active]:text-white rounded-lg text-xs"
                            >
                              Info
                            </TabsTrigger>
                          </TabsList>
                          
                          <TabsContent value="percentiles" data-design-id="percentiles-tab-content" className="mt-4">
                            <div data-design-id="percentiles-card" className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
                              {enhancedResults && (
                                <PercentileChart 
                                  data={enhancedResults.yearlyPercentiles}
                                  title="Portfolio-Entwicklung (1.000 Szenarien)"
                                  showSuccessRate={true}
                                />
                              )}
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="historical" data-design-id="historical-tab-content" className="mt-4">
                            <div data-design-id="historical-card" className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
                              {historicalResults.length > 0 ? (
                                <HistoricalBacktest 
                                  results={historicalResults}
                                  years={(inputData.lifeExpectancy ?? 95) - inputData.age}
                                />
                              ) : (
                                <p className="text-slate-400 text-center py-8">
                                  Keine historischen Daten verfügbar für diesen Zeitraum.
                                </p>
                              )}
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="chart" data-design-id="chart-tab-content" className="mt-4">
                            <div data-design-id="timeline-card" className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
                              <h3 data-design-id="timeline-title" className="text-lg font-semibold text-slate-100 mb-4">
                                Beispiel-Simulation
                              </h3>
                              <p data-design-id="timeline-description" className="text-sm text-slate-400 mb-6">
                                Eine einzelne Monte Carlo Simulation mit zufälligen Renditen.
                              </p>
                              <SimulationTimeline simulation={simulation} customBuckets={customBuckets} />
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="table" data-design-id="table-tab-content" className="mt-4">
                            <div data-design-id="table-card" className="p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
                              <h3 data-design-id="table-title" className="text-lg font-semibold text-slate-100 mb-4">
                                Jahresdetails
                              </h3>
                              <YearlyResultsTable years={simulation.years} customBuckets={customBuckets} />
                            </div>
                          </TabsContent>
                          
                          <TabsContent value="info" data-design-id="info-tab-content" className="mt-4">
                            <StrategyExplanation />
                          </TabsContent>
                        </Tabs>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* ACCUMULATION PHASE TAB */}
          {mainTab === 'accumulation' && (
            <motion.div
              key="accumulation"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              data-design-id="accumulation-phase-container"
              className="max-w-4xl mx-auto"
            >
              <AccumulationPhase />
              
              <div data-design-id="accumulation-info" className="mt-6 p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
                <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
                  <svg className="h-5 w-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Über die Ansparphase
                </h3>
                <div className="prose prose-invert prose-sm max-w-none">
                  <p className="text-slate-400">
                    In der <strong className="text-indigo-400">Ansparphase</strong> bauen Sie Ihr Vermögen für den späteren Ruhestand auf. 
                    Im Gegensatz zur Entnahmephase finden hier keine Auszahlungen statt - stattdessen zahlen Sie regelmäßig ein.
                  </p>
                  <p className="text-slate-400 mt-3">
                    <strong className="text-slate-200">Typische Empfehlung für die Ansparphase:</strong>
                  </p>
                  <ul className="text-slate-400 mt-2 space-y-1">
                    <li>Höherer Aktienanteil (60-80%) für mehr Wachstum</li>
                    <li>Weniger Liquidität nötig (5-10%)</li>
                    <li>Längerer Anlagehorizont gleicht Schwankungen aus</li>
                    <li>Regelmäßiges Rebalancing alle 1-2 Jahre</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* OPTIMIZATION TAB */}
          {mainTab === 'optimize' && (
            <motion.div
              key="optimize"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              data-design-id="optimize-phase-container"
              className="max-w-4xl mx-auto"
            >
              <OptimalAllocationFinder
                initialCapital={inputData?.totalCapital ?? 500000}
                annualWithdrawal={inputData?.annualWithdrawal ?? 24000}
                startAge={inputData?.age ?? 65}
                years={(inputData?.lifeExpectancy ?? 95) - (inputData?.age ?? 65)}
                onAllocationSelect={handleAllocationChange}
              />
              
              <div data-design-id="optimization-info" className="mt-6 p-6 rounded-2xl bg-slate-900/60 border border-slate-700/50 backdrop-blur-sm">
                <h3 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2">
                  <svg className="h-5 w-5 text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Über die Optimierung
                </h3>
                <div className="prose prose-invert prose-sm max-w-none">
                  <p className="text-slate-400">
                    Die <strong className="text-teal-400">Optimierung</strong> testet systematisch verschiedene Topf-Aufteilungen, 
                    um die beste Kombination für Ihre spezifische Situation zu finden.
                  </p>
                  <p className="text-slate-400 mt-3">
                    <strong className="text-slate-200">Was wird optimiert:</strong>
                  </p>
                  <ul className="text-slate-400 mt-2 space-y-1">
                    <li><strong className="text-emerald-400">Erfolgsquote:</strong> Maximiert die Wahrscheinlichkeit, dass das Geld bis zum Lebensende reicht</li>
                    <li><strong className="text-blue-400">Endwert:</strong> Maximiert das erwartete Restvermögen am Ende</li>
                    <li><strong className="text-purple-400">Auszahlungsdauer:</strong> Maximiert die durchschnittliche Anzahl der Jahre mit Auszahlungen</li>
                  </ul>
                  <p className="text-slate-400 mt-3">
                    <em>Hinweis: Gehen Sie zuerst zur Entnahmephase und geben Sie Ihre Daten ein, um bessere Optimierungsergebnisse zu erhalten.</em>
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer data-design-id="footer" className="relative z-10 border-t border-slate-800/50 bg-slate-900/30 backdrop-blur-xl mt-12">
        <div className="container mx-auto px-4 py-6">
          <div data-design-id="footer-content" className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <p data-design-id="footer-disclaimer">
              <strong className="text-slate-400">Hinweis:</strong> Diese Berechnung dient nur zu Informationszwecken 
              und stellt keine Finanzberatung dar.
            </p>
            <p data-design-id="footer-credits">
              Basierend auf der Trinity-Studie, Harold Evenskys Bucket-Strategie & MSCI World Daten
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}