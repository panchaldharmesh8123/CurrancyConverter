import React, { useState } from 'react';

interface CurrencyFlagProps {
  countryCode: string;
  currencyCode: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const CurrencyFlag: React.FC<CurrencyFlagProps> = ({
  countryCode,
  currencyCode,
  name,
  size = 'md',
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Size styling dimensions
  const sizeClasses = {
    sm: 'w-5 h-3.5 text-[9px]',
    md: 'w-7 h-5 text-[11px]',
    lg: 'w-9 h-6 text-[13px]',
  };

  const code = countryCode ? countryCode.toLowerCase() : 'us';

  if (hasError || !countryCode || countryCode === 'un') {
    return (
      <div
        className={`inline-flex items-center justify-center font-bold font-mono rounded overflow-hidden shadow-xs border border-white/20 bg-gradient-to-br from-indigo-500/20 to-purple-500/30 text-indigo-300 select-none shrink-0 ${sizeClasses[size]} ${className}`}
        title={name || currencyCode}
      >
        {currencyCode.slice(0, 2)}
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center rounded overflow-hidden shadow-xs border border-white/15 bg-slate-800/80 shrink-0 ${sizeClasses[size]} ${className}`}
      title={name || currencyCode}
    >
      <img
        src={`https://flagcdn.com/w40/${code}.png`}
        srcSet={`https://flagcdn.com/w80/${code}.png 2x`}
        alt={name || `${currencyCode} flag`}
        className={`w-full h-full object-cover transition-opacity duration-200 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
      />
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-slate-700/60 animate-pulse" />
      )}
    </div>
  );
};
