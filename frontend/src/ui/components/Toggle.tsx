interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  id?: string;
}

export function Toggle({
  checked,
  onChange,
  disabled = false,
  label,
  id,
}: ToggleProps) {
  const toggleId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <label className="flex items-center gap-3" style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}>
      <span className="toggle">
        <input
          type="checkbox"
          id={toggleId}
          className="toggle-input"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
        <span className="toggle-slider" />
      </span>
      {label && <span className="text-secondary">{label}</span>}
    </label>
  );
}
