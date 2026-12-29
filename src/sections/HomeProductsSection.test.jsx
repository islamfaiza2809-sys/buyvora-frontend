import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import api from "../api/api";
import HomeProductsSection from "./HomeProductsSection";

jest.mock(
  "react-router-dom",
  () => ({ useNavigate: () => jest.fn() }),
  { virtual: true }
);

jest.mock("../api/api", () => ({
  __esModule: true,
  default: { get: jest.fn(), defaults: { baseURL: "https://api.example.test" } },
}));

jest.mock("../context/CartContext", () => ({
  useCart: () => ({ addToCart: jest.fn() }),
}));

beforeEach(() => {
  api.get.mockReset();
});

test("renders distinct featured and trending slices from the products API", async () => {
  api.get.mockResolvedValue({
    data: Array.from({ length: 6 }, (_, index) => ({
      _id: `product-${index + 1}`,
      name: `Catalog product ${index + 1}`,
      price: 100,
    })),
  });

  render(<HomeProductsSection />);

  expect(await screen.findByText("Catalog product 1")).toBeInTheDocument();
  expect(screen.getByText("Trending products")).toBeInTheDocument();
  expect(screen.getByText("Catalog product 5")).toBeInTheDocument();
  expect(screen.queryByText("Catalog product 6")).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledWith("/products");
});

test("can hide featured finds while keeping trending products visible", async () => {
  api.get.mockResolvedValue({
    data: Array.from({ length: 6 }, (_, index) => ({
      _id: `product-${index + 1}`,
      name: `Catalog product ${index + 1}`,
      price: 100,
    })),
  });

  render(<HomeProductsSection showFeatured={false} />);

  expect(await screen.findByText("Trending products")).toBeInTheDocument();
  expect(screen.queryByText("Featured finds")).not.toBeInTheDocument();
  expect(await screen.findByText("Catalog product 5")).toBeInTheDocument();
});

test("shows an API error and retries the products request", async () => {
  api.get
    .mockRejectedValueOnce({ response: { status: 404 } })
    .mockResolvedValueOnce({ data: [{ _id: "available", name: "Available product" }] });

  render(<HomeProductsSection />);

  expect(
    await screen.findByText("Products could not be found at the configured API URL.")
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /retry/i }));

  expect(await screen.findByText("Available product")).toBeInTheDocument();
  await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
});

test("reports a malformed filename-only response instead of treating it as an empty catalog", async () => {
  api.get.mockResolvedValue({ data: ["ExclusiveJackets.jpg"] });

  render(<HomeProductsSection />);

  expect(
    await screen.findByText("The products API returned an unexpected response.")
  ).toBeInTheDocument();
  expect(screen.queryByText("No products are available right now.")).not.toBeInTheDocument();
});
