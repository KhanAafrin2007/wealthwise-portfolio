import { useState } from 'react';
import { Plus, Pencil, Trash2, AlertTriangle, Target, Info, X } from 'lucide-react';
import SummaryCard from './SummaryCard';
import { formatINR, formatPercent } from '../utils/format';
import { evaluateGoalHorizon, sanitizeAllocation } from '../utils/calculations';

const EMPTY_FORM = {
  name: '',
  targetAmount: '',
  assignedAmount: '',
  horizonYears: '',
  notes: '',
};

export default function FinancialGoals({
  goals,
  metrics,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const totalTargets = goals.reduce((sum, g) => sum + (Number(g.targetAmount) || 0), 0);
  const totalAssigned = goals.reduce((sum, g) => sum + (Number(g.assignedAmount) || 0), 0);
  const availableCapital = metrics.availableCapital;
  const remainingUnassigned = availableCapital - totalAssigned;
  const isDoubleCounted = totalAssigned > availableCapital;

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingId(goal.id);
    setForm({
      name: goal.name,
      targetAmount: String(goal.targetAmount),
      assignedAmount: String(goal.assignedAmount),
      horizonYears: String(goal.horizonYears),
      notes: goal.notes || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const targetAmount = sanitizeAllocation(form.targetAmount);
    const assignedAmount = sanitizeAllocation(form.assignedAmount);
    const horizonYears = Number(form.horizonYears);

    if (!name) {
      setFormError('Please enter a goal name.');
      return;
    }
    if (targetAmount === null || targetAmount <= 0) {
      setFormError('Target amount must be a positive number.');
      return;
    }
    if (assignedAmount === null) {
      setFormError('Assigned savings must be zero or a positive number.');
      return;
    }
    if (!Number.isFinite(horizonYears) || horizonYears <= 0 || horizonYears > 60) {
      setFormError('Time horizon must be between 1 and 60 years.');
      return;
    }

    const payload = {
      name,
      targetAmount,
      assignedAmount,
      horizonYears: Number(horizonYears.toFixed(1)),
      notes: form.notes.trim(),
    };

    if (editingId) {
      onUpdateGoal(editingId, payload);
    } else {
      onAddGoal(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="section-stack">
      {/* KPI Summary */}
      <div className="kpi-grid-3">
        <SummaryCard
          label="Total Goal Targets"
          value={formatINR(totalTargets)}
          meta={`${goals.length} active financial ${goals.length === 1 ? 'goal' : 'goals'}`}
          icon={Target}
          accentNavy
        />
        <SummaryCard
          label="Portfolio Assigned to Goals"
          value={formatINR(totalAssigned)}
          valueTone={isDoubleCounted ? 'negative' : 'default'}
          meta={`Out of ${formatINR(availableCapital)} investable capital`}
          icon={Target}
          iconTone={isDoubleCounted ? 'red' : 'emerald'}
        />
        <SummaryCard
          label={isDoubleCounted ? 'Over-Assigned (Double Count)' : 'Unassigned Capital'}
          value={formatINR(Math.abs(remainingUnassigned))}
          valueTone={isDoubleCounted ? 'negative' : 'positive'}
          meta={
            isDoubleCounted
              ? 'Reduce assigned savings to avoid double-counting'
              : 'Available to assign to goals'
          }
          icon={AlertTriangle}
          iconTone={isDoubleCounted ? 'red' : 'emerald'}
        />
      </div>

      {/* Double-counting Warning */}
      {isDoubleCounted && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={19} style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <div className="alert-title">Double-Counting Detected</div>
            <div>
              You have assigned <strong>{formatINR(totalAssigned)}</strong> across goals, which
              exceeds your available capital of <strong>{formatINR(availableCapital)}</strong> by{' '}
              <strong>{formatINR(totalAssigned - availableCapital)}</strong>. Avoid counting the
              same rupee toward multiple goals.
            </div>
          </div>
        </div>
      )}

      {/* Header Action Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 className="card-title">Your Financial Goals</h2>
          <p className="card-subtitle">
            Assign specific portions of your capital to each goal. Progress bars are planning aids,
            not guarantees.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openAddModal}>
          <Plus size={16} />
          Add New Goal
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', color: '#64748b' }}>
          No financial goals yet. Click <strong>Add New Goal</strong> to start planning.
        </div>
      ) : (
        <div className="goals-grid">
          {goals.map((goal) => {
            const target = Math.max(1, Number(goal.targetAmount) || 1);
            const assigned = Math.max(0, Number(goal.assignedAmount) || 0);
            const remaining = Math.max(0, target - assigned);
            const pct = Math.min(100, (assigned / target) * 100);
            const rawPct = (assigned / target) * 100;
            const alignment = evaluateGoalHorizon(goal.horizonYears, metrics.portfolioRiskScore);

            return (
              <div key={goal.id} className="goal-card">
                <div className="goal-header">
                  <div>
                    <h3 className="goal-name">{goal.name}</h3>
                    <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: 2 }}>
                      Horizon: <strong>{goal.horizonYears}</strong>{' '}
                      {goal.horizonYears === 1 ? 'year' : 'years'}
                      {goal.notes ? ` · ${goal.notes}` : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 2 }}>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => openEditModal(goal)}
                      aria-label={`Edit ${goal.name}`}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn danger"
                      onClick={() => onDeleteGoal(goal.id)}
                      aria-label={`Delete ${goal.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="goal-stats">
                  <div>
                    <div className="goal-stat-label">Target</div>
                    <div className="goal-stat-val tabular">{formatINR(goal.targetAmount)}</div>
                  </div>
                  <div>
                    <div className="goal-stat-label">Assigned</div>
                    <div className="goal-stat-val tabular" style={{ color: '#234B3A' }}>
                      {formatINR(assigned)}
                    </div>
                  </div>
                  <div>
                    <div className="goal-stat-label">Remaining</div>
                    <div className="goal-stat-val tabular">{formatINR(remaining)}</div>
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.77rem',
                      marginBottom: 5,
                    }}
                  >
                    <span style={{ color: '#475569', fontWeight: 500 }}>Funding Progress</span>
                    <strong className="tabular" style={{ color: '#234B3A' }}>
                      {formatPercent(rawPct, 1)} funded
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: pct >= 100 ? '#234B3A' : '#C8785A',
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    paddingTop: 8,
                    borderTop: '1px solid #E4DDD0',
                    fontSize: '0.76rem',
                  }}
                >
                  <span
                    className={`badge ${
                      alignment.tone === 'amber'
                        ? 'badge-amber'
                        : alignment.tone === 'emerald'
                        ? 'badge-emerald'
                        : 'badge-neutral'
                    }`}
                  >
                    {alignment.status}
                  </span>
                  <span style={{ color: '#64748b', textAlign: 'right' }}>{alignment.note}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="alert alert-info">
        <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: '0.79rem' }}>
          Goal funding indicators track how much of your current capital is earmarked for each
          target. They are planning aids only and do not guarantee reaching the target amount.
        </div>
      </div>

      {/* Add/Edit Goal Modal */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-panel" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="card-title">{editingId ? 'Edit Financial Goal' : 'Add Financial Goal'}</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body section-stack" style={{ gap: 14 }}>
                {formError && <div className="alert alert-danger">{formError}</div>}

                <div>
                  <label className="field-label" htmlFor="goal-name">
                    Goal Name
                  </label>
                  <input
                    id="goal-name"
                    type="text"
                    className="input"
                    placeholder="e.g. Postgraduate Degree"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="grid-2" style={{ gap: 12 }}>
                  <div>
                    <label className="field-label" htmlFor="goal-target">
                      Target Amount (₹)
                    </label>
                    <div className="input-group">
                      <span className="input-prefix">₹</span>
                      <input
                        id="goal-target"
                        type="number"
                        min="1"
                        step="1000"
                        className="input with-prefix tabular"
                        value={form.targetAmount}
                        onChange={(e) => setForm((p) => ({ ...p, targetAmount: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="goal-assigned">
                      Assigned Savings (₹)
                    </label>
                    <div className="input-group">
                      <span className="input-prefix">₹</span>
                      <input
                        id="goal-assigned"
                        type="number"
                        min="0"
                        step="1000"
                        className="input with-prefix tabular"
                        value={form.assignedAmount}
                        onChange={(e) => setForm((p) => ({ ...p, assignedAmount: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="field-label" htmlFor="goal-horizon">
                    Time Horizon (Years)
                  </label>
                  <input
                    id="goal-horizon"
                    type="number"
                    min="1"
                    max="60"
                    step="1"
                    className="input tabular"
                    value={form.horizonYears}
                    onChange={(e) => setForm((p) => ({ ...p, horizonYears: e.target.value }))}
                  />
                </div>

                <div>
                  <label className="field-label" htmlFor="goal-notes">
                    Short Note (Optional)
                  </label>
                  <input
                    id="goal-notes"
                    type="text"
                    className="input"
                    placeholder="e.g. Low-volatility funds preferred"
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update Goal' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
