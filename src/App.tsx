import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ArrowRightLeft,
  RefreshCw,
  Clock,
  TrendingUp,
  Copy,
  Check,
  AlertCircle,
  Sun,
  Moon,
  DollarSign,
  ArrowUpRight,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import { CURRENCIES, CURRENCY_MAP, POPULAR_CURRENCIES, Currency } from './data/currencies';
import {
  fetchExchangeRates,
  formatDateTime,
  formatRelativeTime,
  ExchangeRateResponse,
} from './services/exchangeRateService';
import { CurrencySelect } from './components/CurrencySelect';
import { CurrencyFlag } from './components/CurrencyFlag';
import { ConversionTable } from './components/ConversionTable';

export function App() {
  // Converter States
  const [amount, setAmount] = useState<string>('1000');
  const [fromCurrency, setFromCurrency] = useState<string>('USD');
  const [toCurrency, setToCurrency] = useState<string>('EUR');

  // Rates State
  const [ratesData, setRatesData] = useState<ExchangeRateResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // UI States
  const [copied, setCopied] = useState<boolean>(false);
  const [swapRotating, setSwapRotating] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'convert' | 'table' | 'info'>('convert');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Fetch rates
  const loadRates = useCallback(async (base: string = fromCurrency, isManual: boolean = false) => {
    try {
      if (isManual) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      const data = await fetchExchangeRates(base);
      setRatesData(data);
    } catch (err) {
      console.error('Error fetching rates:', err);
      setError('Unable to fetch latest exchange rates. Please check your network connection.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [fromCurrency]);

  // Initial load
  useEffect(() => {
    loadRates(fromCurrency);
  }, [fromCurrency, loadRates]);

  // Handle currency swap with animation
  const handleSwap = () => {
    setSwapRotating(true);
    setTimeout(() => setSwapRotating(false), 400);

    const prevFrom = fromCurrency;
    const prevTo = toCurrency;
    setFromCurrency(prevTo);
    setToCurrency(prevFrom);
  };

  // Safe parse numeric amount
  const numericAmount = useMemo(() => {
    const parsed = parseFloat(amount.replace(/,/g, ''));
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }, [amount]);

  // Calculate live conversion rate
  const currentRate = useMemo(() => {
    if (!ratesData || !ratesData.rates) return 0;

    // If ratesData.base_code matches fromCurrency:
    if (ratesData.base_code === fromCurrency) {
      return ratesData.rates[toCurrency] || 0;
    }

    // Cross-rate calculation:
    // If rates are based on another currency (e.g., USD)
    const baseToFrom = ratesData.rates[fromCurrency];
    const baseToTarget = ratesData.rates[toCurrency];

    if (baseToFrom && baseToTarget) {
      return baseToTarget / baseToFrom;
    }

    return ratesData.rates[toCurrency] || 0;
  }, [ratesData, fromCurrency, toCurrency]);

  // Calculated converted result
  const convertedAmount = useMemo(() => {
    return numericAmount * currentRate;
  }, [numericAmount, currentRate]);

  // Formatted display values
  const formattedConverted = useMemo(() => {
    return new Intl.NumberFormat(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: currentRate < 0.01 ? 6 : 4,
    }).format(convertedAmount);
  }, [convertedAmount, currentRate]);

  const inverseRate = useMemo(() => {
    return currentRate > 0 ? 1 / currentRate : 0;
  }, [currentRate]);

  // Quick Amount Presets
  const handleQuickAdd = (addition: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + addition).toString());
  };

  const handleSetPreset = (val: number) => {
    setAmount(val.toString());
  };

  // Copy result to clipboard
  const handleCopy = () => {
    const textToCopy = `${amount} ${fromCurrency} = ${formattedConverted} ${toCurrency}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const fromCurrObj = CURRENCY_MAP[fromCurrency] || CURRENCIES[0];
  const toCurrObj = CURRENCY_MAP[toCurrency] || CURRENCIES[1];

  return (
    <div className={`${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-800'} min-h-screen transition-colors duration-200 flex flex-col font-sans selection:bg-indigo-500 selection:text-white`}>
      {/* Background Glow Accents */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
      </div>

      {/* Navigation Header */}
      <header className="w-full border-b border-slate-800/80 bg-slate-900/60 dark:bg-slate-950/70 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 py-3.5">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
              <DollarSign size={22} className="stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                  Currency<span className="text-indigo-400">X</span>
                </h1>
                <span className="text-[10px] font-semibold tracking-wide uppercase px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Live Rates
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Real-time global currency converter with 160+ currencies
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Manual Refresh */}
            <button
              type="button"
              onClick={() => loadRates(fromCurrency, true)}
              disabled={isRefreshing}
              title="Refresh live exchange rates"
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl border border-slate-700/80 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-all text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? 'animate-spin text-indigo-400' : ''}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {/* Dark/Light mode toggle */}
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-700/80 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-colors cursor-pointer"
              title="Toggle theme"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col justify-start">
        {/* Error Notification */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 flex items-start gap-3 animate-fade-in text-sm">
            <AlertCircle size={20} className="shrink-0 text-red-400 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Connection issue</p>
              <p className="text-xs text-red-200/80 mt-0.5">{error}</p>
            </div>
            <button
              onClick={() => loadRates(fromCurrency, true)}
              className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-xs font-semibold rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Hero Converter Card */}
        <div className="relative rounded-3xl bg-slate-900/90 dark:bg-slate-900/80 backdrop-blur-2xl border border-slate-800 shadow-2xl shadow-indigo-950/20 p-5 sm:p-8">
          {/* Card Top: Quick Navigation Tabs */}
          <div className="flex items-center justify-between border-b border-slate-800/90 pb-4 mb-6">
            <div className="flex items-center gap-1.5 bg-slate-800/60 p-1 rounded-xl border border-slate-700/50">
              <button
                type="button"
                onClick={() => setActiveTab('convert')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'convert'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Converter
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('table')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'table'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Denominations
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('info')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'info'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Rate Details
              </button>
            </div>

            {/* Last Updated status badge */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400">
              <Clock size={13} className="text-slate-500" />
              <span>
                Updated:{' '}
                <strong className="text-slate-300 font-normal">
                  {ratesData ? formatDateTime(ratesData.time_last_update_utc) : 'Loading...'}
                </strong>
              </span>
            </div>
          </div>

          {/* MAIN CONVERTER SECTION */}
          {activeTab === 'convert' && (
            <div className="space-y-6">
              {/* Row 1: Amount Input and Preset Pills */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="amount-input" className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Amount to Convert
                  </label>
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setAmount('1')}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white border border-slate-700/60 transition-colors"
                    >
                      1
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetPreset(100)}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white border border-slate-700/60 transition-colors"
                    >
                      100
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetPreset(1000)}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white border border-slate-700/60 transition-colors"
                    >
                      1,000
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetPreset(5000)}
                      className="hidden sm:inline-block px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:bg-slate-750 hover:text-white border border-slate-700/60 transition-colors"
                    >
                      5,000
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmount('')}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 hover:text-rose-300 hover:bg-slate-750 border border-slate-700/60 transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="relative flex items-center">
                  <span className="absolute left-4 text-xl sm:text-2xl font-bold font-mono text-slate-400 select-none pointer-events-none">
                    {fromCurrObj.symbol}
                  </span>
                  <input
                    id="amount-input"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Enter amount..."
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-11 sm:pl-14 pr-20 py-3.5 sm:py-4 bg-slate-800/90 text-xl sm:text-3xl font-extrabold font-mono text-slate-100 rounded-2xl border border-slate-700/80 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-inner transition-all placeholder:text-slate-500"
                  />
                  <div className="absolute right-3.5 flex items-center gap-1.5">
                    <span className="text-xs font-bold font-mono px-2 py-1 rounded-lg bg-slate-700/70 text-slate-200">
                      {fromCurrency}
                    </span>
                  </div>
                </div>

                {/* Quick Add Increment Buttons */}
                <div className="flex items-center gap-2 mt-2.5 overflow-x-auto pb-1 text-xs">
                  <span className="text-slate-400 text-[11px] shrink-0 font-medium">Add:</span>
                  {[10, 50, 100, 500, 1000].map((inc) => (
                    <button
                      key={inc}
                      type="button"
                      onClick={() => handleQuickAdd(inc)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-indigo-600 hover:text-white text-slate-300 border border-slate-700/60 font-mono transition-colors text-xs shrink-0 cursor-pointer active:scale-95"
                    >
                      +{inc.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Row 2: Currency Dropdowns & Swap Button */}
              <div className="grid grid-cols-1 md:grid-cols-[1fr,auto,1fr] items-center gap-3 md:gap-4 relative">
                {/* From Selector */}
                <div className="w-full">
                  <CurrencySelect
                    label="From Currency"
                    value={fromCurrency}
                    onChange={(code) => setFromCurrency(code)}
                    otherCurrency={toCurrency}
                  />
                </div>

                {/* Swap Button */}
                <div className="flex justify-center -my-1 md:my-0 md:pt-6">
                  <button
                    type="button"
                    onClick={handleSwap}
                    title="Swap 'From' and 'To' currencies"
                    aria-label="Swap currencies"
                    className={`p-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 border border-indigo-400/40 transition-all duration-300 cursor-pointer active:scale-90 hover:scale-105 group ${
                      swapRotating ? 'rotate-180' : ''
                    }`}
                  >
                    <ArrowRightLeft
                      size={20}
                      className="transition-transform duration-300 group-hover:rotate-180"
                    />
                  </button>
                </div>

                {/* To Selector */}
                <div className="w-full">
                  <CurrencySelect
                    label="To Currency"
                    value={toCurrency}
                    onChange={(code) => setToCurrency(code)}
                    otherCurrency={fromCurrency}
                  />
                </div>
              </div>

              {/* Popular Quick Switches */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Popular destinations:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_CURRENCIES.filter((c) => c !== toCurrency).slice(0, 8).map((code) => {
                    const curr = CURRENCY_MAP[code];
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setToCurrency(code)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/70 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/60 text-xs font-mono transition-colors"
                      >
                        <CurrencyFlag
                          countryCode={curr?.countryCode || 'us'}
                          currencyCode={code}
                          size="sm"
                        />
                        <span>{code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* REAL-TIME CONVERSION RESULT DISPLAY */}
              <div className="mt-8 rounded-2xl p-5 sm:p-6 bg-gradient-to-br from-indigo-950/40 via-slate-900/90 to-purple-950/30 border border-indigo-500/20 shadow-xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                  {/* Left: Calculation */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-400 font-mono">
                      <span>
                        {numericAmount.toLocaleString()} {fromCurrency} =
                      </span>
                      {fromCurrObj && (
                        <span className="text-slate-500">
                          ({fromCurrObj.name})
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span className="text-3xl sm:text-5xl font-black tracking-tight text-white font-mono">
                        {isLoading ? (
                          <span className="inline-block animate-pulse text-slate-500">0.00</span>
                        ) : (
                          formattedConverted
                        )}
                      </span>
                      <span className="text-lg sm:text-2xl font-bold text-indigo-400 font-mono">
                        {toCurrency}
                      </span>
                    </div>

                    {toCurrObj && (
                      <p className="text-xs text-slate-400">
                        {toCurrObj.name} ({toCurrObj.country})
                      </p>
                    )}
                  </div>

                  {/* Right: Actions & Rate Badges */}
                  <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all shadow-xs cursor-pointer active:scale-95"
                      title="Copy conversion result to clipboard"
                    >
                      {copied ? (
                        <>
                          <Check size={14} className="text-emerald-400" />
                          <span className="text-emerald-300">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} className="text-slate-400" />
                          <span>Copy Result</span>
                        </>
                      )}
                    </button>

                    {/* Rate pill */}
                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-mono">
                        <TrendingUp size={12} />
                        <span>
                          1 {fromCurrency} = {currentRate ? currentRate.toFixed(4) : '...'} {toCurrency}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtext info */}
                <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono">
                      Inverse: 1 {toCurrency} = {inverseRate ? inverseRate.toFixed(4) : '...'} {fromCurrency}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-slate-400">
                    <Globe size={11} className="text-slate-400" />
                    <span>Real-time mid-market exchange rate</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DENOMINATIONS TAB */}
          {activeTab === 'table' && (
            <div className="animate-fade-in space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200">
                  Quick Conversion Chart ({fromCurrency} &harr; {toCurrency})
                </h3>
                <span className="text-xs text-indigo-400 font-mono">
                  Rate: 1 {fromCurrency} = {currentRate.toFixed(4)} {toCurrency}
                </span>
              </div>
              <ConversionTable
                fromCurrency={fromCurrObj}
                toCurrency={toCurrObj}
                rate={currentRate}
              />
            </div>
          )}

          {/* RATE DETAILS TAB */}
          {activeTab === 'info' && (
            <div className="animate-fade-in space-y-4 text-sm text-slate-300">
              <h3 className="text-base font-semibold text-white">Exchange Rate Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <p className="text-xs uppercase font-semibold text-slate-400">Base Currency</p>
                  <div className="flex items-center gap-2">
                    <CurrencyFlag countryCode={fromCurrObj.countryCode} currencyCode={fromCurrObj.code} size="md" />
                    <div>
                      <p className="font-bold font-mono text-white">{fromCurrObj.code}</p>
                      <p className="text-xs text-slate-400">{fromCurrObj.name}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-2">
                  <p className="text-xs uppercase font-semibold text-slate-400">Target Currency</p>
                  <div className="flex items-center gap-2">
                    <CurrencyFlag countryCode={toCurrObj.countryCode} currencyCode={toCurrObj.code} size="md" />
                    <div>
                      <p className="font-bold font-mono text-white">{toCurrObj.code}</p>
                      <p className="text-xs text-slate-400">{toCurrObj.name}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-1">
                  <p className="text-xs uppercase font-semibold text-slate-400">Direct Rate</p>
                  <p className="text-lg font-bold font-mono text-white">
                    1 {fromCurrency} = {currentRate.toFixed(6)} {toCurrency}
                  </p>
                  <p className="text-xs text-slate-400">Mid-market conversion benchmark</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-1">
                  <p className="text-xs uppercase font-semibold text-slate-400">Inverse Rate</p>
                  <p className="text-lg font-bold font-mono text-white">
                    1 {toCurrency} = {inverseRate.toFixed(6)} {fromCurrency}
                  </p>
                  <p className="text-xs text-slate-400">Opposite market conversion benchmark</p>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/60 space-y-1 sm:col-span-2">
                  <p className="text-xs uppercase font-semibold text-slate-400">API Synchronization</p>
                  <p className="text-xs text-slate-300">
                    Last Updated (UTC):{' '}
                    <strong className="text-white font-mono">
                      {ratesData?.time_last_update_utc || 'N/A'}
                    </strong>
                  </p>
                  <p className="text-xs text-slate-300">
                    Next Update Expected:{' '}
                    <strong className="text-white font-mono">
                      {ratesData?.time_next_update_utc || 'Within 24 hours'}
                    </strong>
                  </p>
                  <p className="text-xs text-slate-400 pt-1">
                    Data provided via ExchangeRate API with multi-endpoint failover and client-side memory caching.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Last Updated Display */}
        <div className="sm:hidden mt-4 text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
          <Clock size={12} className="text-slate-400" />
          <span>Last updated: {ratesData ? formatRelativeTime(ratesData.time_last_update_utc) : '...'}</span>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
              <Globe size={18} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">160+ Currencies</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Full coverage of global fiat currencies with country flags and instant search.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
              <TrendingUp size={18} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Real-Time Rates</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Official mid-market exchange rates refreshed with automatic caching &amp; fallbacks.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
              <ArrowRightLeft size={18} />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Instant Calculations</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Zero lag as you type, quick swap, copy to clipboard, and denomination tables.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/80 bg-slate-900/40 py-5 px-4 text-center text-xs text-slate-400 mt-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} CurrencyX. Built with React &amp; Tailwind CSS.</p>
          <p className="text-slate-400">
            Powered by{' '}
            <span className="text-slate-300 font-semibold">ExchangeRate API</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
