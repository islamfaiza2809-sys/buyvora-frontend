import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import api from "../api/api";
import Cart from "./Cart";
import Checkout from "./Checkout";

const mockCart = [
  {
    _id: "coat-id",
    name: "Winter Coat",
    image: "/coat.jpg",
    price: 2500,
    qty: 2,
  },
];
const mockClearCart = jest.fn();
const mockRemoveFromCart = jest.fn();
const mockUpdateQuantity = jest.fn();
const mockNavigate = jest.fn();

jest.mock(
  "react-router-dom",
  () => {
    const React = jest.requireActual("react");
    return {
      Link: ({ to, children, ...props }) =>
        React.createElement("a", { ...props, href: to }, children),
      useNavigate: () => mockNavigate,
    };
  },
  { virtual: true }
);

jest.mock("../api/api", () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

jest.mock("../context/CartContext", () => ({
  useCart: () => ({
    cart: mockCart,
    clearCart: mockClearCart,
    removeFromCart: mockRemoveFromCart,
    updateQuantity: mockUpdateQuantity,
  }),
}));

jest.mock("../context/AuthContext", () => ({
  useAuth: () => ({ user: { name: "Aisha Khan", email: "aisha@example.test" } }),
}));

beforeEach(() => {
  api.post.mockReset();
  mockClearCart.mockReset();
  mockRemoveFromCart.mockReset();
  mockUpdateQuantity.mockReset();
  mockNavigate.mockReset();
});

test("Cart provides functional quantity, removal, shopping, and checkout actions", () => {
  render(<Cart />);

  expect(screen.getAllByText("Rs. 5000")).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: /increase winter coat quantity/i }));
  expect(mockUpdateQuantity).toHaveBeenCalledWith("coat-id", 3);

  fireEvent.click(screen.getByRole("button", { name: /remove/i }));
  expect(mockRemoveFromCart).toHaveBeenCalledWith("coat-id");
  expect(screen.getByRole("link", { name: /continue shopping/i })).toHaveAttribute(
    "href",
    "/shop"
  );
  expect(screen.getByRole("link", { name: /continue to checkout/i })).toHaveAttribute(
    "href",
    "/checkout"
  );
});

test("Checkout validates the address and preserves the existing order request", async () => {
  api.post.mockResolvedValue({ data: { success: true } });
  render(<Checkout />);

  fireEvent.click(screen.getByRole("button", { name: /place order/i }));
  expect(
    screen.getByText("Enter your full delivery address to continue.")
  ).toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();

  fireEvent.change(screen.getByLabelText("Full delivery address"), {
    target: { value: "12 Garden Street, Lahore" },
  });
  fireEvent.click(screen.getByRole("button", { name: /place order/i }));

  await waitFor(() => {
    expect(api.post).toHaveBeenCalledWith("/orders", {
      items: mockCart,
      totalAmount: 5000,
      address: "12 Garden Street, Lahore",
    });
  });
  expect(mockClearCart).toHaveBeenCalledTimes(1);
  expect(mockNavigate).toHaveBeenCalledWith("/");
});
