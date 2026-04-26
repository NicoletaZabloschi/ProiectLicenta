// Input component
import React from "react";
import clsx from "clsx";

const Input = ({ label, error, className = "", ...props }) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      {/* Input label */}
      {label && (
        <label className="text-sm font-medium text-[var(--text-primary)]">
          {label}
        </label>
      )}

      {/* Input field */}
      <input
        className={clsx(
          "w-full px-4 py-2 rounded-[var(--radius-sm)] text-[var(--text-primary)] placeholder-[var(--text-muted)]",
          "border border-[var(--border)] bg-[var(--bg)] outline-none transition-colors duration-200",
          "focus:border-[var(--primary)]",
          error && "border-[var(--warning)] focus:border-[var(--warning)]",
          className
        )}
        {...props}
      />

      {/* Error message */}
      {error && (
        <span className="text-xs text-[var(--warning)]">{error}</span>
      )}
    </div>
  );
};

export default Input;