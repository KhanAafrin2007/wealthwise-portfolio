import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import { Info, Droplets } from 'lucide-react';
import { SCENARIOS } from '../data/defaults';
import {
  formatINR,
  formatINRSigned,
  formatPercent,
  formatSignedPercent,
} from '../utils/format';
import { sanitizeRate } from '../utils/calculations';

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

function ScatterTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="tooltip-box">
      <div className="tooltip-title">{item.name}</div>
      <div className="tabular">Illustrative Risk Score: <strong>{item.riskScore} / 10</strong> ({item.riskLevel})</div>
      <div className="tabular">Assumed Return: <strong>{formatSignedPercent(item.ratePercent, 2)}</strong></div>
      <div className="tabular">Allocated: <strong>{formatINR(item.amount)}</strong></div>
    </div>
  );
}

export default function RiskReturn({
  metrics,
  scenario,
  unallocatedRate,
  onSelectScenario,
  onUpdateRate,
  onUpdateUnallocatedRate,
}) {
  const handleRateInput = (id, raw) => {
    const parsed = sanitizeRate(raw);
    if (parsed === null) return;
    onUpdateRate(id, parsed);
  };

  const handleUnallocInput = (raw) => {
    const parsed = sanitizeRate(raw);
    if (parsed === null) return;
    onUpdateUnallocatedRate(parsed);
  };

  return (
    <div className="section-stack">
      {/* Scenario Selector & Expected Return Calculator */}
      <div className="card card-padded">
        <div className="card-header-clean">
          <div>
            <h2 className="card-title">Expected-Return Calculator &amp; Scenarios</h2>
            <p className="card-subtitle">
              Select an illustrative preset or customize any category return assumption below.
            </p>
          </div>
          <span className="badge badge-navy">
            {scenario === 'custom' ? 'Custom Assumptions' : `${SCENARIOS[scenario]?.label} Scenario`}
          </span>
        </div>

        <div className="scenario-grid">
          {Object.values(SCENARIOS).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`scenario-card ${scenario === item.id ? 'active' : ''}`}
              onClick={() => onSelectScenario(item.id)}
            >
              <div className="scenario-title">
                <span>{item.label}</span>
                {scenario === item.id && <span className="badge badge-emerald">Active</span>}
              </div>
              <div className="scenario-desc">{item.description}</div>
            </button>
          ))}
        </div>

        {/* Summary Output Strip */}
        <div
          style={{
            marginTop: 16,
            padding: '15px 18px',
            borderRadius: 10,
            background: '#FBF9F4',
            border: '1px solid #E4DDD0',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 14,
          }}
        >
          <div>
            <div className="kpi-label">Weighted Return (1 Yr)</div>
            <div
              className="tabular font-serif"
              style={{
                fontSize: '1.28rem',
                fontWeight: 600,
                color: metrics.weightedAnnualReturn >= 0 ? '#234B3A' : '#A23F30',
              }}
            >
              {formatSignedPercent(metrics.weightedAnnualReturn, 2)}
            </div>
          </div>
          <div>
            <div className="kpi-label">Est. 1-Year Portfolio Value</div>
            <div
              className="tabular font-serif"
              style={{ fontSize: '1.28rem', fontWeight: 600, color: '#234B3A' }}
            >
              {formatINR(metrics.estimatedPortfolioValue)}
            </div>
          </div>
          <div>
            <div className="kpi-label">Estimated Gain / Loss</div>
            <div
              className="tabular font-serif"
              style={{
                fontSize: '1.28rem',
                fontWeight: 600,
                color: metrics.estimatedGain >= 0 ? '#234B3A' : '#A23F30',
              }}
            >
              {formatINRSigned(metrics.estimatedGain)}
            </div>
          </div>
          <div>
            <div className="kpi-label">Unallocated Cash Rate</div>
            <div className="input-group" style={{ maxWidth: 115, marginTop: 3 }}>
              <input
                type="number"
                step="0.25"
                min="-50"
                max="50"
                className="input with-suffix tabular"
                style={{ padding: '5px 24px 5px 9px', fontSize: '0.84rem' }}
                value={unallocatedRate}
                onChange={(e) => handleUnallocInput(e.target.value)}
                aria-label="Assumed annual return on unallocated cash"
              />
              <span className="input-suffix">%</span>
            </div>
          </div>
        </div>

        {/* Editable Rates Table */}
        <div className="table-wrap" style={{ marginTop: 14 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Investment Category</th>
                <th className="num">Allocated (₹)</th>
                <th className="num">Weight %</th>
                <th style={{ width: 155 }}>Assumed Return (%)</th>
                <th className="num">Est. Gain / Loss</th>
                <th className="num">Est. 1-Yr Value</th>
              </tr>
            </thead>
            <tbody>
              {metrics.breakdown.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="asset-cell">
                      <span className="asset-dot" style={{ background: item.color }} />
                      <span className="asset-name">{item.name}</span>
                    </div>
                  </td>
                  <td className="num tabular">{formatINR(item.amount)}</td>
                  <td className="num tabular">{formatPercent(item.percentage, 1)}</td>
                  <td>
                    <div className="input-group">
                      <input
                        type="number"
                        step="0.25"
                        min="-90"
                        max="100"
                        className="input with-suffix tabular"
                        value={item.ratePercent}
                        onChange={(e) => handleRateInput(item.id, e.target.value)}
                        aria-label={`Assumed annual return for ${item.name}`}
                      />
                      <span className="input-suffix">%</span>
                    </div>
                  </td>
                  <td
                    className="num tabular"
                    style={{
                      fontWeight: 600,
                      color: item.estimatedGain >= 0 ? '#234B3A' : '#A23F30',
                    }}
                  >
                    {formatINRSigned(item.estimatedGain)}
                  </td>
                  <td className="num tabular" style={{ fontWeight: 600 }}>
                    {formatINR(item.estimatedOneYearValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="alert alert-info" style={{ marginTop: 14 }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.79rem' }}>
            All rates are <strong>illustrative assumptions, not guaranteed returns or current market
            quotations</strong>. Negative returns are included in the Conservative scenario to
            reflect market-linked downside risk. Actual returns are affected by taxes, fees,
            inflation, and volatility. Insurance premiums are never included in return math.
          </div>
        </div>
      </div>

      {/* Risk vs Return Scatter Chart */}
      <div className="card card-padded">
        <div className="card-header-clean">
          <div>
            <h2 className="card-title">Risk vs. Assumed Return Profile</h2>
            <p className="card-subtitle">
              X-axis uses an illustrative relative risk score (1–10), not a statistical probability
              of loss. Bubble size reflects allocated capital.
            </p>
          </div>
        </div>
        <div style={{ width: '100%', height: 290 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 16, right: 24, left: 6, bottom: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E4DDD0" />
              <XAxis
                type="number"
                dataKey="riskScore"
                name="Risk Score"
                domain={[0, 10]}
                tickCount={6}
                tick={{ fill: '#50564F', fontSize: 11 }}
                label={{
                  value: 'Illustrative Relative Risk Score (1 = Lowest, 10 = Highest)',
                  position: 'insideBottom',
                  offset: -10,
                  fill: '#6F756C',
                  fontSize: 11,
                }}
              />
              <YAxis
                type="number"
                dataKey="ratePercent"
                name="Return"
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#50564F', fontSize: 11 }}
                label={{
                  value: 'Assumed Return (%)',
                  angle: -90,
                  position: 'insideLeft',
                  fill: '#6F756C',
                  fontSize: 11,
                }}
              />
              <ZAxis type="number" dataKey="amount" range={[180, 950]} />
              <ReferenceLine y={0} stroke="#A8B5A0" strokeDasharray="4 4" />
              <Tooltip content={<ScatterTooltip />} />
              <Scatter data={metrics.breakdown} isAnimationActive={false}>
                {metrics.breakdown.map((entry) => (
                  <Cell key={entry.id} fill={entry.color} fillOpacity={0.85} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px 16px',
            marginTop: 4,
            justifyContent: 'center',
            fontSize: '0.77rem',
            color: '#475569',
          }}
        >
          {metrics.breakdown.map((item) => (
            <span key={item.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span className="asset-dot" style={{ background: item.color }} />
              {item.shortName}
            </span>
          ))}
        </div>
      </div>

      {/* Concise Risk, Return & Product Comparison Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Product Risk, Return &amp; Trade-Off Comparison</h2>
            <p className="card-subtitle">
              Individual products inside each category can differ substantially in risk and liquidity.
            </p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Risk Level</th>
                <th className="num">Est. Return</th>
                <th>Horizon</th>
                <th>Key Advantage</th>
                <th>Key Limitation</th>
              </tr>
            </thead>
            <tbody>
              {metrics.breakdown.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="asset-name">{item.name}</div>
                    <div className="asset-desc">{item.nuance}</div>
                  </td>
                  <td>
                    <span className={`badge ${getRiskBadge(item.riskLevel)}`}>
                      {item.riskLevel}
                    </span>
                  </td>
                  <td
                    className="num tabular"
                    style={{
                      fontWeight: 600,
                      color: item.ratePercent >= 0 ? '#234B3A' : '#A23F30',
                    }}
                  >
                    {formatSignedPercent(item.ratePercent, 2)}
                  </td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.8rem' }}>{item.horizon}</td>
                  <td style={{ fontSize: '0.8rem', color: '#234B3A', maxWidth: 220 }}>
                    {item.advantage}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: '#74281D', maxWidth: 220 }}>
                    {item.limitation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Liquidity Comparison Cards */}
      <div className="card card-padded">
        <div className="card-header-clean">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Droplets size={18} color="#234B3A" />
            <div>
              <h2 className="card-title">Liquidity &amp; Access Comparison</h2>
              <p className="card-subtitle">
                Typical withdrawal timelines under normal conditions and practical constraints.
              </p>
            </div>
          </div>
        </div>
        <div className="liquidity-grid">
          {metrics.breakdown.map((item) => (
            <div key={item.id} className="liquidity-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.86rem', color: '#234B3A' }}>{item.shortName}</strong>
                <span className="badge badge-navy">{item.liquidity}</span>
              </div>
              <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#C8785A' }}>
                {item.liquidityTime}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#50564F', lineHeight: 1.45 }}>
                {item.liquidityNote}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
