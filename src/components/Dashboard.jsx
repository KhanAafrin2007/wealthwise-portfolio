import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';
import {
  TrendingUp,
  Percent,
  ShieldAlert,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import SummaryCard from './SummaryCard';
import BudgetEditor from './BudgetEditor';
import {
  formatCompactINR,
  formatINR,
  formatINRSigned,
  formatPercent,
  formatSignedPercent,
  formatTimeAgo,
} from '../utils/format';

const BAR_LABELS = {
  savings: 'Reserve',
  fd: 'FDs',
  bonds: 'Bonds',
  mutualFunds: 'MFs',
  shares: 'Shares',
  gold: 'Gold',
};

function AllocationTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="tooltip-box">
      <div className="tooltip-title">{item.name}</div>
      <div className="tabular">
        Amount: <strong>{formatINR(item.amount)}</strong>
      </div>
      <div className="tabular">
        Share: <strong>{formatPercent(item.percentage, 1)}</strong>
      </div>
    </div>
  );
}

function BarTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="tooltip-box">
      <div className="tooltip-title">{item.name}</div>
      <div className="tabular">
        Allocated: <strong>{formatINR(item.amount)}</strong>
      </div>
      <div className="tabular">
        Assumed 1Y Return: <strong>{formatSignedPercent(item.ratePercent, 2)}</strong>
      </div>
    </div>
  );
}

function GrowthTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="tooltip-box">
      <div className="tooltip-title">
        {label === 'Now' ? 'Starting Capital' : `Year ${row.year}`}
      </div>
      <div className="tabular">
        Est. Value: <strong>{formatINR(row.value)}</strong>
      </div>
      <div className="tabular" style={{ color: row.gain >= 0 ? '#234B3A' : '#A23F30' }}>
        Est. Gain/Loss: <strong>{formatINRSigned(row.gain)}</strong>
      </div>
    </div>
  );
}

export default function Dashboard({
  metrics,
  scenarioLabel,
  horizonYears,
  previewProjection,
  recentChanges,
  isEditingBudget,
  onSetEditingBudget,
  onUpdateTotalCapital,
  onNavigate,
}) {
  const pieData = metrics.breakdown.filter((item) => item.amount > 0);
  if (!metrics.isOverBudget && metrics.unallocatedCash > 0) {
    pieData.push({
      id: 'unallocated',
      name: 'Unallocated Cash',
      shortName: 'Unallocated',
      amount: metrics.unallocatedCash,
      percentage: (metrics.unallocatedCash / Math.max(1, metrics.availableCapital)) * 100,
      color: '#D8D1C4',
    });
  }

  const returnTone =
    metrics.weightedAnnualReturn > 0
      ? 'positive'
      : metrics.weightedAnnualReturn < 0
      ? 'negative'
      : 'default';

  const balanceClass = metrics.isOverBudget
    ? 'negative'
    : metrics.unallocatedCash > 0
    ? 'warning'
    : 'positive';

  const riskBadgeClass =
    metrics.riskTone === 'emerald'
      ? 'badge-emerald'
      : metrics.riskTone === 'amber'
      ? 'badge-amber'
      : metrics.riskTone === 'orange'
      ? 'badge-orange'
      : metrics.riskTone === 'red'
      ? 'badge-red'
      : 'badge-neutral';

  const progressFill = metrics.isOverBudget
    ? '#A23F30'
    : metrics.unallocatedCash > 0
    ? '#C8785A'
    : '#234B3A';

  return (
    <div className="section-stack">
      {/* Main Editable Budget Card */}
      <section className="budget-hero-card" aria-label="Portfolio budget summary">
        <div className="budget-hero-top">
          <div style={{ flex: 1, minWidth: 260 }}>
            <div className="budget-hero-eyebrow">Total Available Capital</div>
            <BudgetEditor
              totalCapital={metrics.totalCapital}
              isEditingExternal={isEditingBudget}
              onEditingChange={onSetEditingBudget}
              onSaveBudget={onUpdateTotalCapital}
              variant="hero"
            />
            {metrics.insuranceSummary.deductFromCapital && (
              <div style={{ fontSize: '0.79rem', color: '#50564F', marginTop: 8 }}>
                Investable capital after deducting{' '}
                <strong className="tabular">
                  {formatINR(metrics.insuranceSummary.deductedAmount)}
                </strong>{' '}
                for insurance:{' '}
                <strong className="tabular" style={{ color: '#234B3A' }}>
                  {formatINR(metrics.availableCapital)}
                </strong>
              </div>
            )}
          </div>

          <div className="budget-hero-side">
            <div className="budget-side-stat">
              <div className="budget-side-label">Total Allocated</div>
              <div className="budget-side-value tabular">{formatINR(metrics.totalAllocated)}</div>
              <div className="budget-side-note tabular">
                {formatPercent(metrics.allocatedPercent, 1)} of capital
              </div>
            </div>
            <div className="budget-side-stat">
              <div className="budget-side-label">
                {metrics.isOverBudget ? 'Over-Budget Excess' : 'Unallocated Balance'}
              </div>
              <div className={`budget-side-value tabular ${balanceClass}`}>
                {formatINR(Math.abs(metrics.remainingBalance))}
              </div>
              <div className="budget-side-note">
                {metrics.isOverBudget
                  ? 'Exceeds available capital'
                  : metrics.unallocatedCash === 0
                  ? 'Fully allocated'
                  : 'Ready to assign'}
              </div>
            </div>
          </div>
        </div>

        <div className="budget-progress-wrap">
          <div className="budget-progress-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {metrics.isOverBudget ? (
                <span className="badge badge-red">
                  <AlertTriangle size={12} />
                  Over Budget — Adjust Allocations
                </span>
              ) : metrics.unallocatedCash > 0 ? (
                <span className="badge badge-terracotta">
                  {formatINR(metrics.unallocatedCash)} Unallocated
                </span>
              ) : (
                <span className="badge badge-emerald">
                  <CheckCircle2 size={12} />
                  Within Budget · 100% Allocated
                </span>
              )}
              <span style={{ color: '#6F756C', fontSize: '0.78rem' }}>
                {metrics.diversificationLabel} ({metrics.activeCategories}/6 categories active)
              </span>
            </div>
            <span className="tabular" style={{ fontWeight: 700, color: '#234B3A' }}>
              {formatPercent(metrics.allocatedPercent, 1)} allocated
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${Math.min(100, Math.max(0, metrics.allocatedPercent))}%`,
                background: progressFill,
              }}
            />
          </div>
        </div>
      </section>

      {/* Budget Alerts */}
      {metrics.isOverBudget && (
        <div
          className="alert alert-danger"
          role="alert"
          style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="alert-title">Portfolio Exceeds Available Capital</div>
              <div>
                Existing investments total <strong>{formatINR(metrics.totalAllocated)}</strong>,
                which is <strong>{formatINR(metrics.overBudgetAmount)}</strong> above your
                available capital of <strong>{formatINR(metrics.availableCapital)}</strong>. No
                investments were deleted — please review and adjust your allocations.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onNavigate('planner')}
          >
            Adjust Allocations <ArrowRight size={14} />
          </button>
        </div>
      )}

      {!metrics.isOverBudget && metrics.unallocatedCash > 0 && (
        <div
          className="alert alert-warning"
          style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div className="alert-title">Unallocated Funds Available</div>
              <div>
                <strong>{formatINR(metrics.unallocatedCash)}</strong> remains unallocated and is
                tracked separately at{' '}
                <strong>{formatSignedPercent(metrics.unallocatedRatePercent, 2)}</strong> assumed
                annual return. Existing allocations were kept intact.
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onNavigate('planner')}
          >
            Allocate Funds <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Investment Overview: Refined Doughnut + Clean Breakdown */}
      <div className="card card-padded">
        <div className="card-header-clean">
          <div>
            <h2 className="card-title">Investment Overview</h2>
            <p className="card-subtitle">
              Allocation across financial products as a share of{' '}
              <span className="tabular">{formatINR(metrics.availableCapital)}</span>
            </p>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onNavigate('planner')}
          >
            Edit Allocations <ArrowRight size={14} />
          </button>
        </div>

        <div className="donut-layout" style={{ gap: 36 }}>
          <div className="donut-chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData.length ? pieData : [{ name: 'Empty', amount: 1, color: '#E4DDD0' }]}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={90}
                  paddingAngle={pieData.length > 1 ? 2 : 0}
                  stroke="#FFFEFA"
                  strokeWidth={2}
                  isAnimationActive={false}
                >
                  {(pieData.length ? pieData : [{ color: '#E4DDD0' }]).map((entry, idx) => (
                    <Cell key={entry.id || idx} fill={entry.color} />
                  ))}
                </Pie>
                {pieData.length > 0 && <Tooltip content={<AllocationTooltip />} />}
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center-label">
              <span className="donut-center-caption">Allocated</span>
              <span className="donut-center-value tabular">
                {formatCompactINR(metrics.totalAllocated)}
              </span>
            </div>
          </div>

          <div className="legend-list">
            {pieData.map((item) => (
              <div key={item.id} className="legend-item">
                <div className="legend-left">
                  <span className="asset-dot" style={{ background: item.color }} />
                  <span className="legend-name">{item.name}</span>
                </div>
                <div className="legend-right tabular">
                  <span className="legend-amount">{formatINR(item.amount)}</span>
                  <span className="legend-pct">{formatPercent(item.percentage, 1)}</span>
                </div>
              </div>
            ))}
            {pieData.length === 0 && (
              <div style={{ fontSize: '0.85rem', color: '#6F756C' }}>
                No capital allocated yet. Open Investment Planner to allocate your budget.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Portfolio Insights (4 Concise Cards) */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <h2 className="card-title">Portfolio Insights</h2>
          <span style={{ fontSize: '0.76rem', color: '#6F756C' }}>
            Illustrative assumptions · {scenarioLabel} scenario
          </span>
        </div>
        <div className="kpi-grid">
          <SummaryCard
            label="Risk Profile"
            value={metrics.riskLabel}
            meta={
              <>
                <span className={`badge ${riskBadgeClass}`}>
                  Score {metrics.portfolioRiskScore.toFixed(1)} / 10
                </span>
                <span>Relative scale</span>
              </>
            }
            icon={ShieldAlert}
            iconTone={metrics.riskTone === 'red' || metrics.riskTone === 'orange' ? 'terracotta' : 'default'}
          />
          <SummaryCard
            label="Weighted Assumed Return"
            value={formatSignedPercent(metrics.weightedAnnualReturn, 2)}
            valueTone={returnTone}
            meta={`Annualized · ${scenarioLabel}`}
            icon={Percent}
            iconTone={returnTone === 'negative' ? 'red' : 'emerald'}
          />
          <SummaryCard
            label="Est. 1-Year Portfolio Value"
            value={formatINR(metrics.estimatedPortfolioValue)}
            valueTone={metrics.estimatedGain >= 0 ? 'positive' : 'negative'}
            meta={`${formatINRSigned(metrics.estimatedGain)} illustrative gain/loss`}
            icon={TrendingUp}
            iconTone={metrics.estimatedGain >= 0 ? 'emerald' : 'red'}
          />
          <SummaryCard
            label="Selected Horizon"
            value={`${horizonYears} ${horizonYears === 1 ? 'Year' : 'Years'}`}
            meta={
              <button
                type="button"
                className="footer-link"
                onClick={() => onNavigate('projection')}
              >
                Adjust projection <ArrowRight size={12} />
              </button>
            }
            icon={Calendar}
            iconTone="terracotta"
          />
        </div>
      </div>

      {/* Supporting Charts: Comparison & 5-Year Preview */}
      <div className="grid-2">
        <div className="card card-padded">
          <div className="card-header-clean">
            <div>
              <h2 className="card-title">Allocation by Category</h2>
              <p className="card-subtitle">Capital deployed per product (INR)</p>
            </div>
            <span className="badge badge-navy">{scenarioLabel}</span>
          </div>
          <div style={{ width: '100%', height: 230 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.breakdown}
                margin={{ top: 8, right: 10, left: 4, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                <XAxis
                  dataKey="id"
                  tickFormatter={(id) => BAR_LABELS[id] || id}
                  interval={0}
                  tick={{ fill: '#50564F', fontSize: 11, fontWeight: 500 }}
                  axisLine={{ stroke: '#D2C8B6' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactINR(v)}
                  tick={{ fill: '#6F756C', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={56}
                />
                <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(35, 75, 58, 0.05)' }} />
                <Bar
                  dataKey="amount"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                  isAnimationActive={false}
                >
                  {metrics.breakdown.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card card-padded">
          <div className="card-header-clean">
            <div>
              <h2 className="card-title">5-Year Growth Preview</h2>
              <p className="card-subtitle">Simplified annual compounding estimate</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('projection')}
            >
              Explore <ArrowRight size={14} />
            </button>
          </div>
          <div style={{ width: '100%', height: 210 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={previewProjection.series}
                margin={{ top: 8, right: 14, left: 4, bottom: 4 }}
              >
                <defs>
                  <linearGradient id="editorialGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#234B3A" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#A8B5A0" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#50564F', fontSize: 11 }}
                  axisLine={{ stroke: '#D2C8B6' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => formatCompactINR(v)}
                  tick={{ fill: '#6F756C', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={58}
                  domain={['auto', 'auto']}
                />
                <Tooltip content={<GrowthTooltip />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#234B3A"
                  strokeWidth={2.5}
                  fill="url(#editorialGrowthGrad)"
                  dot={{ r: 3.5, fill: '#C8785A', stroke: '#FFFEFA', strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 8,
              paddingTop: 10,
              borderTop: '1px solid #E4DDD0',
              fontSize: '0.79rem',
              color: '#50564F',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <span>
              Est. Value in 5 Years:{' '}
              <strong className="tabular" style={{ color: '#234B3A' }}>
                {formatINR(previewProjection.futureValue)}
              </strong>
            </span>
            <span style={{ color: '#6F756C' }}>Illustrative only — not guaranteed</span>
          </div>
        </div>
      </div>

      {/* Compact Recent Activity */}
      <div className="card card-padded">
        <div className="card-header-clean" style={{ marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={16} color="#5B6B54" />
            <h2 className="card-title">Recent Changes</h2>
          </div>
          <span style={{ fontSize: '0.77rem', color: '#6F756C' }}>
            Insurance budget (non-investment):{' '}
            <strong className="tabular" style={{ color: '#234B3A' }}>
              {formatINR(metrics.insuranceSummary.totalPremium)}/yr
            </strong>
          </span>
        </div>
        <ul className="activity-list">
          {recentChanges.slice(0, 4).map((entry) => (
            <li key={entry.id} className="activity-item">
              <span className="activity-text">{entry.message}</span>
              <span className="activity-time tabular">{formatTimeAgo(entry.timestamp)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
