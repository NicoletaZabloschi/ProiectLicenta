// Button component
import React from "react";
import clsx from "clsx";

const Button = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}) => {
  // Base button styles
  const baseStyles =
    "font-medium rounded-[var(--radius-sm)] transition-colors duration-200";

  // Button sizes
  const sizes = {
    sm: "px-8 py-2 text-sm",
    md: "px-10 py-2 text-base",
  };

  // Button variants
  const variants = {
    primary:
      "bg-[var(--primary)] text-[var(--text-inverse)] hover:bg-[var(--primary-hover)]",
    outline:
      "border border-[var(--primary)] text-[var(--primary)] bg-[var(--bg)] hover:bg-[var(--primary-hover)]",
    danger:
      "bg-[var(--warning)] text-[var(--text-inverse)] hover:bg-[var(--warning-hover)]",
  };

  return (
    <button
      className={clsx(baseStyles, sizes[size], variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
