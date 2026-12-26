import { useState } from 'react';
import {
  Save,
  RotateCcw,
  Download,
  Printer,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';
import BudgetEditor from './BudgetEditor';
import {
  formatINR,
  formatPercent,
  formatSignedPercent,
  formatTimeAgo,
} from '../utils/format';
import { sanitizeAllocation } from '../utils/calculations';

function getRiskBadge(level) {
  switch (level) {
    case 'Low':
      return 'badge-emerald';
    case 'Moderate':
      return 'badge-amber';
    case 'High':
      return 'badge-orange';
    case 'Very High':
      return 'badge-red';
    default:
      return 'badge-neutral';
  }
}

export default function InvestmentPlanner({
  metrics,
  allocations,
  insurance,
  lastSavedAt,
  onUpdateTotalCapital,
  onUpdateAllocation,
  onAutoBalanceRemaining,
  onUpdateInsurance,
  onSave,
  onReset,
  onExportCSV,
  onPrint,
}) {
  const [drafts, setDrafts] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleAmountChange = (id, rawValue) => {
    if (rawValue === '') {
      setDrafts((prev) => ({ ...prev, [id]: '' }));
      setFieldErrors((prev) => ({ ...prev, [id]: null }));
      onUpdateAllocation(id, 0);
      return;
    }

    const parsed = sanitizeAllocation(rawValue);
    if (parsed === null) {
      setDrafts((prev) => ({ ...prev, [id]: rawValue }));
      setFieldErrors((prev) => ({
        ...prev,
        [id]: 'Enter a valid non-negative amount.',
      }));
      return;
    }

    setDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setFieldErrors((prev) => ({ ...prev, [id]: null }));
    onUpdateAllocation(id, parsed);
  };

  const handleAmountBlur = (id) => {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setFieldErrors((prev) => ({ ...prev, [id]: null }));
  };

  const handleInsuranceField = (field, rawValue) => {
    const parsed = sanitizeAllocation(rawValue);
    if (parsed === null) return;
    onUpdateInsurance({ [field]: parsed });
  };

  const hasValidationErrors = Object.values(fieldErrors).some(Boolean);
  const insuranceSummary = metrics.insuranceSummary;

  return (
    <div className="section-stack">
      {/* Action Header Bar */}
      <div className="card card-padded">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <div className="budget-hero-eyebrow" style={{ marginBottom: 4 }}>
              Total Available Capital
            </div>
            <BudgetEditor
              totalCapital={metrics.totalCapital}
              onSaveBudget={onUpdateTotalCapital}
              variant="compact"
            />
            <div style={{ fontSize: '0.78rem', color: '#6F756C', marginTop: 6 }}>
              Changes recalculate percentages and charts immediately. Last saved:{' '}
              <span className="tabular">{formatTimeAgo(lastSavedAt)}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="btn btn-emerald"
              onClick={onSave}
              disabled={metrics.isOverBudget || hasValidationErrors}
              title={
                metrics.isOverBudget
                  ? 'Fix over-budget allocation before saving'
                  : 'Save current portfolio to browser storage'
              }
            >
              <Save size={15} />
              Save Portfolio
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowResetConfirm(true)}
            >
              <RotateCcw size={15} />
              Reset Portfolio
            </button>
            <button type="button" className="btn btn-secondary" onClick={onExportCSV}>
              <Download size={15} />
              Export CSV
            </button>
            <button type="button" className="btn btn-primary" onClick={onPrint}>
              <Printer size={15} />
              Print Summary
            </button>
          </div>
        </div>

        {/* Reconciliation Strip */}
        <div
          style={{
            marginTop: 16,
            paddingTop: 14,
            borderTop: '1px solid #E4DDD0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 14,
          }}
        >
          <div>
            <div className="kpi-label">Investable Capital</div>
            <div className="tabular" style={{ fontSize: '1.12rem', fontWeight: 700, color: '#234B3A' }}>
              {formatINR(metrics.availableCapital)}
            </div>
          </div>
          <div>
            <div className="kpi-label">Total Allocated</div>
            <div className="tabular" style={{ fontSize: '1.12rem', fontWeight: 700, color: '#292D29' }}>
              {formatINR(metrics.totalAllocated)}{' '}
              <span style={{ fontSize: '0.82rem', color: '#6F756C', fontWeight: 600 }}>
                ({formatPercent(metrics.allocatedPercent, 1)})
              </span>
            </div>
          </div>
          <div>
            <div className="kpi-label">
              {metrics.isOverBudget ? 'Over-Budget Excess' : 'Remaining Unallocated'}
            </div>
            <div
              className="tabular"
              style={{
                fontSize: '1.12rem',
                fontWeight: 700,
                color: metrics.isOverBudget
                  ? '#A23F30'
                  : metrics.unallocatedCash === 0
                  ? '#234B3A'
                  : '#9A6B25',
              }}
            >
              {formatINR(Math.abs(metrics.remainingBalance))}
            </div>
          </div>
          <div>
            <div className="kpi-label">Status</div>
            <div style={{ marginTop: 3 }}>
              {metrics.isOverBudget ? (
                <span className="badge badge-red">Over Budget — Adjust</span>
              ) : metrics.unallocatedCash > 0 ? (
                <span className="badge badge-terracotta">Unallocated Remaining</span>
              ) : (
                <span className="badge badge-emerald">Within Budget (100%)</span>
              )}
            </div>
          </div>
        </div>

        <div className="progress-track" style={{ marginTop: 12 }}>
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(100, Math.max(0, metrics.allocatedPercent))}%`,
              background: metrics.isOverBudget
                ? '#A23F30'
                : metrics.unallocatedCash > 0
                ? '#C8785A'
                : '#234B3A',
            }}
          />
        </div>
      </div>

      {/* Budget Validation Alert */}
      {metrics.isOverBudget && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div className="alert-title">Allocation Exceeds Available Capital</div>
            <div>
              Total allocated is <strong>{formatINR(metrics.totalAllocated)}</strong>, exceeding your
              investable capital by <strong>{formatINR(metrics.overBudgetAmount)}</strong>. Saving
              is disabled until your portfolio reconciles to{' '}
              <strong>{formatINR(metrics.availableCapital)}</strong> or less.
            </div>
          </div>
        </div>
      )}

      {!metrics.isOverBudget && metrics.unallocatedCash > 0 && (
        <div
          className="alert alert-warning"
          style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{formatINR(metrics.unallocatedCash)}</strong> remains unallocated. Assign it
              to any category below or place it in your liquid reserve.
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onAutoBalanceRemaining('savings')}
          >
            Add Remaining to Liquid Reserve
          </button>
        </div>
      )}

      {/* Editable Allocation Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Financial Asset Categories (6 Investable Products)</h2>
            <p className="card-subtitle">
              Edit amounts in INR. Shares are calculated out of{' '}
              <span className="tabular">{formatINR(metrics.availableCapital)}</span>.
            </p>
          </div>
          <span className="badge badge-navy">Illustrative Assumptions</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Investment Category</th>
                <th style={{ minWidth: 185 }}>Amount (₹)</th>
                <th className="num">Share %</th>
                <th>Risk</th>
                <th>Liquidity</th>
                <th className="num">Est. Return</th>
                <th className="num">Est. 1-Yr Value</th>
              </tr>
            </thead>
            <tbody>
              {metrics.breakdown.map((item) => {
                const err = fieldErrors[item.id];
                return (
                  <tr key={item.id}>
                    <td>
                      <div className="asset-cell">
                        <span className="asset-dot" style={{ background: item.color }} />
                        <div>
                          <div className="asset-name">{item.name}</div>
                          <div className="asset-desc">{item.purpose}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="input-group">
                        <span className="input-prefix">₹</span>
                        <input
                          type="number"
                          min="0"
                          step="1000"
                          className={`input with-prefix tabular ${err ? 'input-error' : ''}`}
                          value={
                            Object.prototype.hasOwnProperty.call(drafts, item.id)
                              ? drafts[item.id]
                              : String(allocations[item.id] ?? 0)
                          }
                          onChange={(e) => handleAmountChange(item.id, e.target.value)}
                          onBlur={() => handleAmountBlur(item.id)}
                          aria-label={`${item.name} allocation in INR`}
                        />
                      </div>
                      <input
                        type="range"
                        className="range-slider"
                        min="0"
                        max={Math.max(metrics.availableCapital, item.amount, 100000)}
                        step="5000"
                        value={Math.min(item.amount, metrics.availableCapital)}
                        onChange={(e) => handleAmountChange(item.id, e.target.value)}
                        aria-label={`${item.name} allocation slider`}
                      />
                      {err && <div className="field-error">{err}</div>}
                    </td>
                    <td className="num tabular" style={{ fontWeight: 600 }}>
                      {formatPercent(item.percentage, 1)}
                    </td>
                    <td>
                      <span className={`badge ${getRiskBadge(item.riskLevel)}`}>
                        {item.riskLevel}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#50564F' }}>{item.liquidity}</td>
                    <td
                      className="num tabular"
                      style={{
                        fontWeight: 600,
                        color: item.ratePercent >= 0 ? '#234B3A' : '#A23F30',
                      }}
                    >
                      {formatSignedPercent(item.ratePercent, 2)}
                    </td>
                    <td className="num tabular" style={{ fontWeight: 600 }}>
                      {formatINR(item.estimatedOneYearValue)}
                    </td>
                  </tr>
                );
              })}

              {!metrics.isOverBudget && metrics.unallocatedCash > 0 && (
                <tr style={{ background: '#FBF3E4' }}>
                  <td>
                    <div className="asset-cell">
                      <span className="asset-dot" style={{ background: '#D8D1C4' }} />
                      <div>
                        <div className="asset-name">Unallocated Cash Balance</div>
                        <div className="asset-desc">
                          Tracked separately; adjust its rate in Risk &amp; Return.
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="tabular" style={{ fontWeight: 600, color: '#9A6B25' }}>
                    {formatINR(metrics.unallocatedCash)}
                  </td>
                  <td className="num tabular" style={{ fontWeight: 600 }}>
                    {formatPercent(
                      (metrics.unallocatedCash / Math.max(1, metrics.availableCapital)) * 100,
                      1
                    )}
                  </td>
                  <td>
                    <span className="badge badge-emerald">Low</span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: '#50564F' }}>Immediate</td>
                  <td className="num tabular" style={{ fontWeight: 600 }}>
                    {formatSignedPercent(metrics.unallocatedRatePercent, 2)}
                  </td>
                  <td className="num tabular" style={{ fontWeight: 600 }}>
                    {formatINR(metrics.unallocatedOneYearValue)}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <td>Total Portfolio Assets</td>
                <td className="tabular">{formatINR(metrics.totalAllocated)}</td>
                <td
                  className="num tabular"
                  style={{ color: metrics.isOverBudget ? '#A23F30' : '#234B3A' }}
                >
                  {formatPercent(metrics.allocatedPercent, 1)}
                </td>
                <td colSpan={2}>
                  {metrics.isOverBudget ? (
                    <span className="badge badge-red">Exceeds by {formatINR(metrics.overBudgetAmount)}</span>
                  ) : (
                    <span className="badge badge-emerald">
                      <CheckCircle2 size={12} /> Weighted Return
                    </span>
                  )}
                </td>
                <td
                  className="num tabular"
                  style={{ color: metrics.weightedAnnualReturn >= 0 ? '#234B3A' : '#A23F30' }}
                >
                  {formatSignedPercent(metrics.weightedAnnualReturn, 2)}
                </td>
                <td className="num tabular">{formatINR(metrics.estimatedPortfolioValue)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Separate Insurance & Financial Protection Card */}
      <div className="card card-padded">
        <div className="card-header-clean">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span className="kpi-icon" style={{ background: '#EAF0EB', color: '#234B3A' }}>
              <ShieldCheck size={18} />
            </span>
            <div>
              <h2 className="card-title">Insurance &amp; Financial Protection (Separate Expense)</h2>
              <p className="card-subtitle">
                Insurance protects against financial loss; premiums are expenses, not investment
                assets, and are excluded from portfolio return calculations.
              </p>
            </div>
          </div>
          <span className="badge badge-neutral">Non-Investment</span>
        </div>

        <div className="insurance-grid">
          <div className="insurance-item">
            <label className="field-label" htmlFor="ins-term">
              Term Life Insurance (Annual)
            </label>
            <div className="input-group">
              <span className="input-prefix">₹</span>
              <input
                id="ins-term"
                type="number"
                min="0"
                step="500"
                className="input with-prefix tabular"
                value={insurance.termLifePremium}
                onChange={(e) => handleInsuranceField('termLifePremium', e.target.value)}
              />
            </div>
            <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: 6 }}>
              Pure protection for dependants against income loss.
            </div>
          </div>

          <div className="insurance-item">
            <label className="field-label" htmlFor="ins-health">
              Health Insurance (Annual)
            </label>
            <div className="input-group">
              <span className="input-prefix">₹</span>
              <input
                id="ins-health"
                type="number"
                min="0"
                step="500"
                className="input with-prefix tabular"
                value={insurance.healthPremium}
                onChange={(e) => handleInsuranceField('healthPremium', e.target.value)}
              />
            </div>
            <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: 6 }}>
              Shields investment corpus from unexpected medical bills.
            </div>
          </div>

          <div className="insurance-item">
            <label className="field-label" htmlFor="ins-linked">
              Investment-Linked Policy (Annual)
            </label>
            <div className="input-group">
              <span className="input-prefix">₹</span>
              <input
                id="ins-linked"
                type="number"
                min="0"
                step="500"
                className="input with-prefix tabular"
                value={insurance.investmentLinkedPremium}
                onChange={(e) => handleInsuranceField('investmentLinkedPremium', e.target.value)}
              />
            </div>
            <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: 6 }}>
              Mixed products (e.g., ULIP/endowment) combine charges with cover.
            </div>
          </div>
        </div>

        <label className="toggle-row" htmlFor="deduct-insurance-toggle">
          <input
            id="deduct-insurance-toggle"
            type="checkbox"
            checked={Boolean(insurance.deductFromCapital)}
            onChange={(e) => onUpdateInsurance({ deductFromCapital: e.target.checked })}
          />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#234B3A' }}>
              Fund annual insurance premiums ({formatINR(insuranceSummary.totalPremium)}) from my{' '}
              {formatINR(metrics.totalCapital)} capital
            </div>
            <div style={{ fontSize: '0.76rem', color: '#6F756C' }}>
              When unchecked, premiums are paid from regular income and the full{' '}
              {formatINR(metrics.totalCapital)} stays available for investment. No money is counted
              twice.
            </div>
          </div>
          <div className="tabular" style={{ fontWeight: 700, color: '#234B3A' }}>
            {insuranceSummary.deductFromCapital
              ? `−${formatINR(insuranceSummary.deductedAmount)}`
              : '₹0 deducted'}
          </div>
        </label>

        {insuranceSummary.deductFromCapital && (
          <div className="alert alert-info" style={{ marginTop: 12 }}>
            <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              Available investable capital has been recalculated to{' '}
              <strong>{formatINR(insuranceSummary.availableInvestableCapital)}</strong> (
              {formatINR(metrics.totalCapital)} − {formatINR(insuranceSummary.deductedAmount)}).
              Insurance premiums remain excluded from investment returns.
            </div>
          </div>
        )}
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="modal-backdrop"
          onClick={() => setShowResetConfirm(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-panel" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">Reset Portfolio to Defaults?</h3>
            </div>
            <div className="modal-body" style={{ fontSize: '0.86rem', color: '#50564F' }}>
              This will restore the original illustrative ₹5,00,000 budget and allocation, Moderate
              scenario return assumptions, default insurance budget, and sample financial goals. Your
              saved changes in this browser will be replaced.
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowResetConfirm(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => {
                  onReset();
                  setShowResetConfirm(false);
                }}
              >
                Yes, Reset Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
