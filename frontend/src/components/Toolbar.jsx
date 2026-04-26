// Toolbar layout wrapper
import React from "react";
import clsx from "clsx";

export default function Toolbar({ left, right, className = "" }) {
  return (
    <div
      className={clsx(
        "flex items-center justify-between gap-4 w-full",
        className
      )}
    >
      {/* Left side (filters, search, inputs, etc.) */}
      <div className="flex items-center gap-6 flex-wrap">
        {left}
      </div>

      {/* Right side (actions, buttons, etc.) */}
      <div className="flex items-center gap-4">
        {right}
      </div>
    </div>
  );
}