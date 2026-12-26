import { X, ExternalLink, Info } from 'lucide-react';
import { OFFICIAL_SOURCES } from '../data/defaults';

export default function SourcesModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <Info size={19} color="#234B3A" />
            <h2 className="card-title" style={{ fontSize: '1.12rem' }}>
              Sources &amp; Illustrative Assumptions
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body section-stack">
          <div className="alert alert-info">
            <div>
              <div className="alert-title">Educational &amp; Illustrative Use Only</div>
              <div>
                All allocation amounts, annual return rates, risk scores (1–10), and projections in
                WealthWise are <strong>illustrative academic assumptions</strong> — not live market
                quotations, guaranteed returns, or personalized financial advice. Actual outcomes
                depend on market volatility, inflation, taxes, fees, and product selection.
              </div>
            </div>
          </div>

          <div>
            <div className="field-label" style={{ marginBottom: 8 }}>
              Official Regulatory &amp; Investor Education Resources
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {OFFICIAL_SOURCES.map((src) => (
                <div key={src.url} className="source-item">
                  <div>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="source-link"
                    >
                      {src.name}
                      <ExternalLink size={13} />
                    </a>
                    <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: 2 }}>
                      {src.note}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#475569' }}>
            <strong>Key Model Conventions:</strong>
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li>Insurance premiums are tracked separately and excluded from return calculations.</li>
              <li>One-year estimates use <code>Amount × (1 + rate)</code>.</li>
              <li>Future projections compound each category separately via <code>Amount × (1 + rate)^years</code>.</li>
              <li>Risk scores (1–10) represent illustrative relative volatility, not statistical loss probabilities.</li>
              <li>No additional recurring contributions are assumed unless enabled in Future Projection.</li>
            </ul>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
