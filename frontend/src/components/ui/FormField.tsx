import React, { useState } from 'react';
import { forms } from '../../theme';

interface FormFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  helperText?: string;
}

export function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  helperText,
}: FormFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const inputStyle: React.CSSProperties = {
    ...forms.input,
    ...(isFocused ? forms.input.focus : {}),
    ...(error ? forms.input.error : {}),
    ...(disabled ? forms.input.disabled : {}),
  };

  return (
    <div style={forms.fieldGroup as React.CSSProperties}>
      <label htmlFor={name} style={forms.label as React.CSSProperties}>
        {label}
        {required && <span style={forms.required as React.CSSProperties}>*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={inputStyle}
      />
      {error && <span style={forms.errorText as React.CSSProperties}>{error}</span>}
      {helperText && !error && (
        <span style={forms.helperText as React.CSSProperties}>{helperText}</span>
      )}
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  disabled?: boolean;
  error?: string;
}

export function SelectField({
  label,
  name,
  value,
  onChange,
  options,
  required = false,
  disabled = false,
  error,
}: SelectFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  const selectStyle: React.CSSProperties = {
    ...forms.select,
    ...(isFocused ? forms.input.focus : {}),
    ...(error ? forms.input.error : {}),
    ...(disabled ? forms.input.disabled : {}),
  };

  return (
    <div style={forms.fieldGroup as React.CSSProperties}>
      <label htmlFor={name} style={forms.label as React.CSSProperties}>
        {label}
        {required && <span style={forms.required as React.CSSProperties}>*</span>}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={selectStyle}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span style={forms.errorText as React.CSSProperties}>{error}</span>}
    </div>
  );
}
