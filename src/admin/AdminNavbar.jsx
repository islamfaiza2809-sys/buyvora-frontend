import { FaBars, FaTimes } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

function AdminNavbar({ isMenuOpen, onMenuToggle }) {
  const { user } = useAuth();
  const adminName = user?.name || "Administrator";
  const initials = adminName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header className="admin-navbar">
      <button
        type="button"
        className="admin-menu-toggle"
        aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={isMenuOpen}
        onClick={onMenuToggle}
      >
        {isMenuOpen ? <FaTimes /> : <FaBars />}
      </button>
      <div className="admin-navbar-heading">
        <p>BUYVORA <span>/</span> ADMINISTRATION</p>
        <h1>Workspace</h1>
      </div>
      <div className="admin-navbar-user">
        <span className="admin-avatar" aria-hidden="true">{initials || "A"}</span>
        <span>
          <strong>{adminName}</strong>
          <small>Administrator</small>
        </span>
      </div>
    </header>
  );
}

export default AdminNavbar;
