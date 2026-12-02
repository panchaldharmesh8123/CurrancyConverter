# CurrencyX — Real-Time Currency Converter

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Netlify-00C7B7?style=for-the-badge&logo=netlify&logoColor=white)](https://currencyx-converter.netlify.app)

🔗 **Live Website:** [https://currencyx-converter.netlify.app](https://currencyx-converter.netlify.app)

A modern, responsive Currency Converter web application built with **React**, **TypeScript**, and **Tailwind CSS**, powered by live rates from the **ExchangeRate API**.

---

## ✨ Features

- **Live Real-Time Rates**: Fetches mid-market live exchange rates from ExchangeRate API with automatic fallback endpoints and client-side memory/local caching.
- **160+ Currencies Supported**: Full catalog of global currencies with names, ISO currency codes, and national currency symbols.
- **Country Flags**: High-resolution country flag icons powered by FlagCDN with graceful fallback badges.
- **Searchable Currency Dropdowns**: Instant search filtering by currency code (`USD`, `EUR`, `INR`), currency name (`Dollar`, `Yen`), or country name (`Japan`, `Brazil`).
- **Quick Swap Button**: 1-click animated swap button to reverse "From" and "To" currencies and instantly recalculate conversions.
- **Instant Live Calculation**: Zero-lag real-time calculation as you type or adjust currencies, with formatted thousand separators.
- **Quick Preset Chips**: Fast amount presets (`1`, `100`, `1,000`, `5,000`) and quick addition increments (`+10`, `+50`, `+100`, `+500`, `+1,000`).
- **Last Updated Timestamps**: Displays the exact API synchronization time (UTC & localized) plus a manual refresh button.
- **Copy Result**: One-click button to copy formatted conversion result to clipboard with feedback toast.
- **Denominations Chart Tab**: Breakdown comparison chart for common denominations (1, 5, 10, 25, 50, 100, 500, 1000) for both direct and inverse rates.
- **Rate Details Tab**: Deep-dive into direct and inverse rates, mid-market benchmarks, and API sync schedules.
- **Mobile-Friendly & Responsive**: Tailored for all devices (mobile smartphones, tablets, desktops) with touch-friendly controls.
- **Dark & Light Mode**: Built-in sleek dark mode with subtle glowing gradients and toggleable light mode.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation & Running

1. Navigate to the project directory:
   ```bash
   cd C:\Users\dharm\.gemini\antigravity\scratch\currency-converter
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5175](http://localhost:5175) in your browser.

3. To build for production:
   ```bash
   npm run build
   ```

---

## 📂 Project Structure

```
currency-converter/
├── src/
│   ├── components/
│   │   ├── CurrencyFlag.tsx      # FlagCDN renderer with fallback badge
│   │   ├── CurrencySelect.tsx    # Searchable modal/dropdown with flags & popular tabs
│   │   └── ConversionTable.tsx   # Multi-denomination comparison chart
│   ├── data/
│   │   └── currencies.ts         # 166 ISO currencies with country codes & metadata
│   ├── services/
│   │   └── exchangeRateService.ts# API client, cache layer, and date formatters
│   ├── App.tsx                   # Main currency converter interface
│   ├── main.tsx                  # React entry point
│   ├── index.css                 # Tailwind directives & custom glassmorphism styles
│   └── vite-env.d.ts             # Vite TypeScript type declarations
├── index.html                    # Root HTML with Google Fonts
├── tailwind.config.js            # Tailwind configuration & animations
├── package.json
└── vite.config.ts
```
