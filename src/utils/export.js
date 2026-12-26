import { formatINR } from './format';

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportPortfolioCSV({ metrics, scenarioLabel }) {
  const rows = [
    ['WealthWise - Personal Investment Portfolio Planner'],
    ['Report Date', new Date().toLocaleDateString('en-IN')],
    ['Scenario', scenarioLabel],
    ['Note', 'All return rates are illustrative academic assumptions, not guaranteed returns or live market data.'],
    [],
    [
      'Investment Category',
      'Allocated Amount (INR)',
      'Allocation %',
      'Assumed Annual Return (%)',
      'Estimated 1-Year Value (INR)',
      'Estimated 1-Year Gain/Loss (INR)',
      'Risk Level',
      'Liquidity',
    ],
  ];

  metrics.breakdown.forEach((item) => {
    rows.push([
      item.name,
      Math.round(item.amount),
      `${item.percentage.toFixed(2)}%`,
      `${item.ratePercent.toFixed(2)}%`,
      Math.round(item.estimatedOneYearValue),
      Math.round(item.estimatedGain),
      item.riskLevel,
      item.liquidity,
    ]);
  });

  if (metrics.unallocatedCash > 0) {
    rows.push([
      'Unallocated Cash Balance',
      Math.round(metrics.unallocatedCash),
      `${((metrics.unallocatedCash / Math.max(1, metrics.availableCapital)) * 100).toFixed(2)}%`,
      `${metrics.unallocatedRatePercent.toFixed(2)}%`,
      Math.round(metrics.unallocatedOneYearValue),
      Math.round(metrics.unallocatedGain),
      'Low',
      'Immediate',
    ]);
  }

  rows.push([]);
  rows.push(['Summary Metric', 'Value']);
  rows.push(['Total Available Capital', formatINR(metrics.totalCapital)]);
  rows.push([
    'Insurance Deducted from Capital',
    metrics.insuranceSummary.deductFromCapital
      ? formatINR(metrics.insuranceSummary.deductedAmount)
      : '₹0 (Tracked Separately)',
  ]);
  rows.push(['Investable Capital', formatINR(metrics.availableCapital)]);
  rows.push(['Total Allocated Amount', formatINR(metrics.totalAllocated)]);
  rows.push([
    'Portfolio Status',
    metrics.isOverBudget
      ? `Over Budget by ${formatINR(metrics.overBudgetAmount)}`
      : metrics.unallocatedCash > 0
      ? `Unallocated Balance: ${formatINR(metrics.unallocatedCash)}`
      : 'Fully Allocated (100%)',
  ]);
  rows.push([
    metrics.isOverBudget ? 'Over-Budget Excess' : 'Unallocated Balance',
    formatINR(Math.abs(metrics.remainingBalance)),
  ]);
  rows.push(['Weighted Expected Annual Return', `${metrics.weightedAnnualReturn.toFixed(2)}%`]);
  rows.push(['Estimated 1-Year Portfolio Value', formatINR(metrics.estimatedPortfolioValue)]);
  rows.push(['Estimated 1-Year Gain / Loss', formatINR(metrics.estimatedGain)]);
  rows.push(['Annual Insurance Budget (Non-Investment)', formatINR(metrics.insuranceSummary.totalPremium)]);

  const csvContent = rows
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n');

  // UTF-8 BOM ensures Excel renders ₹ symbol accurately on Windows
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `wealthwise-portfolio-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
