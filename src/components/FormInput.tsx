import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import styles from './FormInput.module.css';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, type = 'text', className = '', ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(!!props.value || !!props.defaultValue);
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : type;

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      props.onFocus?.(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      setHasValue(!!e.target.value);
      props.onBlur?.(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setHasValue(!!e.target.value);
      props.onChange?.(e);
    };

    // Derived states
    const active = isFocused || hasValue;
    const containerClasses = `
      ${styles.formInputContainer} 
      ${active ? styles.active : ''} 
      ${error ? styles.error : ''} 
      ${className}
    `.trim();

    return (
      <div className={containerClasses}>
        <div className={styles.inputFieldWrapper}>
          <label className={styles.floatingLabel}>
            {label}
          </label>
          <input
            ref={ref}
            type={inputType}
            className={styles.formInput}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onChange={handleChange}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              className={styles.passwordToggle}
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          )}
        </div>
        {/* Error message text space below input if needed, though they mostly use toast */}
        {/* But sometimes inline error happens too. */}
      </div>
    );
  }
);

FormInput.displayName = 'FormInput';
