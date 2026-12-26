import { useState, useEffect, useRef } from 'react';
import { Pencil, Check, X, AlertCircle } from 'lucide-react';
import { formatINR } from '../utils/format';
import { parseBudgetInput } from '../utils/calculations';

/**
 * Prominent inline editor for Total Available Capital (budget).
 * Supports clicking the displayed amount or pressing "Edit Budget", direct
 * typing (with or without commas / ₹ symbol), Enter/Escape shortcuts, and
 * strict inline validation.
 */
function BudgetInlineForm({ totalCapital, variant, onCommitBudget, onCancel }) {
  const [draft, setDraft] = useState(String(totalCapital));
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = parseBudgetInput(draft);
    if (!result.valid) {
      setError(result.error);
      inputRef.current?.focus();
      return;
    }
    onCommitBudget(result.value);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <form className={`budget-editor-form ${variant}`} onSubmit={handleSubmit} noValidate>
      <label className="budget-editor-label" htmlFor={`budget-input-${variant}`}>
        Total Available Capital (INR)
      </label>
      <div className="budget-editor-row">
        <div className="input-group budget-input-wrap">
          <span className="input-prefix">₹</span>
          <input
            ref={inputRef}
            id={`budget-input-${variant}`}
            type="text"
            inputMode="numeric"
            className={`input with-prefix tabular budget-input ${error ? 'input-error' : ''}`}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. 7,50,000"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `budget-error-${variant}` : undefined}
          />
        </div>
        <div className="budget-editor-actions">
          <button type="submit" className="btn btn-primary btn-sm">
            <Check size={14} />
            Save
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            <X size={14} />
            Cancel
          </button>
        </div>
      </div>
      {error ? (
        <div id={`budget-error-${variant}`} className="budget-editor-error" role="alert">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      ) : (
        <div className="budget-editor-hint">
          Enter amounts such as 3,00,000, 7,50,000, or ₹10,00,000. Existing allocations remain
          preserved.
        </div>
      )}
    </form>
  );
}

export default function BudgetEditor({
  totalCapital,
  isEditingExternal,
  onEditingChange,
  onSaveBudget,
  variant = 'hero',
}) {
  const [internalEditing, setInternalEditing] = useState(false);

  const isControlled = typeof isEditingExternal === 'boolean';
  const isEditing = isControlled ? isEditingExternal : internalEditing;

  const setEditing = (next) => {
    if (isControlled) {
      onEditingChange?.(next);
    } else {
      setInternalEditing(next);
    }
  };

  if (isEditing) {
    return (
      <BudgetInlineForm
        key={`edit-${totalCapital}`}
        totalCapital={totalCapital}
        variant={variant}
        onCommitBudget={(newAmount) => {
          onSaveBudget(newAmount);
          setEditing(false);
        }}
        onCancel={() => setEditing(false)}
      />
    );
  }

  return (
    <div className={`budget-display ${variant}`}>
      <button
        type="button"
        className="budget-amount-trigger tabular"
        onClick={() => setEditing(true)}
        title="Click to edit Total Available Capital"
        aria-label={`Total Available Capital is ${formatINR(totalCapital)}. Click to edit.`}
      >
        <span>{formatINR(totalCapital)}</span>
        <span className="budget-pencil-chip" aria-hidden="true">
          <Pencil size={13} />
        </span>
      </button>
      <button
        type="button"
        className={`btn btn-sm ${variant === 'hero' ? 'btn-terracotta-outline' : 'btn-secondary'}`}
        onClick={() => setEditing(true)}
      >
        <Pencil size={13} />
        Edit Budget
      </button>
    </div>
  );
}
