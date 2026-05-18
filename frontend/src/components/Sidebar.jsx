// Sidebar navigation
import clsx from "clsx";
import { NavLink } from "react-router-dom";
import {
  IoHomeOutline,
  IoCalendarOutline,
  IoPeopleOutline,
  IoCarOutline,
  IoConstructOutline,
  IoSettingsOutline,
  IoLogOutOutline,
  IoBarChartOutline,
} from "react-icons/io5";

// IMPORTANT: switched to the correct auth hook
import { useAuth } from "../hooks/useAuth";

export default function Sidebar() {
  const { logout } = useAuth();

  // Shared link styles
  const linkBase =
    "px-3 py-2 rounded-[var(--radius-sm)] text-sm font-medium flex items-center gap-3 transition-colors";

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-[var(--bg)] border-r border-[var(--border)] p-6 flex flex-col">
      
      {/* App name */}
      <h1 className="text-xl font-semibold text-[var(--primary)] mb-4">
        ServAuto
      </h1>

      {/* Navigation */}
      <nav className="flex flex-col gap-2 flex-1">

        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            clsx(
              linkBase,
              isActive
                ? "bg-[var(--primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-primary)] hover:bg-[var(--surface)]"
            )
          }
        >
          <IoHomeOutline size={18} />
          Dashboard
        </NavLink>

        <NavLink
          to="/appointments"
          className={({ isActive }) =>
            clsx(
              linkBase,
              isActive
                ? "bg-[var(--primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-primary)] hover:bg-[var(--surface)]"
            )
          }
        >
          <IoCalendarOutline size={18} />
          Appointments
        </NavLink>

        {/* Divider */}
        <div className="border-t border-[var(--border)] my-3" />

        <NavLink
          to="/clients"
          className={({ isActive }) =>
            clsx(
              linkBase,
              isActive
                ? "bg-[var(--primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-primary)] hover:bg-[var(--surface)]"
            )
          }
        >
          <IoPeopleOutline size={18} />
          Clients
        </NavLink>

        <NavLink
          to="/vehicles"
          className={({ isActive }) =>
            clsx(
              linkBase,
              isActive
                ? "bg-[var(--primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-primary)] hover:bg-[var(--surface)]"
            )
          }
        >
          <IoCarOutline size={18} />
          Vehicles
        </NavLink>

        {/* Divider */}
        <div className="border-t border-[var(--border)] my-3" />

        <NavLink
          to="/mechanics"
          className={({ isActive }) =>
            clsx(
              linkBase,
              isActive
                ? "bg-[var(--primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-primary)] hover:bg-[var(--surface)]"
            )
          }
        >
          <IoConstructOutline size={18} />
          Mechanics
        </NavLink>

        <NavLink
          to="/services"
          className={({ isActive }) =>
            clsx(
              linkBase,
              isActive
                ? "bg-[var(--primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-primary)] hover:bg-[var(--surface)]"
            )
          }
        >
          <IoSettingsOutline size={18} />
          Services
        </NavLink>

        {/* Divider */}
        <div className="border-t border-[var(--border)] my-3" />

        <NavLink
          to="/reports"
          className={({ isActive }) =>
            clsx(
              linkBase,
              isActive
                ? "bg-[var(--primary)] text-[var(--text-inverse)]"
                : "text-[var(--text-primary)] hover:bg-[var(--surface)]"
            )
          }
        >
          <IoBarChartOutline size={18} />
          Reports
        </NavLink>
      </nav>

      {/* Logout button */}
      <div className="mt-auto border-t border-[var(--border)] pt-4">
        <button
          onClick={logout}
          className={clsx(
            linkBase,
            "w-full text-left text-[var(--text-primary)] hover:bg-[var(--surface)]"
          )}
        >
          <IoLogOutOutline size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}