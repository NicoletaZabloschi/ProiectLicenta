import axios from "axios";

export function useAuth() {
  const login = async (username, password) => {
    const res = await axios.post("http://localhost:5000/api/auth/login", {
      username,
      password,
    });

    if (!res.data.token) {
      throw new Error("No token received");
    }

    localStorage.setItem("token", res.data.token);
    return true;
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const getToken = () => {
    return localStorage.getItem("token");
  };

  return { login, logout, getToken };
}