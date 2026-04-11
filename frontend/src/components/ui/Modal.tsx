import React from 'react';
import { modals } from '../../theme';

type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  size?: ModalSize;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeOnOverlayClick?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  size = 'md',
  children,
  footer,
  closeOnOverlayClick = false,
}: ModalProps) {
  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    const isOverlayClick = e.target === e.currentTarget;
    const shouldClose = isOverlayClick && closeOnOverlayClick;

    if (shouldClose) {
      onClose();
    }
  };

  const containerStyle: React.CSSProperties = {
    ...(modals.container as React.CSSProperties),
    ...modals.sizes[size],
  };

  return (
    <div
      style={modals.overlay as React.CSSProperties}
      onClick={handleOverlayClick}
    >
      <div style={containerStyle}>
        <div style={modals.header as React.CSSProperties}>
          <h2 style={modals.title as React.CSSProperties}>{title}</h2>
          <button
            onClick={onClose}
            style={modals.closeButton as React.CSSProperties}
            aria-label="Close modal"
          >
            <CloseIcon />
          </button>
        </div>
        <div style={modals.body as React.CSSProperties}>
          {children}
        </div>
        {footer && (
          <div style={modals.footer as React.CSSProperties}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <line x1="4" y1="4" x2="16" y2="16" />
      <line x1="16" y1="4" x2="4" y2="16" />
    </svg>
  );
}
