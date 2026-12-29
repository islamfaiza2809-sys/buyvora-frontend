import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaChevronDown,
  FaSearch,
  FaShoppingBag,
  FaTimes,
  FaUser,
} from "react-icons/fa";
import { useCart } from "../context/CartContext";
import logo from "../assets/images/logo.png";

const categories = [
  "Clothing",
  "Electronics",
  "Furniture",
  "Beauty",
  "Kids",
  "Accessories",
  "Foods",
  "Shoes",
];

const primaryLinks = [
  { name: "Home", path: "/", end: true },
  { name: "Shop", path: "/shop" },
  { name: "About", path: "/about" },
  { name: "Contact", path: "/contact" },
];

function Navbar() {
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const navigate = useNavigate();
  const { cart } = useCart();

  const cartQuantity = cart.reduce((quantity, item) => {
    const itemQuantity = Number(item.qty);
    return (
      quantity +
      (Number.isFinite(itemQuantity) && itemQuantity > 0 ? itemQuantity : 1)
    );
  }, 0);
  const displayedQuantity = cartQuantity > 99 ? "99+" : cartQuantity;

  const closeMenus = () => {
    setMenuOpen(false);
    setCategoriesOpen(false);
    setAccountOpen(false);
  };

  useEffect(() => {
    if (!menuOpen && !categoriesOpen && !accountOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setCategoriesOpen(false);
        setAccountOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, categoriesOpen, accountOpen]);

  const submitSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (!query) return;

    navigate(`/shop?search=${encodeURIComponent(query)}`);
    closeMenus();
  };

  return (
    <nav
      className="navbar navbar-expand-lg navbar-custom buyvora-header sticky-top"
      aria-label="Main navigation"
    >
      <div className="container-fluid">
        <NavLink
          className="buyvora-brand"
          to="/"
          onClick={closeMenus}
          aria-label="Buyvora home"
        >
          <img src={logo} alt="" className="buyvora-brand-mark" />
          <span className="buyvora-wordmark">BUYVORA</span>
        </NavLink>

        <button
          className="buyvora-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="buyvora-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
        </button>

        <div
          className={`buyvora-nav-panel${menuOpen ? " is-open" : ""}`}
          id="buyvora-navigation"
        >
          <ul className="buyvora-primary-nav">
            {primaryLinks.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.end}
                  onClick={closeMenus}
                  className={({ isActive }) =>
                    `buyvora-nav-link${isActive ? " is-active" : ""}`
                  }
                >
                  {item.name}
                </NavLink>
              </li>
            ))}

            <li
              className={`buyvora-dropdown${categoriesOpen ? " is-open" : ""}`}
            >
              <button
                className="buyvora-nav-link buyvora-dropdown-toggle"
                type="button"
                aria-expanded={categoriesOpen}
                aria-controls="buyvora-category-menu"
                onClick={() => setCategoriesOpen((open) => !open)}
              >
                Categories
                <FaChevronDown aria-hidden="true" />
              </button>
              <ul className="buyvora-dropdown-menu" id="buyvora-category-menu">
                {categories.map((category) => (
                  <li key={category}>
                    <Link
                      to={`/shop?category=${encodeURIComponent(category)}`}
                      onClick={closeMenus}
                    >
                      {category}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          </ul>

          <div className="buyvora-header-actions">
            <form className="buyvora-search" onSubmit={submitSearch} role="search">
              <label className="visually-hidden" htmlFor="buyvora-search-input">
                Search products
              </label>
              <input
                id="buyvora-search-input"
                type="search"
                placeholder="Search products"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button type="submit" aria-label="Submit product search">
                <FaSearch aria-hidden="true" />
              </button>
            </form>

            <div
              className={`buyvora-account${accountOpen ? " is-open" : ""}`}
            >
              <button
                className="buyvora-icon-link"
                type="button"
                aria-label="Account options"
                aria-expanded={accountOpen}
                aria-controls="buyvora-account-menu"
                onClick={() => setAccountOpen((open) => !open)}
              >
                <FaUser aria-hidden="true" />
                <span>Account</span>
                <FaChevronDown className="buyvora-account-chevron" aria-hidden="true" />
              </button>
              <div className="buyvora-account-menu" id="buyvora-account-menu">
                <NavLink to="/login" onClick={closeMenus}>
                  Login
                </NavLink>
                <NavLink to="/register" onClick={closeMenus}>
                  Create account
                </NavLink>
              </div>
            </div>

            <Link
              className="buyvora-icon-link buyvora-cart-link"
              to="/cart"
              onClick={closeMenus}
              aria-label={`Shopping cart, ${cartQuantity} ${
                cartQuantity === 1 ? "item" : "items"
              }`}
            >
              <span className="buyvora-cart-icon">
                <FaShoppingBag aria-hidden="true" />
                <span className="buyvora-cart-count" aria-hidden="true">
                  {displayedQuantity}
                </span>
              </span>
              <span>Bag</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
