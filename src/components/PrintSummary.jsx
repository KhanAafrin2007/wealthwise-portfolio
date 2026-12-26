import {
  formatINR,
  formatINRSigned,
  formatPercent,
  formatSignedPercent,
} from '../utils/format';

/**
 * Generates a crisp inline SVG doughnut chart so printing/PDF export never
 * clips or drops a responsive Recharts canvas/SVG.
 */
function PrintDonutSvg({ breakdown, total }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  if (total <= 0) {
    return (
      <svg width="140" height="140" viewBox="0 0 140 140" aria-label="Allocation chart">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#E4DDD0" strokeWidth="20" />
        <text x="70" y="74" textAnchor="middle" fontSize="11" fill="#6F756C">
          No Data
        </text>
      </svg>
    );
  }

  const slices = breakdown
    .filter((item) => item.amount > 0)
    .reduce((acc, item) => {
      const prevEnd = acc.length > 0 ? acc[acc.length - 1].end : 0;
      const sliceLength = (item.amount / total) * circumference;
      acc.push({ ...item, sliceLength, offset: -prevEnd, end: prevEnd + sliceLength });
      return acc;
    }, []);

  return (
    <svg width="140" height="140" viewBox="0 0 140 140" aria-label="Allocation chart">
      {slices.map((item) => (
        <circle
          key={item.id}
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={item.color}
          strokeWidth="22"
          strokeDasharray={`${item.sliceLength} ${circumference}`}
          strokeDashoffset={item.offset}
          transform="rotate(-90 70 70)"
        />
      ))}
      <text x="70" y="67" textAnchor="middle" fontSize="11" fontWeight="700" fill="#234B3A">
        {formatINR(total)}
      </text>
      <text x="70" y="81" textAnchor="middle" fontSize="8" fill="#6F756C">
        ALLOCATED
      </text>
    </svg>
  );
}

export default function PrintSummary({
  metrics,
  scenarioLabel,
  projectionResult,
  horizonYears,
  enableContributions,
  monthlyContribution,
  reportDate,
}) {

  return (
    <div className="print-only-report" aria-hidden="true">
      <div className="print-header">
        <div>
          <h1 className="print-title">WealthWise — Personal Investment Portfolio Summary</h1>
          <p className="print-sub">
            Illustrative {formatINR(metrics.totalCapital)} Portfolio Allocation &amp; Financial
            Planning Snapshot
          </p>
        </div>
        <div style={{ textAlign: 'right', fontSize: '10px', color: '#475569' }}>
          <div><strong>Date:</strong> {reportDate}</div>
          <div><strong>Scenario:</strong> {scenarioLabel}</div>
        </div>
      </div>

      <div className="print-kpi-row">
        <div className="print-kpi-box">
          <div className="print-kpi-label">Available Capital</div>
          <div className="print-kpi-val tabular">{formatINR(metrics.availableCapital)}</div>
        </div>
        <div className="print-kpi-box">
          <div className="print-kpi-label">Total Allocated</div>
          <div className="print-kpi-val tabular">
            {formatINR(metrics.totalAllocated)} ({formatPercent(metrics.allocatedPercent, 1)})
          </div>
        </div>
        <div className="print-kpi-box">
          <div className="print-kpi-label">Weighted Return (1 Yr)</div>
          <div className="print-kpi-val tabular">
            {formatSignedPercent(metrics.weightedAnnualReturn, 2)}
          </div>
        </div>
        <div className="print-kpi-box">
          <div className="print-kpi-label">Est. 1-Year Value</div>
          <div className="print-kpi-val tabular">{formatINR(metrics.estimatedPortfolioValue)}</div>
        </div>
      </div>

      <div className="print-section">
        <h3>1. Asset Allocation &amp; Return Assumptions</h3>
        <table className="print-table">
          <thead>
            <tr>
              <th>Investment Category</th>
              <th className="num">Allocated (₹)</th>
              <th className="num">Share %</th>
              <th className="num">Assumed Return</th>
              <th className="num">Est. 1-Yr Value</th>
              <th>Risk Level</th>
              <th>Liquidity</th>
            </tr>
          </thead>
          <tbody>
            {metrics.breakdown.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td className="num tabular">{formatINR(item.amount)}</td>
                <td className="num tabular">{formatPercent(item.percentage, 1)}</td>
                <td className="num tabular">{formatSignedPercent(item.ratePercent, 2)}</td>
                <td className="num tabular">{formatINR(item.estimatedOneYearValue)}</td>
                <td>{item.riskLevel}</td>
                <td>{item.liquidity}</td>
              </tr>
            ))}
            {metrics.unallocatedCash > 0 && (
              <tr>
                <td>Unallocated Cash Balance</td>
                <td className="num tabular">{formatINR(metrics.unallocatedCash)}</td>
                <td className="num tabular">
                  {formatPercent(
                    (metrics.unallocatedCash / Math.max(1, metrics.availableCapital)) * 100,
                    1
                  )}
                </td>
                <td className="num tabular">
                  {formatSignedPercent(metrics.unallocatedRatePercent, 2)}
                </td>
                <td className="num tabular">{formatINR(metrics.unallocatedOneYearValue)}</td>
                <td>Low</td>
                <td>Immediate</td>
              </tr>
            )}
            <tr style={{ fontWeight: 700, background: '#f8fafc' }}>
              <td>Total Portfolio</td>
              <td className="num tabular">{formatINR(metrics.totalAllocated)}</td>
              <td className="num tabular">{formatPercent(metrics.allocatedPercent, 1)}</td>
              <td className="num tabular">{formatSignedPercent(metrics.weightedAnnualReturn, 2)}</td>
              <td className="num tabular">{formatINR(metrics.estimatedPortfolioValue)}</td>
              <td>{metrics.riskLabel}</td>
              <td>—</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="print-section">
        <h3>2. Visual Allocation Breakdown</h3>
        <div className="print-chart-row">
          <PrintDonutSvg breakdown={metrics.breakdown} total={metrics.totalAllocated} />
          <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 18px' }}>
            {metrics.breakdown.map((item) => (
              <div
                key={item.id}
                style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      background: item.color,
                      display: 'inline-block',
                    }}
                  />
                  {item.shortName}
                </span>
                <span className="tabular" style={{ fontWeight: 600 }}>
                  {formatINR(item.amount)} ({formatPercent(item.percentage, 1)})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="print-section">
        <h3>3. Future Value Projection ({horizonYears} Years — Simplified Annual Compounding)</h3>
        <table className="print-table">
          <thead>
            <tr>
              <th>Projection Metric</th>
              <th className="num">Value</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Initial Capital (Base)</td>
              <td className="num tabular">{formatINR(projectionResult.initialValue)}</td>
            </tr>
            <tr>
              <td>Additional Recurring Contributions</td>
              <td className="num tabular">
                {enableContributions && monthlyContribution > 0
                  ? `${formatINR(monthlyContribution)} / month (${formatINR(
                      monthlyContribution * 12 * horizonYears
                    )} total)`
                  : 'None assumed'}
              </td>
            </tr>
            <tr>
              <td>Hypothetical Future Value after {horizonYears} Years</td>
              <td className="num tabular" style={{ fontWeight: 700 }}>
                {formatINR(projectionResult.futureValue)}
              </td>
            </tr>
            <tr>
              <td>Estimated Total Gain / Loss</td>
              <td className="num tabular">{formatINRSigned(projectionResult.estimatedGain)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="print-section">
        <h3>4. Insurance &amp; Financial Protection (Excluded from Investment Returns)</h3>
        <table className="print-table">
          <thead>
            <tr>
              <th>Term Life Premium</th>
              <th>Health Premium</th>
              <th>Investment-Linked</th>
              <th>Total Annual Budget</th>
              <th>Funding Treatment</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="tabular">{formatINR(metrics.insuranceSummary.termLife)}</td>
              <td className="tabular">{formatINR(metrics.insuranceSummary.health)}</td>
              <td className="tabular">{formatINR(metrics.insuranceSummary.investmentLinked)}</td>
              <td className="tabular" style={{ fontWeight: 700 }}>
                {formatINR(metrics.insuranceSummary.totalPremium)}
              </td>
              <td>
                {metrics.insuranceSummary.deductFromCapital
                  ? `Deducted from ${formatINR(metrics.totalCapital)} (${formatINR(
                      metrics.insuranceSummary.deductedAmount
                    )})`
                  : `Funded separately outside ${formatINR(metrics.totalCapital)}`}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="print-disclaimer">
        <strong>Disclaimer:</strong> This summary is prepared solely for academic and illustrative
        personal wealth planning. Return rates and risk scores are hypothetical assumptions rather
        than current market quotations or guaranteed returns. Actual outcomes can vary significantly
        due to market fluctuations, inflation, taxes, fees, and liquidity constraints.
      </div>
    </div>
  );
}
