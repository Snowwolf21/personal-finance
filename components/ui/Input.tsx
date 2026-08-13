import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  prefix?: string;
  id: string;
}

export default function Input({
  label,
  error,
  hint,
  prefix,
  id,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      {prefix ? (
        <div className="input-prefix-wrap">
          <span className="input-prefix" aria-hidden="true">{prefix}</span>
          <input
            id={id}
            className={`form-input ${error ? 'error' : ''} ${className}`}
            aria-describedby={
              error ? `${id}-error` : hint ? `${id}-hint` : undefined
            }
            aria-invalid={error ? 'true' : undefined}
            {...props}
          />
        </div>
      ) : (
        <input
          id={id}
          className={`form-input ${error ? 'error' : ''} ${className}`}
          aria-describedby={
            error ? `${id}-error` : hint ? `${id}-hint` : undefined
          }
          aria-invalid={error ? 'true' : undefined}
          {...props}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="form-error" role="alert">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="form-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
