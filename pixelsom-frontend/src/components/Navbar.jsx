import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaSignOutAlt, FaUserCircle } from "react-icons/fa";
import { clearAuthSession, getCurrentUser, getToken, isAuthenticated, setAuthSession } from "../utils/auth";
import { fetchMe } from "../services/authApi";

function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getCurrentUser());
  const loggedIn = isAuthenticated();
  const admin = user?.role === "admin";

  useEffect(() => {
    const syncUser = async () => {
      if (!getToken()) return;

      try {
        const res = await fetchMe();
        const freshUser = res?.user || null;
        if (freshUser) {
          setAuthSession(getToken(), freshUser);
          setUser(freshUser);
        }
      } catch {
        // keep current local session if /me fails temporarily
      }
    };

    syncUser();
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="flex justify-between items-center px-10 py-4 bg-white shadow-md">
      <Link to="/" className="flex items-center gap-3">
        <img src="/pixelsom-logo.svg" alt="PixelSom" className="h-10 w-auto" />
      </Link>

      <div className="flex items-center gap-6">
        <Link to="/" className="hover:text-purple-600">Home</Link>
        <Link to="/categories" className="hover:text-purple-600">Categories</Link>
        {admin && <Link to="/admin/upload" className="hover:text-purple-600">Admin Upload</Link>}

        {loggedIn ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-700">{user?.name || "User"}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 bg-slate-200 text-slate-800 px-4 py-2 rounded-xl hover:bg-slate-300"
            >
              <FaSignOutAlt /> Logout
            </button>
          </div>
        ) : (
          <Link to="/login" className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-xl hover:bg-purple-700">
            <FaUserCircle />
            Login
          </Link>
        )}
      </div>
    </div>
  );
}

export default Navbar;
