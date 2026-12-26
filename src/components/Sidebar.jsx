import {
  LayoutDashboard,
  PieChart,
  Scale,
  TrendingUp,
  Target,
  Info,
  X,
  Wallet,
} from 'lucide-react';
import { formatINR, formatPercent } from '../utils/format';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'planner', label: 'Investment Planner', icon: PieChart },
  { id: 'risk-return', label: 'Risk & Return', icon: Scale },
  { id: 'projection', label: 'Future Projection', icon: TrendingUp },
  { id: 'goals', label: 'Financial Goals', icon: Target },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  metrics,
  isOpen,
  onClose,
  onOpenSources,
}) {
  const fillWidth = Math.min(100, Math.max(0, metrics.allocatedPercent));
  const fillClass = metrics.isOverBudget
    ? 'danger'
    : metrics.unallocatedCash > 0
    ? 'warn'
    : '';

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Wallet size={20} strokeWidth={2.2} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="brand-title">WealthWise</div>
            <div className="brand-subtitle">Your money, thoughtfully planned.</div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-item ${activeTab === id ? 'active' : ''}`}
              onClick={() => {
                onSelectTab(id);
                onClose();
              }}
              aria-current={activeTab === id ? 'page' : undefined}
            >
              <Icon size={18} strokeWidth={1.9} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-capital-box">
          <div className="sidebar-capital-label">Total Available Capital</div>
          <div className="sidebar-capital-value tabular">
            {formatINR(metrics.totalCapital)}
          </div>
          <div className="sidebar-progress">
            <div
              className={`sidebar-progress-fill ${fillClass}`}
              style={{ width: `${fillWidth}%` }}
            />
          </div>
          <div className="sidebar-capital-meta tabular">
            <span>{formatPercent(metrics.allocatedPercent, 1)} allocated</span>
            <span>
              {metrics.isOverBudget
                ? 'Over budget'
                : formatINR(metrics.remainingBalance)}
            </span>
          </div>
        </div>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-link-btn" onClick={onOpenSources}>
            <Info size={15} />
            <span>Sources &amp; Assumptions</span>
          </button>
        </div>
      </aside>
    </>
  );
}
