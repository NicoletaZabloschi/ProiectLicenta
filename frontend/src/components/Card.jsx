// Card component
import React from "react";
import clsx from "clsx";

const Card = ({ children, className = "", padding = "md" }) => {
  // Padding options
  const paddings = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
  };

  return (
    <div
      className={clsx(
        "bg-[var(--surface)] text-[var(--text-primary)] shadow-[var(--shadow-md)] rounded-[var(--radius-md)]",
        paddings[padding],
        className
      )}
    >
      {children}
    </div>
  );
};

export default Card;