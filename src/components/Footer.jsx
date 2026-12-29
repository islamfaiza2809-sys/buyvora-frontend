import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTwitter,
} from "react-icons/fa";

const footerGroups = [
  {
    title: "Quick Links",
    links: [
      { label: "Home", to: "/" },
      { label: "Shop", to: "/shop" },
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Shop",
    links: [
      { label: "Clothing", to: "/shop?cat=clothing" },
      { label: "Beauty", to: "/shop?cat=beauty" },
      { label: "Kids", to: "/shop?cat=kids" },
      { label: "Accessories", to: "/shop?cat=accessories" },
    ],
  },
  {
    title: "My Profile",
    links: [
      { label: "My Account", to: "/account" },
      { label: "Track Order", to: "/track-order" },
      { label: "My Cart", to: "/cart" },
      { label: "Order History", to: "/orders" },
    ],
  },
];

const socialIcons = [
  { label: "Instagram", Icon: FaInstagram },
  { label: "Facebook", Icon: FaFacebookF },
  { label: "LinkedIn", Icon: FaLinkedinIn },
  { label: "Twitter", Icon: FaTwitter },
];

function Footer() {
  return (
    <footer className="footer footer-luxury">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link className="footer-brand-logo" to="/" aria-label="Buyvora home">
              <span className="footer-brand-mark" aria-hidden="true">B</span>
              <span>BUYVORA</span>
            </Link>
            <p>Your one-stop shop for all categories.</p>

            <div className="footer-socials" aria-label="Social media">
              {socialIcons.map(({ label, Icon }) => (
                <span
                  className="footer-social-icon"
                  key={label}
                  role="img"
                  aria-label={label}
                >
                  <Icon aria-hidden="true" />
                </span>
              ))}
            </div>
          </div>

          <div className="footer-link-groups">
            {footerGroups.map(({ title, links }) => (
              <nav
                className="footer-link-group"
                key={title}
                aria-label={title}
              >
                <h2>{title}</h2>
                <ul>
                  {links.map(({ label, to }) => (
                    <li key={to}>
                      <Link to={to}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="footer-bottom footer-bottom-center">
          <p>Copyright © 2025 Buyvora. All rights reserved</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
