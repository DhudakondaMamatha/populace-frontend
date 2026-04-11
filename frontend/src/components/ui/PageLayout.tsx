import React from 'react';
import { colors, typography, spacing } from '../../theme';

interface PageLayoutProps {
  title: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export function PageLayout({
  title,
  subtitle,
  headerAction,
  children,
}: PageLayoutProps) {
  const containerStyle: React.CSSProperties = {
    minHeight: '100vh',
    backgroundColor: colors.background.app,
    padding: spacing.page.paddingX,
  };

  const headerStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  };

  const titleStyle: React.CSSProperties = {
    ...typography.styles.pageTitle,
    color: colors.text.primary,
    margin: 0,
  };

  const subtitleStyle: React.CSSProperties = {
    ...typography.styles.bodyText,
    color: colors.text.secondary,
    marginTop: spacing.xxs,
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>{title}</h1>
          {subtitle && <p style={subtitleStyle}>{subtitle}</p>}
        </div>
        {headerAction}
      </div>
      {children}
    </div>
  );
}
