import { ASSET_CATEGORIES, INITIAL_CAPITAL, SCENARIOS } from '../data/defaults.js';

/**
 * Safely parse a numeric allocation input. Rejects NaN, Infinity, and negatives.
 */
export function sanitizeAllocation(value) {
  if (value === '' || value === null || value === undefined) return 0;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num);
}

/**
 * Validate and parse a total budget input string (supports ₹, commas, and spaces).
 * Rejects empty strings, non-numeric input, zero, and negative values.
 */
export function parseBudgetInput(rawValue) {
  if (rawValue === null || rawValue === undefined) {
    return { valid: false, value: null, error: 'Please enter a budget amount.' };
  }
  const cleaned = String(rawValue).replace(/[₹,\s]/g, '').trim();
  if (cleaned === '') {
    return { valid: false, value: null, error: 'Budget amount cannot be empty.' };
  }
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return {
      valid: false,
      value: null,
      error: 'Enter a valid numeric amount in INR (e.g., 7,50,000).',
    };
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num)) {
    return { valid: false, value: null, error: 'Please enter a valid finite amount.' };
  }
  if (num < 0) {
    return { valid: false, value: null, error: 'Total budget cannot be negative.' };
  }
  if (num === 0) {
    return { valid: false, value: null, error: 'Total budget must be greater than ₹0.' };
  }
  if (num > 1000000000) {
    return { valid: false, value: null, error: 'Please enter a budget under ₹100 Cr.' };
  }
  return { valid: true, value: Math.round(num), error: null };
}

/**
 * Safely parse a return rate percentage (can be negative for adverse scenarios).
 */
export function sanitizeRate(value) {
  if (value === '' || value === null || value === undefined) return 0;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Math.max(-90, Math.min(100, Number(num.toFixed(2))));
}

/**
 * Compute insurance expense totals and available investable capital.
 * Insurance is strictly kept outside financial assets unless explicitly funded from capital.
 */
export function getInsuranceSummary(insurance, totalCapital = INITIAL_CAPITAL) {
  const termLife = Math.max(0, Number(insurance?.termLifePremium) || 0);
  const health = Math.max(0, Number(insurance?.healthPremium) || 0);
  const investmentLinked = Math.max(0, Number(insurance?.investmentLinkedPremium) || 0);
  const totalPremium = termLife + health + investmentLinked;
  const deductFromCapital = Boolean(insurance?.deductFromCapital);
  const deductedAmount = deductFromCapital ? Math.min(totalPremium, totalCapital) : 0;
  const excessOverCapital = deductFromCapital ? Math.max(0, totalPremium - totalCapital) : 0;
  const availableInvestableCapital = Math.max(0, totalCapital - deductedAmount);

  return {
    termLife,
    health,
    investmentLinked,
    totalPremium,
    deductFromCapital,
    deductedAmount,
    excessOverCapital,
    availableInvestableCapital,
  };
}

/**
 * Compute core portfolio metrics from current allocations, rates, and insurance rules.
 */
export function calculatePortfolioMetrics({
  totalCapital = INITIAL_CAPITAL,
  allocations,
  returnRates,
  unallocatedRate = 0,
  insurance,
}) {
  const insuranceSummary = getInsuranceSummary(insurance, totalCapital);
  const availableCapital = insuranceSummary.availableInvestableCapital;

  let totalAllocated = 0;
  let totalEstimatedOneYearAssets = 0;
  let weightedRiskNumerator = 0;

  const breakdown = ASSET_CATEGORIES.map((category) => {
    const amount = Math.max(0, Number(allocations?.[category.id]) || 0);
    const ratePercent = Number.isFinite(Number(returnRates?.[category.id]))
      ? Number(returnRates[category.id])
      : 0;
    const rateDecimal = ratePercent / 100;
    const percentage = availableCapital > 0 ? (amount / availableCapital) * 100 : 0;
    const estimatedOneYearValue = amount * (1 + rateDecimal);
    const estimatedGain = estimatedOneYearValue - amount;

    totalAllocated += amount;
    totalEstimatedOneYearAssets += estimatedOneYearValue;
    weightedRiskNumerator += amount * category.riskScore;

    return {
      ...category,
      amount,
      percentage,
      ratePercent,
      rateDecimal,
      estimatedOneYearValue,
      estimatedGain,
    };
  });

  const remainingBalance = availableCapital - totalAllocated;
  const isOverBudget = remainingBalance < 0;
  const unallocatedCash = Math.max(0, remainingBalance);
  const overBudgetAmount = isOverBudget ? Math.abs(remainingBalance) : 0;

  const safeUnallocatedRatePercent = Number.isFinite(Number(unallocatedRate))
    ? Number(unallocatedRate)
    : 0;
  const unallocatedRateDecimal = safeUnallocatedRatePercent / 100;
  const unallocatedOneYearValue = unallocatedCash * (1 + unallocatedRateDecimal);
  const unallocatedGain = unallocatedOneYearValue - unallocatedCash;

  const allocatedPercent =
    availableCapital > 0 ? (totalAllocated / availableCapital) * 100 : 0;

  // Total 1-year value across investable assets + unallocated cash (when not over-budget)
  const estimatedPortfolioValue = totalEstimatedOneYearAssets + unallocatedOneYearValue;
  const baseForReturn = isOverBudget ? totalAllocated : availableCapital;
  const estimatedGain = isOverBudget
    ? totalEstimatedOneYearAssets - totalAllocated
    : estimatedPortfolioValue - availableCapital;

  // Weighted return of allocated assets only (decimal -> percent)
  const weightedReturnAllocatedOnly =
    totalAllocated > 0
      ? breakdown.reduce(
          (sum, item) => sum + (item.amount / totalAllocated) * item.rateDecimal,
          0
        ) * 100
      : 0;

  // Weighted return across the entire available capital (including unallocated cash at explicit rate)
  const weightedAnnualReturn =
    baseForReturn > 0
      ? isOverBudget
        ? weightedReturnAllocatedOnly
        : (breakdown.reduce(
            (sum, item) => sum + (item.amount / availableCapital) * item.rateDecimal,
            0
          ) +
            (unallocatedCash / availableCapital) * unallocatedRateDecimal) *
          100
      : 0;

  // Portfolio illustrative risk score (weighted average of category scores 1–10)
  const portfolioRiskScore =
    totalAllocated > 0 ? weightedRiskNumerator / totalAllocated : 0;
  const riskMeta = getRiskLabelFromScore(portfolioRiskScore, totalAllocated);

  // Diversification score (simple concentration metric based on HHI)
  const hhi =
    totalAllocated > 0
      ? breakdown.reduce((sum, item) => {
          const share = item.amount / totalAllocated;
          return sum + share * share;
        }, 0)
      : 1;
  const activeCategories = breakdown.filter((b) => b.amount > 0).length;
  const diversificationLabel =
    totalAllocated === 0
      ? 'Not Invested'
      : activeCategories >= 5 && hhi <= 0.25
      ? 'Well Diversified'
      : activeCategories >= 3 && hhi <= 0.4
      ? 'Moderately Diversified'
      : 'Concentrated';

  return {
    totalCapital,
    availableCapital,
    insuranceSummary,
    breakdown,
    totalAllocated,
    remainingBalance,
    unallocatedCash,
    unallocatedRatePercent: safeUnallocatedRatePercent,
    unallocatedOneYearValue,
    unallocatedGain,
    allocatedPercent,
    isOverBudget,
    overBudgetAmount,
    estimatedPortfolioValue: isOverBudget ? totalEstimatedOneYearAssets : estimatedPortfolioValue,
    totalEstimatedOneYearAssets,
    estimatedGain,
    weightedAnnualReturn,
    weightedReturnAllocatedOnly,
    portfolioRiskScore,
    riskLabel: riskMeta.label,
    riskTone: riskMeta.tone,
    activeCategories,
    diversificationLabel,
    hhi,
  };
}

export function getRiskLabelFromScore(score, totalAllocated = 1) {
  if (totalAllocated <= 0) {
    return { label: 'None', tone: 'neutral' };
  }
  if (score <= 2.5) return { label: 'Low', tone: 'emerald' };
  if (score <= 5.2) return { label: 'Moderate', tone: 'amber' };
  if (score <= 7.5) return { label: 'High', tone: 'orange' };
  return { label: 'Very High', tone: 'red' };
}

/**
 * Project future value for each category individually using annual compounding:
 *   FV = P * (1 + r)^t
 * If optional annual contributions are enabled, distribute them proportionally
 * across active asset allocations (ordinary annuity compounded annually).
 */
export function calculateFutureProjection({
  metrics,
  ratesOverride = null,
  unallocatedRateOverride = null,
  years = 5,
  annualContribution = 0,
}) {
  const safeYears = Math.max(1, Math.min(30, Number(years) || 1));
  const safeAnnualContribution = Math.max(0, Number(annualContribution) || 0);
  const totalAllocated = metrics.totalAllocated;
  const unallocRate =
    unallocatedRateOverride !== null
      ? Number(unallocatedRateOverride) / 100
      : metrics.unallocatedRatePercent / 100;

  const series = [];
  for (let year = 0; year <= safeYears; year++) {
    let assetsValue = 0;
    let totalContributed = totalAllocated + (metrics.isOverBudget ? 0 : metrics.unallocatedCash);

    metrics.breakdown.forEach((item) => {
      const r =
        ratesOverride && ratesOverride[item.id] !== undefined
          ? Number(ratesOverride[item.id]) / 100
          : item.rateDecimal;
      const baseFV = item.amount * Math.pow(1 + r, year);
      let contributionFV = 0;

      if (safeAnnualContribution > 0 && year > 0 && totalAllocated > 0) {
        const share = item.amount / totalAllocated;
        const annualCatContrib = safeAnnualContribution * share;
        if (Math.abs(r) < 1e-9) {
          contributionFV = annualCatContrib * year;
        } else {
          contributionFV = annualCatContrib * ((Math.pow(1 + r, year) - 1) / r);
        }
      }

      assetsValue += baseFV + contributionFV;
    });

    const unallocatedFV =
      metrics.isOverBudget || metrics.unallocatedCash <= 0
        ? 0
        : metrics.unallocatedCash * Math.pow(1 + unallocRate, year);

    const contributionsSoFar = safeAnnualContribution * year;
    totalContributed += contributionsSoFar;
    const totalValue = assetsValue + unallocatedFV;

    series.push({
      year,
      label: year === 0 ? 'Now' : `Yr ${year}`,
      value: Math.round(totalValue),
      principal: Math.round(totalContributed),
      gain: Math.round(totalValue - totalContributed),
    });
  }

  const finalPoint = series[series.length - 1];
  const initialPoint = series[0];

  // Category-level final breakdown
  const categoryProjections = metrics.breakdown.map((item) => {
    const r =
      ratesOverride && ratesOverride[item.id] !== undefined
        ? Number(ratesOverride[item.id]) / 100
        : item.rateDecimal;
    const baseFV = item.amount * Math.pow(1 + r, safeYears);
    let contributionFV = 0;
    let totalCatContrib = 0;
    if (safeAnnualContribution > 0 && totalAllocated > 0) {
      const share = item.amount / totalAllocated;
      const annualCatContrib = safeAnnualContribution * share;
      totalCatContrib = annualCatContrib * safeYears;
      contributionFV =
        Math.abs(r) < 1e-9
          ? totalCatContrib
          : annualCatContrib * ((Math.pow(1 + r, safeYears) - 1) / r);
    }
    const finalValue = baseFV + contributionFV;
    return {
      ...item,
      usedRatePercent: r * 100,
      finalValue,
      contributed: item.amount + totalCatContrib,
      gain: finalValue - (item.amount + totalCatContrib),
    };
  });

  return {
    years: safeYears,
    series,
    categoryProjections,
    initialValue: initialPoint.value,
    totalInvested: finalPoint.principal,
    futureValue: finalPoint.value,
    estimatedGain: finalPoint.gain,
    effectiveCAGR:
      initialPoint.value > 0 && safeAnnualContribution === 0
        ? (Math.pow(finalPoint.value / initialPoint.value, 1 / safeYears) - 1) * 100
        : null,
  };
}

/**
 * Build combined multi-scenario projection series for charting Conservative, Moderate, Optimistic, and Current.
 */
export function buildScenarioComparisonSeries({
  metrics,
  years = 5,
  annualContribution = 0,
}) {
  const conservative = calculateFutureProjection({
    metrics,
    ratesOverride: SCENARIOS.conservative.rates,
    unallocatedRateOverride: SCENARIOS.conservative.unallocatedRate,
    years,
    annualContribution,
  });
  const moderate = calculateFutureProjection({
    metrics,
    ratesOverride: SCENARIOS.moderate.rates,
    unallocatedRateOverride: SCENARIOS.moderate.unallocatedRate,
    years,
    annualContribution,
  });
  const optimistic = calculateFutureProjection({
    metrics,
    ratesOverride: SCENARIOS.optimistic.rates,
    unallocatedRateOverride: SCENARIOS.optimistic.unallocatedRate,
    years,
    annualContribution,
  });
  const current = calculateFutureProjection({
    metrics,
    ratesOverride: null,
    years,
    annualContribution,
  });

  const combinedSeries = current.series.map((point, idx) => ({
    year: point.year,
    label: point.label,
    current: point.value,
    conservative: conservative.series[idx].value,
    moderate: moderate.series[idx].value,
    optimistic: optimistic.series[idx].value,
    principal: point.principal,
  }));

  return {
    combinedSeries,
    conservative,
    moderate,
    optimistic,
    current,
  };
}

/**
 * Evaluate horizon consistency for a financial goal.
 */
export function evaluateGoalHorizon(horizonYears, portfolioRiskScore) {
  const h = Number(horizonYears) || 0;
  if (h <= 0) {
    return { status: 'Enter Horizon', tone: 'neutral', note: 'Add target years to assess alignment.' };
  }
  if (h <= 2) {
    return portfolioRiskScore <= 4
      ? {
          status: 'Short-Term Aligned',
          tone: 'emerald',
          note: 'Best matched with liquid reserves, FDs, or low-duration options.',
        }
      : {
          status: 'Caution: High Volatility',
          tone: 'amber',
          note: 'Short horizons are vulnerable to market swings; favour stable reserves.',
        };
  }
  if (h <= 5) {
    return {
      status: 'Medium-Term Fit',
      tone: 'emerald',
      note: 'Suits a balanced mix of FDs, bonds, gold, and moderate equity.',
    };
  }
  return {
    status: 'Long-Term Fit',
    tone: 'emerald',
    note: 'Long horizon allows compounding and riding out market cycles.',
  };
}
