import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  FaBoxOpen,
  FaChartPie,
  FaLayerGroup,
  FaSignOutAlt,
  FaShoppingBag,
  FaUsers,
} from "react-icons/fa";

const navigationItems = [
  { to: "/admin", label: "Overview", icon: FaChartPie, end: true },
  { to: "/admin/categories", label: "Categories", icon: FaLayerGroup },
  { to: "/admin/products", label: "Products", icon: FaBoxOpen },
  { to: "/admin/orders", label: "Orders", icon: FaShoppingBag },
  { to: "/admin/users", label: "Users", icon: FaUsers },
];

function AdminSidebar({ isOpen, onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className={`admin-sidebar${isOpen ? " is-open" : ""}`}>
      <NavLink to="/" className="admin-brand" onClick={onClose}>
        <span className="admin-brand-mark">B</span>
        <span>
          <strong>BUYVORA</strong>
          <small>ADMIN CONSOLE</small>
        </span>
      </NavLink>

      <p className="admin-nav-label">WORKSPACE</p>
      <nav aria-label="Admin navigation">
        {navigationItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `admin-nav-link${isActive ? " active" : ""}`
            }
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="admin-logout"
      >
        <FaSignOutAlt aria-hidden="true" />
        <span>Sign out</span>
      </button>
    </aside>
  );
}

export default AdminSidebar;
