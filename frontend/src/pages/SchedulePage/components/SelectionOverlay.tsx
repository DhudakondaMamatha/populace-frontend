interface SelectionOverlayProps {
  leftPosition: number;
  width: number;
}

export function SelectionOverlay({ leftPosition, width }: SelectionOverlayProps) {
  return (
    <div
      className="selection-overlay"
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: `${leftPosition}px`,
        width: `${width}px`,
        backgroundColor: 'rgba(59, 130, 246, 0.25)',
        border: '2px solid rgb(59, 130, 246)',
        borderRadius: '4px',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    />
  );
}
