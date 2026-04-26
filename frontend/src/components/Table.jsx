// Table component
import React from "react";
import clsx from "clsx";

const Table = ({ columns = [], data = [], actions, className = "" }) => {
  return (
    <div
      className={clsx(
        "overflow-hidden shadow-[var(--shadow-md)] border border-[var(--border)] bg-[var(--bg)]",
        className
      )}
    >
      <table className="w-full border-collapse text-[var(--text-primary)]">
        {/* Header */}
        <thead className="bg-[var(--surface)]">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={clsx(
                  "px-4 py-3 font-semibold border-b border-[var(--border)] text-left",
                  col.className,
                  col.width && `w-[${col.width}]`
                )}
              >
                {col.label}
              </th>
            ))}

            {actions && (
              <th className="px-4 py-3 font-semibold border-b border-[var(--border)] text-center w-[120px]">
                Actions
              </th>
            )}
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {data.map((row, index) => (
            <tr
              key={index}
              className={clsx(
                index % 2 === 0
                  ? "bg-[var(--bg)]"
                  : "bg-[var(--surface)]",
                "hover:bg-[var(--table-hover)] transition-colors"
              )}
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={clsx(
                    "px-4 py-3 border-b border-[var(--border)]",
                    col.className,
                    col.width && `w-[${col.width}]`
                  )}
                >
                  {row[col.key]}
                </td>
              ))}

              {actions && (
                <td className="px-4 py-3 border-b border-[var(--border)] text-center w-[120px]">
                  {actions(row)}
                </td>
              )}
            </tr>
          ))}

          {/* Empty state */}
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length + (actions ? 1 : 0)}
                className="text-center py-6 text-[var(--text-muted)]"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;