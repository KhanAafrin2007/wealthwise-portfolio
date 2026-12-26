export const INITIAL_CAPITAL = 500000;

export const STORAGE_KEY = 'wealthwise_portfolio_state_v1';

export const ASSET_CATEGORIES = [
  {
    id: 'savings',
    name: 'Savings / Liquid Reserve',
    shortName: 'Liquid Reserve',
    color: '#6F8B86',
    defaultAmount: 50000,
    riskLevel: 'Low',
    riskScore: 1,
    liquidity: 'Very High',
    liquidityTime: 'Instant to same day',
    liquidityNote: 'Savings accounts generally offer instant access via ATM, UPI, or NEFT/IMPS with minimal friction.',
    horizon: '0 – 1 year',
    purpose: 'Emergency reserve and immediate short-term cash needs.',
    advantage: 'Immediate accessibility and very low capital fluctuation.',
    limitation: 'Returns often lag inflation over longer holding periods.',
    nuance: 'Actual interest rates and minimum-balance rules vary across banks and account types.',
  },
  {
    id: 'fd',
    name: 'Fixed Deposits',
    shortName: 'Fixed Deposits',
    color: '#234B3A',
    defaultAmount: 100000,
    riskLevel: 'Low',
    riskScore: 2,
    liquidity: 'Moderate',
    liquidityTime: '1 – 3 working days',
    liquidityNote: 'Fixed deposits may carry premature withdrawal penalties or slightly lower interest rates if closed early.',
    horizon: '1 – 5 years',
    purpose: 'Predictable interest income and capital stability.',
    advantage: 'Fixed tenure interest rate and lower volatility than equities.',
    limitation: 'Premature exit penalties and interest taxed at applicable slab rates.',
    nuance: 'Credit safety and rates depend on the issuing bank or NBFC; DICGC cover applies to eligible deposits.',
  },
  {
    id: 'bonds',
    name: 'Government Securities / Bonds',
    shortName: 'Govt Bonds',
    color: '#4B6E5C',
    defaultAmount: 75000,
    riskLevel: 'Moderate',
    riskScore: 3.5,
    liquidity: 'Moderate',
    liquidityTime: 'T+1 to few days',
    liquidityNote: 'Bond liquidity depends on the instrument, secondary market demand, and interest-rate movements.',
    horizon: '3 – 7 years',
    purpose: 'Steady fixed-income diversification and lower equity correlation.',
    advantage: 'Regular coupon income and relatively lower volatility than stocks.',
    limitation: 'Market prices fall when interest rates rise; credit risk exists for non-government bonds.',
    nuance: 'Government securities carry lower default risk than corporate bonds, which vary widely by credit rating.',
  },
  {
    id: 'mutualFunds',
    name: 'Equity Mutual Funds',
    shortName: 'Mutual Funds',
    color: '#8FA385',
    defaultAmount: 150000,
    riskLevel: 'High',
    riskScore: 7,
    liquidity: 'High',
    liquidityTime: 'T+2 to T+3 working days',
    liquidityNote: 'Redemption timelines depend on fund type, cut-off times, exit loads, and settlement rules.',
    horizon: '5+ years',
    purpose: 'Diversified long-term wealth creation managed by professionals.',
    advantage: 'Built-in diversification across companies and sectors with low minimum amounts.',
    limitation: 'Market-linked volatility; values can fall substantially in downturns.',
    nuance: 'Risk differs significantly across large-cap, index, mid-cap, small-cap, and sectoral funds.',
  },
  {
    id: 'shares',
    name: 'Direct Shares',
    shortName: 'Direct Shares',
    color: '#C8785A',
    defaultAmount: 50000,
    riskLevel: 'Very High',
    riskScore: 9,
    liquidity: 'High',
    liquidityTime: 'T+1 settlement cycle',
    liquidityNote: 'Listed shares can generally be sold during market hours, though sale prices can fall sharply.',
    horizon: '5 – 10+ years',
    purpose: 'Targeted growth participation in individual listed companies.',
    advantage: 'High long-term return potential and direct ownership control.',
    limitation: 'Company-specific risk, sharp drawdowns, and requires ongoing research.',
    nuance: 'Blue-chip stocks and smaller or thinly traded stocks carry markedly different risk and liquidity profiles.',
  },
  {
    id: 'gold',
    name: 'Gold',
    shortName: 'Gold',
    color: '#C09658',
    defaultAmount: 75000,
    riskLevel: 'Moderate',
    riskScore: 5,
    liquidity: 'Moderate–High',
    liquidityTime: 'Instant to 2 working days',
    liquidityNote: 'Liquidity and transaction costs depend on the form held (physical gold, ETFs, or digital formats).',
    horizon: '3 – 10 years',
    purpose: 'Inflation hedge and portfolio diversification during market stress.',
    advantage: 'Historically acts as a store of value and balances equity exposure.',
    limitation: 'Generates no regular cash flow; physical gold carries making/storage costs.',
    nuance: 'Prices fluctuate with global rates, currency movements, and jewellery making charges apply to physical gold.',
  },
];

export const SCENARIOS = {
  conservative: {
    id: 'conservative',
    label: 'Conservative',
    description: 'Cautious assumptions showing potential equity drawdowns alongside stable debt cushions.',
    rates: {
      savings: 3.0,
      fd: 5.5,
      bonds: 6.0,
      mutualFunds: -2.0,
      shares: -8.0,
      gold: 2.0,
    },
    unallocatedRate: 0.0,
  },
  moderate: {
    id: 'moderate',
    label: 'Moderate',
    description: 'Balanced illustrative long-term assumptions for academic planning.',
    rates: {
      savings: 3.5,
      fd: 6.5,
      bonds: 7.0,
      mutualFunds: 11.0,
      shares: 12.0,
      gold: 7.0,
    },
    unallocatedRate: 0.0,
  },
  optimistic: {
    id: 'optimistic',
    label: 'Optimistic',
    description: 'Favourable market assumptions reflecting stronger growth conditions.',
    rates: {
      savings: 4.0,
      fd: 7.25,
      bonds: 7.8,
      mutualFunds: 15.0,
      shares: 18.0,
      gold: 10.0,
    },
    unallocatedRate: 0.0,
  },
};

export const INITIAL_ALLOCATIONS = ASSET_CATEGORIES.reduce((acc, cat) => {
  acc[cat.id] = cat.defaultAmount;
  return acc;
}, {});

export const INITIAL_INSURANCE = {
  termLifePremium: 12000,
  healthPremium: 15000,
  investmentLinkedPremium: 0,
  deductFromCapital: false,
  notes: 'Pure term and health policies protect household income and savings from unexpected shocks.',
};

export const INITIAL_GOALS = [
  {
    id: 'goal-emergency',
    name: 'Emergency Fund',
    targetAmount: 100000,
    assignedAmount: 50000,
    horizonYears: 1,
    notes: '3–6 months of essential living expenses in liquid assets.',
  },
  {
    id: 'goal-education',
    name: 'Higher Education',
    targetAmount: 300000,
    assignedAmount: 100000,
    horizonYears: 3,
    notes: 'Certification, postgraduate tuition, or upskilling fund.',
  },
  {
    id: 'goal-vehicle',
    name: 'Buying a Vehicle',
    targetAmount: 400000,
    assignedAmount: 75000,
    horizonYears: 4,
    notes: 'Down payment or planned purchase fund.',
  },
  {
    id: 'goal-home',
    name: 'Buying a Home',
    targetAmount: 1500000,
    assignedAmount: 75000,
    horizonYears: 8,
    notes: 'Long-term housing down payment reserve.',
  },
  {
    id: 'goal-wealth',
    name: 'Long-Term Wealth Creation',
    targetAmount: 1000000,
    assignedAmount: 125000,
    horizonYears: 10,
    notes: 'Compounding growth goal using diversified assets.',
  },
  {
    id: 'goal-retirement',
    name: 'Retirement Planning',
    targetAmount: 5000000,
    assignedAmount: 75000,
    horizonYears: 25,
    notes: 'Early corpus building for financial independence.',
  },
];

export const OFFICIAL_SOURCES = [
  {
    name: 'Reserve Bank of India (RBI)',
    url: 'https://www.rbi.org.in/',
    note: 'Central banking, monetary policy, government securities, and banking regulations.',
  },
  {
    name: 'Securities and Exchange Board of India (SEBI)',
    url: 'https://www.sebi.gov.in/',
    note: 'Capital market regulation for shares, mutual funds, and corporate bonds.',
  },
  {
    name: 'SEBI Investor Education Portal',
    url: 'https://investor.sebi.gov.in/',
    note: 'Official financial literacy guides, risk disclosures, and investor tools.',
  },
  {
    name: 'Association of Mutual Funds in India (AMFI)',
    url: 'https://www.amfiindia.com/',
    note: 'Mutual fund categories, investor awareness, and industry guidelines.',
  },
  {
    name: 'National Centre for Financial Education (NCFE)',
    url: 'https://ncfe.org.in/',
    note: 'Financial literacy portal promoted by RBI, SEBI, IRDAI, and PFRDA.',
  },
];

export function createDefaultState() {
  return {
    totalCapital: INITIAL_CAPITAL,
    allocations: { ...INITIAL_ALLOCATIONS },
    scenario: 'moderate',
    returnRates: { ...SCENARIOS.moderate.rates },
    unallocatedRate: SCENARIOS.moderate.unallocatedRate,
    insurance: { ...INITIAL_INSURANCE },
    goals: INITIAL_GOALS.map((g) => ({ ...g })),
    projectionHorizon: 5,
    monthlyContribution: 0,
    enableContributions: false,
    recentChanges: [
      {
        id: 'init-1',
        timestamp: new Date().toISOString(),
        message: 'Loaded illustrative ₹5,00,000 starting portfolio (Moderate scenario).',
      },
    ],
    lastSavedAt: null,
  };
}
