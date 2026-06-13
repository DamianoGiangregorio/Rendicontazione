// frontend/src/lib/format.js

export function fmt(n) {
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(n ?? 0);
}

export function fmtH(h) {
  return `${(+h || 0).toLocaleString('it-IT', { maximumFractionDigits: 1 })}h`;
}

export function pct(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}
