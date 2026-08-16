import type { SelectHTMLAttributes } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: SelectOption[];
  id: string;
}

export default function Select({
  label,
  options,
  id,
  className = '',
  ...props
}: SelectProps) {
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={id} className="form-label">
          {label}
        </label>
      )}
      <div className="relative w-full">
        <select
          id={id}
          className={`form-input w-full  border-beige-500 appearance-none cursor-pointer text-xs sm:text-s py-2.5 px-3 pr-8 truncate focus:border-grey-900  ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <span
          className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-grey-500 flex items-center"
          aria-hidden="true"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </span>
      </div>
    </div>
  );
}
