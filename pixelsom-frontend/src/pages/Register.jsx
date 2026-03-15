import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authApi";
import { setAuthSession } from "../utils/auth";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const res = await registerUser({ name, email, password });
      setAuthSession(res.token, res.user);
      navigate("/");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-purple-900 px-4">
      <form onSubmit={handleRegister} className="bg-white p-6 rounded-lg w-full max-w-sm">
        <h2 className="text-2xl mb-4 font-bold">Sign Up</h2>

        <input
          type="text"
          placeholder="Name"
          className="w-full p-2 mb-3 border rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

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
          placeholder="Password (min 6)"
          className="w-full p-2 mb-3 border rounded"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        {message && <p className="text-sm text-red-600 mb-3">{message}</p>}

        <button disabled={loading} className="w-full bg-purple-700 text-white p-2 rounded disabled:opacity-60">
          {loading ? "Creating..." : "Register"}
        </button>

        <p className="text-sm mt-3 text-slate-600">
          Already have account? <Link className="text-purple-700" to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}


