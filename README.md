# WealthWise — Personal Investment Portfolio Planner

An interactive React + Vite wealth-management dashboard built for planning and evaluating a **₹5,00,000** personal investment portfolio across deposits, bonds, mutual funds, shares, gold, and separate insurance protection.

> **Illustrative Use Only:** All initial allocations, annual return assumptions, risk scores (1–10), and projections are hypothetical academic assumptions — not live market quotations, guaranteed returns, or personalized financial advice.

## Features

- **Dashboard:** Editorial budget hero card with an inline **editable Total Available Capital** field (`₹5,00,000` default — Save/Cancel, validation, preserves existing allocations), live allocation progress bar, Investment Overview doughnut chart & breakdown, Portfolio Insights (risk profile, weighted return, 1-year value, horizon), category bar chart, 5-year growth preview, and recent changes.
- **Investment Planner:** Editable allocations for six financial asset categories totaling ₹5,00,000, instant budget validation (blocks negatives and flags over-budget portfolios), quick sliders, Save/Reset, CSV export, print-friendly summary, and a **separate Insurance & Financial Protection** budget card.
- **Risk & Return:** Conservative, Moderate, and Optimistic scenario presets (including negative returns for market-linked assets in adverse scenarios), editable per-category return rates, unallocated cash rate control, Risk vs. Return scatter chart, product comparison table, and liquidity access comparison.
- **Future Projection:** 1, 3, 5, and 10-year annual compounding projections per category, multi-scenario comparison line chart, and optional recurring monthly contributions.
- **Financial Goals:** Add, edit, and delete goals with progress bars, horizon alignment checks, and double-counting protection against available capital.
- **Persistence & Export:** Automatic `localStorage` persistence, Excel-friendly UTF-8 CSV download (preserving `₹`), and a clean A4 `@media print` / Save-as-PDF summary.

## Tech Stack

- **React 19** + **Vite**
- **Recharts** for interactive charts
- **Lucide React** for icons
- Vanilla CSS design system with responsive desktop/tablet/mobile layouts and print styles
- Browser `localStorage` (no backend, database, paid APIs, or login required)

## Run Locally on Windows (VS Code)

1. Open this project folder (`mgt_da1`) in **Visual Studio Code**.
2. Open the integrated terminal (**Terminal → New Terminal** or `` Ctrl+` ``).
3. Install dependencies (first time only):
   ```powershell
   npm install
   ```
4. Start the development server:
   ```powershell
   npm run dev
   ```
5. Open the local URL printed in the terminal (usually `http://localhost:5173`).

### Other Useful Commands

```powershell
# Create a production build in dist/
npm run build

# Preview the production build locally
npm run preview
```

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx
    ├── data/
    │   └── defaults.js          # Sample ₹5L portfolio, scenarios, goals, official sources
    ├── utils/
    │   ├── format.js            # Indian currency (₹5,00,000) & percent formatters
    │   ├── calculations.js      # Weighted return, risk score, compounding, validation
    │   └── export.js            # UTF-8 CSV report generator
    └── components/
        ├── Sidebar.jsx
        ├── SummaryCard.jsx
        ├── Toast.jsx
        ├── SourcesModal.jsx
        ├── PrintSummary.jsx
        ├── Dashboard.jsx
        ├── InvestmentPlanner.jsx
        ├── RiskReturn.jsx
        ├── FutureProjection.jsx
        └── FinancialGoals.jsx
```

## Default Sample Allocation (₹5,00,000)

| Investment Category | Amount | Share |
|---|---:|---:|
| Savings / Liquid Reserve | ₹50,000 | 10% |
| Fixed Deposits | ₹1,00,000 | 20% |
| Government Securities / Bonds | ₹75,000 | 15% |
| Equity Mutual Funds | ₹1,50,000 | 30% |
| Direct Shares | ₹50,000 | 10% |
| Gold | ₹75,000 | 15% |
| **Total Invested** | **₹5,00,000** | **100%** |

*Insurance premiums (term life, health, and investment-linked policies) are tracked separately and excluded from investment returns unless explicitly funded from the ₹5,00,000 capital.*
