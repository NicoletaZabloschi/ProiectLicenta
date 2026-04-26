// Page container layout wrapper
export default function PageContainer({ title, children }) {
  return (
    <div className="flex flex-col gap-6">
      {/* Page title */}
      <h1 className="text-2xl font-semibold text-[var(--primary)]">
        {title}
      </h1>

      {/* Page content */}
      {children}
    </div>
  );
}