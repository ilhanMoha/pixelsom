import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authApi";
import { setAuthSession } from "../utils/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const res = await loginUser({ email, password });
      setAuthSession(res.token, res.user);
      navigate("/");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-purple-900 px-4">
      <form onSubmit={handleLogin} className="bg-white p-6 rounded-lg w-full max-w-sm">
        <h2 className="text-2xl mb-4 font-bold">Login</h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 mb-3 border rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 mb-3 border rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {message && <p className="text-sm text-red-600 mb-3">{message}</p>}

        <button disabled={loading} className="w-full bg-purple-700 text-white p-2 rounded disabled:opacity-60">
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-sm mt-3 text-slate-600">
          No account? <Link className="text-purple-700" to="/register">Create one</Link>
        </p>
      </form>
    </div>
  );
}
