import { useCart } from "../context/CartContext";
import { Link } from "react-router-dom";

function Cart() {
  const { cart, removeFromCart, updateQuantity } = useCart();
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  return (
    <main className="cart-container">
      <header className="cart-header">
        <p className="cart-eyebrow">Your Buyvora selection</p>
        <h1 className="cart-title">Shopping Bag</h1>
        <p>Review your pieces before moving on to checkout.</p>
      </header>

      {cart.length === 0 ? (
        <section className="cart-empty-state">
          <h2>Your bag is taking a breather</h2>
          <p>Explore the collection and add something you love.</p>
          <Link to="/shop" className="cart-primary-link">
            Continue Shopping
          </Link>
        </section>
      ) : (
        <div className="cart-layout">
          <section className="cart-items" aria-label="Items in your shopping bag">
            {cart.map((item) => {
              const quantity = Number(item.qty) || 1;
              const productImage = item.image || item.images?.[0];
              return (
                <article className="cart-item" key={item._id}>
                  <Link
                    className="cart-item-image"
                    to={`/product/${encodeURIComponent(item._id)}`}
                    aria-label={`View ${item.name}`}
                  >
                    {productImage ? (
                      <img src={productImage} alt={item.name} />
                    ) : (
                      <span>Image unavailable</span>
                    )}
                  </Link>

                  <div className="cart-item-information">
                    <h2>{item.name}</h2>
                    <p className="cart-item-unit-price">Rs. {item.price} each</p>
                    <div className="cart-item-actions">
                      <div className="cart-quantity-control">
                        <button
                          type="button"
                          aria-label={`Decrease ${item.name} quantity`}
                          disabled={quantity <= 1}
                          onClick={() => updateQuantity(item._id, quantity - 1)}
                        >
                          −
                        </button>
                        <output aria-label={`${item.name} quantity`}>{quantity}</output>
                        <button
                          type="button"
                          aria-label={`Increase ${item.name} quantity`}
                          onClick={() => updateQuantity(item._id, quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        className="cart-remove-button"
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <p className="cart-item-total">
                    Rs. {item.price * quantity}
                  </p>
                </article>
              );
            })}
            <Link to="/shop" className="cart-continue-link">
              ← Continue Shopping
            </Link>
          </section>

          <aside className="cart-summary" aria-label="Order summary">
            <p className="cart-eyebrow">Order summary</p>
            <h2>Summary</h2>
            <div className="cart-summary-line">
              <span>{cart.length} {cart.length === 1 ? "item" : "items"}</span>
              <strong>Rs. {subtotal}</strong>
            </div>
            <div className="cart-summary-total">
              <span>Total</span>
              <strong>Rs. {subtotal}</strong>
            </div>
            <p className="cart-summary-note">
              Your total reflects the products and quantities in your bag.
            </p>
            <Link to="/checkout" className="cart-primary-link">
              Continue to Checkout
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
