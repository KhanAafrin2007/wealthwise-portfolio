import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Calendar, TrendingUp, IndianRupee, Info } from 'lucide-react';
import SummaryCard from './SummaryCard';
import {
  formatCompactINR,
  formatINR,
  formatINRSigned,
  formatSignedPercent,
} from '../utils/format';
import { buildScenarioComparisonSeries, sanitizeAllocation } from '../utils/calculations';

const HORIZONS = [1, 3, 5, 10];

function ProjectionTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip-box">
      <div className="tooltip-title">{label === 'Now' ? 'Initial Capital' : `End of ${label}`}</div>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="tabular"
          style={{ display: 'flex', justifyContent: 'space-between', gap: 14, color: entry.color }}
        >
          <span>{entry.name}:</span>
          <strong>{formatINR(entry.value)}</strong>
        </div>
      ))}
    </div>
  );
}

export default function FutureProjection({
  metrics,
  horizonYears,
  enableContributions,
  monthlyContribution,
  scenarioLabel,
  onChangeHorizon,
  onToggleContributions,
  onChangeMonthlyContribution,
}) {
  const annualContribution = enableContributions ? monthlyContribution * 12 : 0;

  const comparison = buildScenarioComparisonSeries({
    metrics,
    years: horizonYears,
    annualContribution,
  });

  const active = comparison.current;

  return (
    <div className="section-stack">
      {/* Controls Bar */}
      <div className="card card-padded">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <h2 className="card-title">Select Projection Horizon</h2>
            <p className="card-subtitle">
              Compounds each asset category individually using its assumed annual return rate.
            </p>
          </div>
          <div className="segmented" role="group" aria-label="Projection time horizon">
            {HORIZONS.map((yr) => (
              <button
                key={yr}
                type="button"
                className={`segmented-btn ${horizonYears === yr ? 'active' : ''}`}
                onClick={() => onChangeHorizon(yr)}
              >
                {yr} {yr === 1 ? 'Year' : 'Years'}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Contribution Toggle */}
        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: '1px solid #E4DDD0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              cursor: 'pointer',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#234B3A',
            }}
          >
            <input
              type="checkbox"
              checked={enableContributions}
              onChange={(e) => onToggleContributions(e.target.checked)}
              style={{ width: 16, height: 16, accentColor: '#234B3A' }}
            />
            Include optional recurring monthly contributions (distributed proportionally)
          </label>
          {enableContributions && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Monthly:</span>
              <div className="input-group" style={{ width: 140 }}>
                <span className="input-prefix">₹</span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  className="input with-prefix tabular"
                  value={monthlyContribution}
                  onChange={(e) => {
                    const parsed = sanitizeAllocation(e.target.value);
                    if (parsed !== null) onChangeMonthlyContribution(parsed);
                  }}
                  aria-label="Monthly recurring contribution in INR"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="kpi-grid">
        <SummaryCard
          label="Initial Capital"
          value={formatINR(active.initialValue)}
          meta={
            enableContributions && monthlyContribution > 0
              ? `Total invested: ${formatINR(active.totalInvested)}`
              : 'No extra contributions assumed'
          }
          icon={IndianRupee}
          accentNavy
        />
        <SummaryCard
          label="Selected Horizon"
          value={`${horizonYears} ${horizonYears === 1 ? 'Year' : 'Years'}`}
          meta={`Active model: ${scenarioLabel}`}
          icon={Calendar}
        />
        <SummaryCard
          label="Hypothetical Future Value"
          value={formatINR(active.futureValue)}
          valueTone={active.estimatedGain >= 0 ? 'positive' : 'negative'}
          meta={
            active.effectiveCAGR !== null
              ? `Effective CAGR: ${formatSignedPercent(active.effectiveCAGR, 2)}`
              : 'Includes recurring contributions'
          }
          icon={TrendingUp}
          iconTone={active.estimatedGain >= 0 ? 'emerald' : 'red'}
        />
        <SummaryCard
          label="Estimated Gain / Loss"
          value={formatINRSigned(active.estimatedGain)}
          valueTone={active.estimatedGain >= 0 ? 'positive' : 'negative'}
          meta="Before taxes, inflation & fees"
          icon={TrendingUp}
          iconTone={active.estimatedGain >= 0 ? 'emerald' : 'red'}
        />
      </div>

      {/* Multi-Scenario Line Chart */}
      <div className="card card-padded">
        <div className="card-header-clean">
          <div>
            <h2 className="card-title">Scenario Comparison Growth Chart ({horizonYears}Y)</h2>
            <p className="card-subtitle">
              Comparing Conservative, Moderate, Optimistic, and your active return assumptions.
            </p>
          </div>
        </div>
        <div style={{ width: '100%', height: 310 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={comparison.combinedSeries}
              margin={{ top: 10, right: 18, left: 6, bottom: 8 }}
            >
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
                width={62}
                domain={['auto', 'auto']}
              />
              <Tooltip content={<ProjectionTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line
                type="monotone"
                dataKey="optimistic"
                name="Optimistic"
                stroke="#234B3A"
                strokeWidth={2.2}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="moderate"
                name="Moderate"
                stroke="#5B6B54"
                strokeWidth={2.4}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="conservative"
                name="Conservative"
                stroke="#C09658"
                strokeWidth={2}
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="current"
                name="Your Current Model"
                stroke="#C8785A"
                strokeWidth={2.4}
                strokeDasharray="6 4"
                dot={{ r: 3 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Scenario Endpoint Cards */}
        <div className="scenario-grid" style={{ marginTop: 14 }}>
          {[
            { key: 'conservative', label: 'Conservative', color: '#C09658', data: comparison.conservative },
            { key: 'moderate', label: 'Moderate', color: '#5B6B54', data: comparison.moderate },
            { key: 'optimistic', label: 'Optimistic', color: '#234B3A', data: comparison.optimistic },
          ].map((item) => (
            <div
              key={item.key}
              style={{
                border: '1px solid #E4DDD0',
                borderTop: `3px solid ${item.color}`,
                borderRadius: 9,
                padding: '13px 15px',
                background: '#FBF9F4',
              }}
            >
              <div style={{ fontSize: '0.77rem', fontWeight: 700, color: '#50564F' }}>
                {item.label} ({horizonYears}Y)
              </div>
              <div
                className="tabular font-serif"
                style={{ fontSize: '1.22rem', fontWeight: 600, color: '#234B3A', marginTop: 2 }}
              >
                {formatINR(item.data.futureValue)}
              </div>
              <div
                className="tabular"
                style={{
                  fontSize: '0.77rem',
                  fontWeight: 600,
                  color: item.data.estimatedGain >= 0 ? '#234B3A' : '#A23F30',
                  marginTop: 2,
                }}
              >
                {formatINRSigned(item.data.estimatedGain)} gain/loss
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category Compounding Breakdown */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Category-by-Category Compounding Breakdown ({horizonYears}Y)</h2>
            <p className="card-subtitle">
              Formula per category: <code>FV = Amount × (1 + annual return)^years</code>
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Investment Category</th>
                <th className="num">Starting Amount</th>
                <th className="num">Annual Rate</th>
                <th className="num">Total Contributed</th>
                <th className="num">Est. Future Value</th>
                <th className="num">Est. Gain / Loss</th>
              </tr>
            </thead>
            <tbody>
              {active.categoryProjections.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="asset-cell">
                      <span className="asset-dot" style={{ background: item.color }} />
                      <span className="asset-name">{item.name}</span>
                    </div>
                  </td>
                  <td className="num tabular">{formatINR(item.amount)}</td>
                  <td
                    className="num tabular"
                    style={{
                      fontWeight: 600,
                      color: item.usedRatePercent >= 0 ? '#234B3A' : '#A23F30',
                    }}
                  >
                    {formatSignedPercent(item.usedRatePercent, 2)}
                  </td>
                  <td className="num tabular">{formatINR(item.contributed)}</td>
                  <td className="num tabular" style={{ fontWeight: 700 }}>
                    {formatINR(item.finalValue)}
                  </td>
                  <td
                    className="num tabular"
                    style={{
                      fontWeight: 600,
                      color: item.gain >= 0 ? '#234B3A' : '#A23F30',
                    }}
                  >
                    {formatINRSigned(item.gain)}
                  </td>
                </tr>
              ))}
              {metrics.unallocatedCash > 0 && (
                <tr style={{ background: '#FBF3E4' }}>
                  <td>
                    <div className="asset-cell">
                      <span className="asset-dot" style={{ background: '#D8D1C4' }} />
                      <span className="asset-name">Unallocated Cash Balance</span>
                    </div>
                  </td>
                  <td className="num tabular">{formatINR(metrics.unallocatedCash)}</td>
                  <td className="num tabular">
                    {formatSignedPercent(metrics.unallocatedRatePercent, 2)}
                  </td>
                  <td className="num tabular">{formatINR(metrics.unallocatedCash)}</td>
                  <td className="num tabular" style={{ fontWeight: 700 }}>
                    {formatINR(
                      metrics.unallocatedCash *
                        Math.pow(1 + metrics.unallocatedRatePercent / 100, horizonYears)
                    )}
                  </td>
                  <td className="num tabular">
                    {formatINRSigned(
                      metrics.unallocatedCash *
                        Math.pow(1 + metrics.unallocatedRatePercent / 100, horizonYears) -
                        metrics.unallocatedCash
                    )}
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr>
                <td>Total Projected Portfolio</td>
                <td className="num tabular">{formatINR(active.initialValue)}</td>
                <td className="num tabular">—</td>
                <td className="num tabular">{formatINR(active.totalInvested)}</td>
                <td className="num tabular">{formatINR(active.futureValue)}</td>
                <td
                  className="num tabular"
                  style={{ color: active.estimatedGain >= 0 ? '#234B3A' : '#A23F30' }}
                >
                  {formatINRSigned(active.estimatedGain)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Mandatory Hypothetical Projection Disclaimer */}
      <div className="alert alert-info">
        <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: '0.8rem' }}>
          <strong>Important Projection Assumptions:</strong> These projections are purely
          hypothetical and assume returns remain constant each year in a simplified annual
          compounding model. Actual market returns fluctuate, and inflation, taxes, fees, or losses
          can significantly reduce real outcomes. No additional contributions are assumed unless you
          enable the option above. Displayed future values are not guaranteed.
        </div>
      </div>
    </div>
  );
}
