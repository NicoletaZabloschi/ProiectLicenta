// Login page
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState(""); // Username input
  const [password, setPassword] = useState(""); // Password input
  const [error, setError] = useState("");       // Error message

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login(username, password);
      navigate("/dashboard");
    } catch {
      setError("Invalid username or password");
    }
  };

  return (
    <div className="w-full h-screen flex items-center justify-center bg-[var(--bg)]">
      <form
        onSubmit={handleSubmit}
        className="bg-[var(--bg-card)] shadow-[var(--shadow-lg)] p-8 rounded-[var(--radius-lg)] w-96 border border-[var(--border)]"
      >
        {/* Title */}
        <h1 className="text-2xl font-semibold text-[var(--primary)] mb-6">
          Login
        </h1>

        {/* Error message */}
        {error && (
          <p className="text-[var(--danger)] mb-4 text-sm">{error}</p>
        )}

        {/* Username */}
        <div className="mb-4">
          <label className="block text-sm mb-1 text-[var(--text-primary)]">
            Username
          </label>
          <input
            type="text"
            className="w-full p-2 border border-[var(--border)] rounded-[var(--radius-sm)] bg-[var(--bg)] text-[var(--text-primary)] outline-none focus:border-[var(--primary)] transition"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        {/* Password */}
        <div className="mb-6">
          <label className="block text-sm mb-1 text-[var(--text-primary)]">
            Password
          </label>
          <input
            type="password"
            className="w-full p-2 border border-[var(--border)] rounded-[var(--radius-sm)] bg-[var(--bg)] text-[var(--text-primary)] outline-none focus:border-[var(--primary)] transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {/* Submit button */}
        <button
          type="submit"
          className="w-full py-2 bg-[var(--primary)] text-[var(--text-inverse)] rounded-[var(--radius-sm)] hover:opacity-90 transition"
        >
          Login
        </button>
      </form>
    </div>
  );
}