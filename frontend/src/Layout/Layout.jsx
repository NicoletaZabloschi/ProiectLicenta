// Main application layout
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { Outlet } from "react-router-dom";

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-[var(--bg)]">
      {/* Sidebar (fixed) */}
      <Sidebar />

      {/* Content area */}
      <div className="flex-1 flex flex-col ml-64">
        <Header />

        {/* Page content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}