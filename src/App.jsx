import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Menu, Download, Printer, Info, Pencil } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import InvestmentPlanner from './components/InvestmentPlanner';
import RiskReturn from './components/RiskReturn';
import FutureProjection from './components/FutureProjection';
import FinancialGoals from './components/FinancialGoals';
import SourcesModal from './components/SourcesModal';
import PrintSummary from './components/PrintSummary';
import Toast from './components/Toast';
import {
  ASSET_CATEGORIES,
  SCENARIOS,
  STORAGE_KEY,
  createDefaultState,
} from './data/defaults';
import {
  calculatePortfolioMetrics,
  calculateFutureProjection,
} from './utils/calculations';
import { exportPortfolioCSV } from './utils/export';
import { formatINR } from './utils/format';

const PAGE_META = {
  dashboard: {
    title: 'WealthWise',
    subtitle: 'Your money, thoughtfully planned.',
  },
  planner: {
    title: 'Investment Planner',
    subtitle: 'Edit your budget, asset allocations, and separate insurance protection',
  },
  'risk-return': {
    title: 'Risk & Return',
    subtitle: 'Compare risk levels, liquidity profiles, and adjust return assumptions',
  },
  projection: {
    title: 'Future Projection',
    subtitle: 'Hypothetical compounded portfolio growth across market scenarios',
  },
  goals: {
    title: 'Financial Goals',
    subtitle: 'Assign capital to targets without double-counting your available funds',
  },
};

function loadInitialState() {
  const defaults = createDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;

    const safeCapital =
      Number.isFinite(Number(parsed.totalCapital)) && Number(parsed.totalCapital) > 0
        ? Math.round(Number(parsed.totalCapital))
        : defaults.totalCapital;

    return {
      ...defaults,
      ...parsed,
      totalCapital: safeCapital,
      allocations: { ...defaults.allocations, ...(parsed.allocations || {}) },
      returnRates: { ...defaults.returnRates, ...(parsed.returnRates || {}) },
      insurance: { ...defaults.insurance, ...(parsed.insurance || {}) },
      goals: Array.isArray(parsed.goals) ? parsed.goals : defaults.goals,
      recentChanges: Array.isArray(parsed.recentChanges)
        ? parsed.recentChanges
        : defaults.recentChanges,
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const [state, setState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // Automatically persist changes to localStorage so refresh preserves state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota/privacy-mode errors gracefully
    }
  }, [state]);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const addActivity = (prevChanges, message) => [
    {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      message,
    },
    ...(prevChanges || []),
  ].slice(0, 10);

  const metrics = useMemo(
    () =>
      calculatePortfolioMetrics({
        totalCapital: state.totalCapital,
        allocations: state.allocations,
        returnRates: state.returnRates,
        unallocatedRate: state.unallocatedRate,
        insurance: state.insurance,
      }),
    [
      state.totalCapital,
      state.allocations,
      state.returnRates,
      state.unallocatedRate,
      state.insurance,
    ]
  );

  const scenarioLabel =
    state.scenario === 'custom'
      ? 'Custom'
      : SCENARIOS[state.scenario]?.label || 'Moderate';

  const previewProjection = useMemo(
    () =>
      calculateFutureProjection({
        metrics,
        years: 5,
        annualContribution: 0,
      }),
    [metrics]
  );

  const activeProjection = useMemo(
    () =>
      calculateFutureProjection({
        metrics,
        years: state.projectionHorizon,
        annualContribution: state.enableContributions ? state.monthlyContribution * 12 : 0,
      }),
    [metrics, state.projectionHorizon, state.enableContributions, state.monthlyContribution]
  );

  // Handlers
  const handleUpdateTotalCapital = (newCapital) => {
    if (!Number.isFinite(newCapital) || newCapital <= 0) return;

    const prevAllocated = metrics.totalAllocated;
    const deducted = metrics.insuranceSummary.deductFromCapital
      ? Math.min(metrics.insuranceSummary.totalPremium, newCapital)
      : 0;
    const nextAvailable = Math.max(0, newCapital - deducted);
    const diff = nextAvailable - prevAllocated;

    const savedAt = new Date().toISOString();
    const nextState = {
      ...state,
      totalCapital: newCapital,
      lastSavedAt: savedAt,
      recentChanges: addActivity(
        state.recentChanges,
        `Updated total budget to ${formatINR(newCapital)} (existing allocations preserved).`
      ),
    };
    setState(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // ignore storage errors
    }

    if (diff < 0) {
      showToast(
        `Budget saved (${formatINR(newCapital)}). Exceeds current allocations by ${formatINR(
          Math.abs(diff)
        )}.`,
        'warning'
      );
    } else if (diff > 0) {
      showToast(
        `Budget saved (${formatINR(newCapital)}). ${formatINR(diff)} unallocated.`
      );
    } else {
      showToast(`Budget saved (${formatINR(newCapital)}). Fully allocated (100%).`);
    }
  };

  const handleOpenBudgetEditor = () => {
    setActiveTab('dashboard');
    setIsEditingBudget(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAllocation = (id, amount) => {
    const cat = ASSET_CATEGORIES.find((c) => c.id === id);
    setState((prev) => ({
      ...prev,
      allocations: { ...prev.allocations, [id]: amount },
      recentChanges: addActivity(
        prev.recentChanges,
        `Updated ${cat?.shortName || id} to ${formatINR(amount)}.`
      ),
    }));
  };

  const handleAutoBalanceRemaining = (targetId) => {
    if (metrics.unallocatedCash <= 0) return;
    const cat = ASSET_CATEGORIES.find((c) => c.id === targetId);
    setState((prev) => ({
      ...prev,
      allocations: {
        ...prev.allocations,
        [targetId]: (prev.allocations[targetId] || 0) + metrics.unallocatedCash,
      },
      recentChanges: addActivity(
        prev.recentChanges,
        `Assigned remaining ${formatINR(metrics.unallocatedCash)} to ${cat?.shortName || targetId}.`
      ),
    }));
    showToast(`Added ${formatINR(metrics.unallocatedCash)} to ${cat?.shortName || targetId}.`);
  };

  const handleUpdateInsurance = (patch) => {
    setState((prev) => {
      const nextIns = { ...prev.insurance, ...patch };
      let msg = 'Updated insurance protection budget.';
      if ('deductFromCapital' in patch) {
        msg = patch.deductFromCapital
          ? `Configured insurance premiums to be deducted from ${formatINR(prev.totalCapital)} capital.`
          : 'Configured insurance premiums as separate outside expenses.';
      }
      return {
        ...prev,
        insurance: nextIns,
        recentChanges: addActivity(prev.recentChanges, msg),
      };
    });
  };

  const handleSelectScenario = (scenarioId) => {
    const preset = SCENARIOS[scenarioId];
    if (!preset) return;
    setState((prev) => ({
      ...prev,
      scenario: scenarioId,
      returnRates: { ...preset.rates },
      unallocatedRate: preset.unallocatedRate,
      recentChanges: addActivity(
        prev.recentChanges,
        `Switched return assumptions to ${preset.label} scenario.`
      ),
    }));
    showToast(`${preset.label} scenario applied.`, 'info');
  };

  const handleUpdateRate = (id, ratePercent) => {
    setState((prev) => ({
      ...prev,
      scenario: 'custom',
      returnRates: { ...prev.returnRates, [id]: ratePercent },
    }));
  };

  const handleUpdateUnallocatedRate = (ratePercent) => {
    setState((prev) => ({
      ...prev,
      scenario: 'custom',
      unallocatedRate: ratePercent,
    }));
  };

  const handleSave = () => {
    if (metrics.isOverBudget) {
      showToast('Cannot save while allocation exceeds available capital.', 'warning');
      return;
    }
    const savedAt = new Date().toISOString();
    const nextState = {
      ...state,
      lastSavedAt: savedAt,
      recentChanges: addActivity(state.recentChanges, 'Saved portfolio to browser storage.'),
    };
    setState(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      showToast('Portfolio saved successfully to browser storage.');
    } catch {
      showToast('Could not save to browser storage.', 'warning');
    }
  };

  const handleReset = () => {
    const defaults = createDefaultState();
    defaults.recentChanges = addActivity(
      [],
      'Reset portfolio, return assumptions, and goals to initial ₹5,00,000 defaults.'
    );
    setState(defaults);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
    } catch {
      // ignore
    }
    showToast('Portfolio restored to initial ₹5,00,000 sample allocation.', 'info');
  };

  const handleExportCSV = () => {
    exportPortfolioCSV({ metrics, scenarioLabel });
    showToast('CSV portfolio report downloaded.');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAddGoal = (goalData) => {
    const newGoal = {
      ...goalData,
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      goals: [...prev.goals, newGoal],
      recentChanges: addActivity(prev.recentChanges, `Added goal: ${newGoal.name}.`),
    }));
    showToast(`Added goal "${newGoal.name}".`);
  };

  const handleUpdateGoal = (goalId, goalData) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, ...goalData } : g)),
      recentChanges: addActivity(prev.recentChanges, `Updated goal: ${goalData.name}.`),
    }));
    showToast(`Updated goal "${goalData.name}".`);
  };

  const handleDeleteGoal = (goalId) => {
    const target = state.goals.find((g) => g.id === goalId);
    setState((prev) => ({
      ...prev,
      goals: prev.goals.filter((g) => g.id !== goalId),
      recentChanges: addActivity(
        prev.recentChanges,
        `Deleted goal: ${target?.name || 'Financial goal'}.`
      ),
    }));
    showToast(`Deleted goal "${target?.name || 'Financial goal'}".`, 'info');
  };

  const currentMeta = PAGE_META[activeTab] || PAGE_META.dashboard;
  const statusBadge = metrics.isOverBudget
    ? { label: 'Over Budget', cls: 'badge-red' }
    : metrics.unallocatedCash > 0
    ? { label: 'Unallocated Funds', cls: 'badge-terracotta' }
    : { label: 'Fully Allocated', cls: 'badge-emerald' };

  const [reportDate] = useState(() =>
    new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  );

  return (
    <>
      <div className="app-shell">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          metrics={metrics}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onOpenSources={() => setSourcesOpen(true)}
        />

        <div className="main-wrapper">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={19} />
              </button>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h1 className="page-heading">{currentMeta.title}</h1>
                  <span className={`badge ${statusBadge.cls} hide-sm`}>{statusBadge.label}</span>
                </div>
                <p className="page-subheading">{currentMeta.subtitle}</p>
              </div>
            </div>

            <div className="topbar-actions">
              <button
                type="button"
                className="btn btn-terracotta-outline btn-sm"
                onClick={handleOpenBudgetEditor}
              >
                <Pencil size={13} />
                <span className="hide-sm">Edit Budget</span>
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportCSV}>
                <Download size={14} />
                <span className="hide-sm">Export CSV</span>
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={handlePrint}>
                <Printer size={14} />
                <span className="hide-sm">Print Summary</span>
              </button>
            </div>
          </header>

          <main className="content-area">
            {activeTab === 'dashboard' && (
              <Dashboard
                metrics={metrics}
                scenarioLabel={scenarioLabel}
                horizonYears={state.projectionHorizon}
                previewProjection={previewProjection}
                recentChanges={state.recentChanges}
                isEditingBudget={isEditingBudget}
                onSetEditingBudget={setIsEditingBudget}
                onUpdateTotalCapital={handleUpdateTotalCapital}
                onNavigate={setActiveTab}
              />
            )}

            {activeTab === 'planner' && (
              <InvestmentPlanner
                metrics={metrics}
                allocations={state.allocations}
                insurance={state.insurance}
                lastSavedAt={state.lastSavedAt}
                onUpdateTotalCapital={handleUpdateTotalCapital}
                onUpdateAllocation={handleUpdateAllocation}
                onAutoBalanceRemaining={handleAutoBalanceRemaining}
                onUpdateInsurance={handleUpdateInsurance}
                onSave={handleSave}
                onReset={handleReset}
                onExportCSV={handleExportCSV}
                onPrint={handlePrint}
              />
            )}

            {activeTab === 'risk-return' && (
              <RiskReturn
                metrics={metrics}
                scenario={state.scenario}
                unallocatedRate={state.unallocatedRate}
                onSelectScenario={handleSelectScenario}
                onUpdateRate={handleUpdateRate}
                onUpdateUnallocatedRate={handleUpdateUnallocatedRate}
              />
            )}

            {activeTab === 'projection' && (
              <FutureProjection
                metrics={metrics}
                horizonYears={state.projectionHorizon}
                enableContributions={state.enableContributions}
                monthlyContribution={state.monthlyContribution}
                scenarioLabel={scenarioLabel}
                onChangeHorizon={(yr) => setState((prev) => ({ ...prev, projectionHorizon: yr }))}
                onToggleContributions={(enabled) =>
                  setState((prev) => ({ ...prev, enableContributions: enabled }))
                }
                onChangeMonthlyContribution={(val) =>
                  setState((prev) => ({ ...prev, monthlyContribution: val }))
                }
              />
            )}

            {activeTab === 'goals' && (
              <FinancialGoals
                goals={state.goals}
                metrics={metrics}
                onAddGoal={handleAddGoal}
                onUpdateGoal={handleUpdateGoal}
                onDeleteGoal={handleDeleteGoal}
              />
            )}
          </main>

          <footer className="app-footer">
            <span>
              <strong>WealthWise</strong> · Illustrative academic portfolio planner (no live market
              data or financial advice).
            </span>
            <button type="button" className="footer-link" onClick={() => setSourcesOpen(true)}>
              <Info size={14} />
              Sources &amp; Assumptions
            </button>
          </footer>
        </div>
      </div>

      {/* Dedicated clean report rendered only during window.print() */}
      <PrintSummary
        metrics={metrics}
        scenarioLabel={scenarioLabel}
        projectionResult={activeProjection}
        horizonYears={state.projectionHorizon}
        enableContributions={state.enableContributions}
        monthlyContribution={state.monthlyContribution}
        reportDate={reportDate}
      />

      <SourcesModal isOpen={sourcesOpen} onClose={() => setSourcesOpen(false)} />
      <Toast toast={toast} />
    </>
  );
}
