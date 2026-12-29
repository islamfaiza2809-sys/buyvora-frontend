import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

function Checkout() {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [orderError, setOrderError] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const placeOrder = async (event) => {
    event.preventDefault();
    setValidationError("");
    setOrderError("");

    if (!address.trim()) {
      setValidationError("Enter your full delivery address to continue.");
      return;
    }

    try {
      setLoading(true);

      await api.post("/orders", {
        items: cart,
        totalAmount: total,
        address,
      });

      clearCart();
      navigate("/");
    } catch {
      setOrderError("Your order could not be placed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="checkout-page">
      <nav className="checkout-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/cart">Shopping bag</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Checkout</span>
      </nav>

      <header className="checkout-page-header">
        <p className="checkout-eyebrow">Almost yours</p>
        <h1>Complete your order</h1>
        <p>Confirm your customer and delivery details before placing your order.</p>
      </header>

      <form className="checkout-layout" onSubmit={placeOrder} noValidate>
        <div className="checkout-form-panel">
          <section className="checkout-section">
            <p className="checkout-step">01</p>
            <h2>Customer information</h2>
            {user?.name || user?.email ? (
              <dl className="checkout-customer-details">
                {user.name && (
                  <div>
                    <dt>Name</dt>
                    <dd>{user.name}</dd>
                  </div>
                )}
                {user.email && (
                  <div>
                    <dt>Email</dt>
                    <dd>{user.email}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="checkout-guest-note">
                Guest checkout. Add your delivery address below to continue.
              </p>
            )}
          </section>

          <section className="checkout-section">
            <p className="checkout-step">02</p>
            <h2>Shipping information</h2>
            <label htmlFor="checkout-address">Full delivery address</label>
            <textarea
              id="checkout-address"
              className="checkout-address"
              placeholder="Street, building, city and any delivery instructions"
              value={address}
              onChange={(event) => {
                setAddress(event.target.value);
                if (event.target.value.trim()) setValidationError("");
              }}
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? "checkout-address-error" : undefined}
              required
            />
            {validationError && (
              <p className="checkout-validation-message" id="checkout-address-error" role="alert">
                {validationError}
              </p>
            )}
          </section>
          {orderError && (
            <p className="checkout-order-error" role="alert">
              {orderError}
            </p>
          )}
        </div>

        <aside className="checkout-summary-card" aria-label="Order summary">
          <p className="checkout-eyebrow">Your selection</p>
          <h2>Order summary</h2>

          <div className="checkout-summary-items">
            {cart.length > 0 ? (
              cart.map((item) => (
                <div className="checkout-summary-item" key={item._id}>
                  <div className="checkout-summary-item-image">
                    {(item.image || item.images?.[0]) && (
                      <img src={item.image || item.images[0]} alt="" />
                    )}
                  </div>
                  <div className="checkout-summary-item-info">
                    <span>{item.name}</span>
                    <small>Qty {item.qty}</small>
                  </div>
                  <strong>Rs. {item.price * item.qty}</strong>
                </div>
              ))
            ) : (
              <p className="checkout-empty-note">Your shopping bag is empty.</p>
            )}
          </div>

          <div className="checkout-totals">
            <div>
              <span>Items</span>
              <strong>{cart.length}</strong>
            </div>
            <div>
              <span>Subtotal</span>
              <strong>Rs. {total}</strong>
            </div>
            <div className="checkout-total">
              <span>Total</span>
              <strong>Rs. {total}</strong>
            </div>
          </div>

          <button
            className="checkout-btn"
            type="submit"
            disabled={loading}
          >
            {loading ? "Placing Order…" : "Place Order"}
          </button>
          <p className="checkout-secure-note">
            Your order will be submitted securely through Buyvora.
          </p>
        </aside>
      </form>
    </main>
  );
}

export default Checkout;
