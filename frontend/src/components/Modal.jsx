// Modal component
import React from "react";
import clsx from "clsx";

const Modal = ({ open, onClose, title, children, className = "", width = "max-w-2xl" }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 z-40 pointer-events-auto"
        onClick={onClose}
      />

      {/* Modal box */}
      <div
        className={clsx(
          `relative bg-[var(--surface)] text-[var(--text-primary)] rounded-[var(--radius-md)] shadow-[var(--shadow-md)] p-6 w-full ${width} animate-fadeIn z-50 pointer-events-auto`,
          className
        )}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3 right-3 text-[var(--text-primary)] hover:text-[var(--primary)] transition-colors"
        >
          ✕
        </button>

        {/* Content wrapper */}
        <div className="relative z-50">
          {title && (
            <h2 className="text-lg font-semibold mb-4 text-[var(--primary)]">
              {title}
            </h2>
          )}
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;