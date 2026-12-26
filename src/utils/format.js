const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '₹0';
  return inrFormatter.format(Math.round(num));
}

export function formatINRSigned(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num === 0) return '₹0';
  return `${num > 0 ? '+' : '−'}${inrFormatter.format(Math.abs(Math.round(num)))}`;
}

export function formatINRPrecise(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '₹0';
  return inrDecimalFormatter.format(num);
}

export function formatCompactINR(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '₹0';
  const abs = Math.abs(num);
  const sign = num < 0 ? '−' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2)}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1)}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function formatPercent(value, decimals = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '0%';
  return `${num.toFixed(decimals)}%`;
}

export function formatSignedPercent(value, decimals = 2) {
  const num = Number(value);
  if (!Number.isFinite(num) || num === 0) return `0.${'0'.repeat(decimals)}%`;
  return `${num > 0 ? '+' : '−'}${Math.abs(num).toFixed(decimals)}%`;
}

export function formatTimeAgo(isoString) {
  if (!isoString) return 'Not saved yet';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
