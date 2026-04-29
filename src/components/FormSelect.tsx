import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import '../components/FormInput.css'; // Reusing the same float logic styles

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: { value: string; label: string }[];
  error?: string;
}

export const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ label, options, error, className = '', ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(!!props.value || !!props.defaultValue);

    const handleFocus = (e: React.FocusEvent<HTMLSelectElement>) => {
      setIsFocused(true);
      props.onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLSelectElement>) => {
      setIsFocused(false);
      setHasValue(!!e.target.value);
      props.onBlur?.(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setHasValue(!!e.target.value);
      props.onChange?.(e);
    };

    const active = isFocused || hasValue;
    const containerClasses = `
      form-input-container 
      ${active ? 'active' : ''} 
      ${error ? 'error' : ''} 
      ${className}
    `.trim();

    return (
      <div className={containerClasses}>
        <div className="input-field-wrapper" style={{ cursor: 'pointer' }}>
          <label className="floating-label">
            {label}
          </label>
          <select
            ref={ref}
            className="form-input"
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            style={{ appearance: 'none', cursor: 'pointer', paddingRight: '36px' }}
            {...props}
          >
            <option value="" disabled hidden></option> /* Invisible empty option allows float to drop if nothing selected */
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <div style={{ position: 'absolute', right: '12px', pointerEvents: 'none' }}>
            <ChevronDown size={20} color="#6C757D" />
          </div>
        </div>
      </div>
    );
  }
);

FormSelect.displayName = 'FormSelect';
