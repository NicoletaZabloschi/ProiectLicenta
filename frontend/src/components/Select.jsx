// Select component
import React from "react";
import clsx from "clsx";

const Select = ({
  label,
  options,
  placeholder = "Select...",
  error,
  size = "md", // size variants
  className = "",
  children,
  ...props
}) => {
  // Width variants
  const sizeClasses = {
    sm: "w-[180px]", // small
    md: "w-full",    // default
    lg: "w-[280px]", // large
  };

  return (
    <div className={clsx("flex flex-col gap-1", sizeClasses[size], className)}>
      {/* Label */}
      {label && (
        <label className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
      )}

      {/* Select wrapper */}
      <div className="relative">
        <select
          className={clsx(
            "w-full px-4 py-2 rounded-[var(--radius-sm)] outline-none appearance-none transition-colors duration-200",
            "bg-[var(--bg)] text-[var(--text-primary)] border border-[var(--border)]",
            "focus:border-[var(--primary)]",
            error && "border-[var(--warning)] focus:border-[var(--warning)]"
          )}
          {...props}
        >
          {/* Placeholder */}
          <option
            value=""
            disabled
            hidden
            className="text-[var(--text-muted)] bg-[var(--bg)]"
          >
            {placeholder}
          </option>

          {/* Options */}
          {options &&
            options.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="text-[var(--text-primary)] bg-[var(--bg)]"
              >
                {opt.label}
              </option>
            ))}

          {/* Custom children fallback */}
          {!options && children}
        </select>

        {/* Dropdown arrow */}
        <span className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--text-muted)]">
          ▼
        </span>
      </div>

      {/* Error message */}
      {error && (
        <span className="text-xs text-[var(--warning)]">{error}</span>
      )}
    </div>
  );
};

export default Select;