import React from 'react';
import { buttons } from '../../theme';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'link';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const variantStyle = buttons[variant];
  const sizeStyle = buttons.sizes[size];

  const combinedStyle: React.CSSProperties = {
    ...variantStyle,
    ...sizeStyle,
    ...(disabled ? variantStyle.disabled : {}),
    ...style,
  };

  return (
    <button
      style={combinedStyle}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
