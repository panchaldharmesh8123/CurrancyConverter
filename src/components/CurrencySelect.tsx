import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Currency, CURRENCIES, POPULAR_CURRENCIES } from '../data/currencies';
import { CurrencyFlag } from './CurrencyFlag';
import { Search, ChevronDown, Check, X, Sparkles } from 'lucide-react';

interface CurrencySelectProps {
  label: string;
  value: string;
  onChange: (code: string) => void;
  otherCurrency?: string;
  disabled?: boolean;
}

export const CurrencySelect: React.FC<CurrencySelectProps> = ({
  label,
  value,
  onChange,
  otherCurrency,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'popular'>('all');

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Find currently selected currency object
  const currentCurrency = useMemo(() => {
    return CURRENCIES.find((c) => c.code === value) || {
      code: value,
      name: value,
      country: '',
      countryCode: 'us',
      symbol: '$',
    };
  }, [value]);

  // Filtered currencies based on search and tab
  const filteredCurrencies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = CURRENCIES;

    if (filterMode === 'popular' && !q) {
      list = CURRENCIES.filter((c) => POPULAR_CURRENCIES.includes(c.code));
    }

    if (!q) return list;

    return list.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [searchQuery, filterMode]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchQuery('');
      setFilterMode('all');
    }
  }, [isOpen]);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (code: string) => {
    onChange(code);
    setIsOpen(false);
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
        {label}
      </label>

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-750 border transition-all duration-150 text-left cursor-pointer group shadow-sm ${
          isOpen
            ? 'border-indigo-500 ring-2 ring-indigo-500/20 bg-slate-800'
            : 'border-slate-700/80 hover:border-slate-600'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <CurrencyFlag
            countryCode={currentCurrency.countryCode}
            currencyCode={currentCurrency.code}
            name={currentCurrency.country}
            size="md"
          />
          <div className="min-w-0 flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-slate-100 text-base tracking-wide font-mono">
                {currentCurrency.code}
              </span>
              <span className="text-xs px-1.5 py-0.5 rounded bg-slate-700/60 text-slate-300 font-mono">
                {currentCurrency.symbol}
              </span>
            </div>
            <span className="text-xs text-slate-400 truncate max-w-[130px] sm:max-w-[170px]">
              {currentCurrency.name}
            </span>
          </div>
        </div>

        <ChevronDown
          size={18}
          className={`text-slate-400 group-hover:text-slate-200 transition-transform duration-200 shrink-0 ${
            isOpen ? 'rotate-180 text-indigo-400' : ''
          }`}
        />
      </button>

      {/* Popover / Dropdown Menu */}
      {isOpen && (
        <div
          className="fixed inset-x-4 top-[15%] bottom-[15%] sm:absolute sm:inset-auto sm:top-full sm:left-0 sm:right-0 sm:mt-2 sm:max-h-[380px] sm:bottom-auto z-50 flex flex-col bg-slate-900/95 sm:bg-slate-900/98 backdrop-blur-xl border border-slate-700/90 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden animate-scale-in"
          role="listbox"
        >
          {/* Header & Search */}
          <div className="p-3 border-b border-slate-800 bg-slate-900/80 sticky top-0 z-10 space-y-2.5">
            <div className="flex items-center justify-between sm:hidden pb-1">
              <span className="text-sm font-semibold text-slate-200">Select Currency</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search by currency, country, or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800/90 text-sm text-slate-100 placeholder-slate-400 pl-9 pr-8 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Quick tabs: All vs Popular */}
            {!searchQuery && (
              <div className="flex items-center gap-1.5 pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`px-2.5 py-1 rounded-md transition-colors font-medium ${
                    filterMode === 'all'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  All ({CURRENCIES.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('popular')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors font-medium ${
                    filterMode === 'popular'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <Sparkles size={12} />
                  Popular
                </button>
              </div>
            )}
          </div>

          {/* List of currencies */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-1 sm:max-h-[260px] overscroll-contain"
          >
            {filteredCurrencies.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                <p>No currencies found matching &ldquo;{searchQuery}&rdquo;</p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-2 text-indigo-400 hover:underline text-xs"
                >
                  Clear search query
                </button>
              </div>
            ) : (
              filteredCurrencies.map((c) => {
                const isSelected = c.code === value;
                const isOther = c.code === otherCurrency;

                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelect(c.code)}
                    role="option"
                    aria-selected={isSelected}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-colors duration-100 group ${
                      isSelected
                        ? 'bg-indigo-600/20 text-white font-semibold'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CurrencyFlag
                        countryCode={c.countryCode}
                        currencyCode={c.code}
                        name={c.country}
                        size="md"
                      />
                      <div className="min-w-0 flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-slate-100">
                            {c.code}
                          </span>
                          <span className="text-xs text-slate-400 truncate max-w-[140px] sm:max-w-[190px]">
                            {c.name}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-500 truncate max-w-[180px]">
                          {c.country}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pl-2 shrink-0">
                      <span className="text-xs font-mono text-slate-400 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700/50">
                        {c.symbol}
                      </span>
                      {isSelected ? (
                        <Check size={16} className="text-indigo-400" />
                      ) : isOther ? (
                        <span className="text-[10px] text-slate-500 italic">swap</span>
                      ) : null}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
