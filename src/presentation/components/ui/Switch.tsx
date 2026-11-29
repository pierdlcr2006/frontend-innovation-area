import React from 'react';

interface SwitchProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  labelledBy?: string;
  className?: string;
  readOnly?: boolean;
}

export function Switch({
  checked,
  onChange,
  disabled = false,
  id,
  labelledBy,
  className = '',
  readOnly = false,
}: SwitchProps) {
  const handleClick = (e: React.MouseEvent) => {
    if (readOnly) return;
    e.stopPropagation();
    if (!disabled && onChange) {
      onChange(!checked);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (readOnly || disabled) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (onChange) onChange(!checked);
    }
  };

  const baseStyles = `
    relative inline-flex h-7 w-12 shrink-0 items-center rounded-full
    transition-colors duration-200 ease-in-out
    ${checked ? 'bg-[var(--color-brand-500)]' : 'bg-[var(--color-brand-300)]'}
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
  `;

  if (readOnly) {
    return (
      <span
        className={`${baseStyles} cursor-default ${className}`}
        aria-hidden="true"
      >
        <span
          className={`
            pointer-events-none block h-5 w-7 rounded-full bg-white shadow-lg
            transition-transform duration-200 ease-[var(--ease-spring)]
            ${checked ? 'translate-x-[16px]' : 'translate-x-[4px]'}
          `}
        />
      </span>
    );
  }

  return (
    <div
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      id={id}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={`
        ${baseStyles}
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-500)]/30 focus-visible:ring-offset-2
        ${className}
      `}
    >
      <span
        className={`
          pointer-events-none block h-5 w-7 rounded-full bg-white shadow-lg ring-0
          transition-transform duration-200 ease-[var(--ease-spring)]
          ${checked ? 'translate-x-[16px]' : 'translate-x-[4px]'}
        `}
      />
    </div>
  );
}
