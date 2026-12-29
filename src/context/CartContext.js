import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(
    JSON.parse(localStorage.getItem("cart")) || []
  );

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1) => {
    const quantityToAdd = Math.max(1, Math.floor(Number(quantity) || 1));
    const exist = cart.find(p => p._id === product._id);
    if (exist) {
      setCart(cart.map(p =>
        p._id === product._id ? { ...p, qty: p.qty + quantityToAdd } : p
      ));
    } else {
      setCart([...cart, { ...product, qty: quantityToAdd }]);
    }
  };

  const updateQuantity = (id, quantity) => {
    const updatedQuantity = Math.max(1, Math.floor(Number(quantity) || 1));
    setCart(currentCart =>
      currentCart.map(item =>
        item._id === id ? { ...item, qty: updatedQuantity } : item
      )
    );
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(p => p._id !== id));
  };

  const clearCart = () => setCart([]);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, updateQuantity, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
