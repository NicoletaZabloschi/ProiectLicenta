// Protected route wrapper
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // Still checking session: show loader
  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center text-[var(--text-primary)]">
        Loading...
      </div>
    );
  }

  // Not authenticated: redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated: render protected content
  return children;
}
