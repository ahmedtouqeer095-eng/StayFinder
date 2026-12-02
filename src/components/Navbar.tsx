
import { Link, NavLink, useNavigate } from "react-router-dom";

import {
  Hotel,
  User,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { useEffect, useState } from "react";

function Navbar() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      setIsAdmin(data?.role === "admin");
    };

    checkAdmin();
  }, [user]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setMenuOpen(false);
    navigate("/login");
  };

  const displayName =
    user?.user_metadata?.full_name ||
    user?.email?.split("@")[0] ||
    "Account";

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar">
      <Link to="/" className="logo" onClick={closeMenu}>
        <div className="logo-icon">
          <Hotel size={23} />
        </div>
        <span>StayFinder</span>
      </Link>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <NavLink to="/" onClick={closeMenu}>Home</NavLink>
        <NavLink to="/hotels" onClick={closeMenu}>Explore Hotels</NavLink>
        <NavLink to="/my-bookings" onClick={closeMenu}>My Bookings</NavLink>

        {isAdmin && (
          <NavLink to="/admin" onClick={closeMenu}>
            <LayoutDashboard size={17} />
            Admin
          </NavLink>
        )}

        {user && (
          <button
            className="mobile-logout"
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Logout
          </button>
        )}
      </div>

      <div className="nav-actions">
        {!isLoading && (
          user ? (
            <>
              <span className="login-link">
                <User size={18} />
                {displayName}
              </span>

              <button
                className="signup-btn"
                type="button"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login-link">
                <User size={18} />
                Login
              </Link>

              <Link to="/register" className="signup-btn">
                Sign Up
              </Link>
            </>
          )
        )}
      </div>

      <button
        className="mobile-menu"
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>
    </nav>
  );
}

export default Navbar;
