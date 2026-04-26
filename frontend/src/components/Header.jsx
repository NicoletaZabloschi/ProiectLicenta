// Header component
import { useAuth } from "../context/AuthContext";
import { useLocation } from "react-router-dom";

export default function Header() {
  const { user } = useAuth();
  const location = useLocation();

  // Page titles mapped by route
  const titles = {
    "/dashboard": "Dashboard",
    "/appointments": "Appointments",
    "/clients": "Clients",
    "/vehicles": "Vehicles",
    "/mechanics": "Mechanics",
    "/services": "Services",
    "/reports": "Reports",
  };

  const pageTitle = titles[location.pathname] || "ServAuto";

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-[var(--border)] bg-[var(--bg)]">
      {/* Page title */}
      <h1 className="text-lg font-semibold text-[var(--primary)]">
        {pageTitle}
      </h1>

      {/* User */}
      <div className="flex items-center gap-4">
        <span className="text-[var(--text-primary)] font-medium">
          Hello, {user?.username || "Admin"}!
        </span>
      </div>
    </header>
  );
}