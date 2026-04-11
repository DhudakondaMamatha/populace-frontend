import React from 'react';

type BadgeVariant =
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral'
  | 'allocated'
  | 'confirmed'
  | 'pending'
  | 'cancelled';

type BadgeSize = 'sm' | 'lg';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = 'neutral',
  size,
  children,
  className = '',
}: BadgeProps) {
  const classes = [
    'badge',
    `badge-${variant}`,
    size === 'lg' && 'badge-lg',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <span className={classes}>{children}</span>;
}

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const variant = getStatusVariant(status);
  const label = formatStatusLabel(status);

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}

function getStatusVariant(status: string): BadgeVariant {
  const normalized = status.toLowerCase().replace(/_/g, '');

  switch (normalized) {
    case 'active':
    case 'confirmed':
    case 'completed':
    case 'filled':
      return 'success';
    case 'pending':
    case 'partiallyfilled':
    case 'partial':
      return 'warning';
    case 'inactive':
    case 'cancelled':
    case 'declined':
      return 'error';
    case 'allocated':
      return 'info';
    case 'open':
    case 'unfilled':
      return 'neutral';
    default:
      return 'neutral';
  }
}

function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
