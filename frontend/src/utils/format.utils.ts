/**
 * Format currency amount
 */
export function formatCurrency(amount: number | null, currency = 'USD'): string {
  if (amount === null || amount === undefined) return '-';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format hours with decimal
 */
export function formatHours(hours: number | null): string {
  if (hours === null || hours === undefined) return '-';
  return `${hours.toFixed(1)} hrs`;
}

/**
 * Format percentage
 */
export function formatPercent(value: number, total: number): string {
  if (total === 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
}

/**
 * Format staff name
 */
export function formatStaffName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`;
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
}
