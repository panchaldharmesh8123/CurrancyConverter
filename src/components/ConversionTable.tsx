import React from 'react';
import { Currency } from '../data/currencies';
import { CurrencyFlag } from './CurrencyFlag';

interface ConversionTableProps {
  fromCurrency: Currency;
  toCurrency: Currency;
  rate: number;
}

const COMMON_AMOUNTS = [1, 5, 10, 25, 50, 100, 500, 1000];

export const ConversionTable: React.FC<ConversionTableProps> = ({
  fromCurrency,
  toCurrency,
  rate,
}) => {
  const formatNum = (val: number) => {
    return new Intl.NumberFormat(undefined, {
      maximumFractionDigits: val < 10 ? 4 : 2,
      minimumFractionDigits: 2,
    }).format(val);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
      {/* From -> To */}
      <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-700/50">
          <CurrencyFlag
            countryCode={fromCurrency.countryCode}
            currencyCode={fromCurrency.code}
            size="sm"
          />
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Convert {fromCurrency.code} to {toCurrency.code}
          </h4>
        </div>
        <div className="divide-y divide-slate-800/80 text-xs">
          {COMMON_AMOUNTS.map((amt) => (
            <div key={amt} className="py-1.5 flex justify-between items-center text-slate-300 font-mono">
              <span className="text-slate-400">
                {amt.toLocaleString()} {fromCurrency.code}
              </span>
              <span className="font-semibold text-slate-200">
                {formatNum(amt * rate)} {toCurrency.code}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* To -> From (Inverse) */}
      <div className="bg-slate-800/40 rounded-xl p-4 border border-slate-700/50">
        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-700/50">
          <CurrencyFlag
            countryCode={toCurrency.countryCode}
            currencyCode={toCurrency.code}
            size="sm"
          />
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Convert {toCurrency.code} to {fromCurrency.code}
          </h4>
        </div>
        <div className="divide-y divide-slate-800/80 text-xs">
          {COMMON_AMOUNTS.map((amt) => {
            const inverse = rate > 0 ? amt / rate : 0;
            return (
              <div key={amt} className="py-1.5 flex justify-between items-center text-slate-300 font-mono">
                <span className="text-slate-400">
                  {amt.toLocaleString()} {toCurrency.code}
                </span>
                <span className="font-semibold text-slate-200">
                  {formatNum(inverse)} {fromCurrency.code}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
