import React from 'react';
import { cards } from '../../theme';

type CardVariant = 'base' | 'interactive' | 'flat' | 'compact';

interface CardProps {
  variant?: CardVariant;
  children: React.ReactNode;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export function Card({
  variant = 'base',
  children,
  style,
  onClick,
}: CardProps) {
  const baseStyle = variant === 'compact'
    ? { ...cards.base, ...cards.compact }
    : cards[variant] || cards.base;

  return (
    <div
      style={{ ...baseStyle, ...style }}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  action?: React.ReactNode;
}

export function CardHeader({ title, action }: CardHeaderProps) {
  return (
    <div style={cards.header}>
      <h3 style={cards.title}>{title}</h3>
      {action}
    </div>
  );
}

interface CardBodyProps {
  children: React.ReactNode;
}

export function CardBody({ children }: CardBodyProps) {
  return <div style={cards.body}>{children}</div>;
}

interface CardFooterProps {
  children: React.ReactNode;
}

export function CardFooter({ children }: CardFooterProps) {
  return <div style={cards.footer}>{children}</div>;
}
