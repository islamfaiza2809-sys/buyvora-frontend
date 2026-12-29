import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { CartProvider, useCart } from "./CartContext";

function CartHarness() {
  const { cart, addToCart, updateQuantity } = useCart();
  const product = { _id: "quantity-product", name: "Test product" };

  return (
    <>
      <button onClick={() => addToCart(product, 3)}>Add three</button>
      <button onClick={() => updateQuantity(product._id, 2)}>Set two</button>
      <button onClick={() => addToCart(product)}>Add one</button>
      <output aria-label="Cart quantity">{cart[0]?.qty || 0}</output>
    </>
  );
}

beforeEach(() => {
  window.localStorage.removeItem("cart");
});

test("updates cart quantity and preserves the default one-unit increment", () => {
  render(
    <CartProvider>
      <CartHarness />
    </CartProvider>
  );

  fireEvent.click(screen.getByRole("button", { name: "Add three" }));
  expect(screen.getByLabelText("Cart quantity")).toHaveTextContent("3");

  fireEvent.click(screen.getByRole("button", { name: "Set two" }));
  expect(screen.getByLabelText("Cart quantity")).toHaveTextContent("2");

  fireEvent.click(screen.getByRole("button", { name: "Add one" }));
  expect(screen.getByLabelText("Cart quantity")).toHaveTextContent("3");
});
