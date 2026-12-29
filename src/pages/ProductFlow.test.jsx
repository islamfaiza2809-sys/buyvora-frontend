import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import api from "../api/api";
import ProductCard from "../components/ProductCard";
import ProductDetails from "./ProductDetails";
import Shop from "./Shop";

jest.mock(
  "react-router-dom",
  () => {
    let currentParams;
    const React = jest.requireActual("react");
    return {
      Link: ({ to, children, ...props }) =>
        React.createElement("a", { ...props, href: to }, children),
      useNavigate: () => (path) =>
        globalThis.window.history.pushState({}, "", path),
      useParams: () => ({
        id: globalThis.window.location.pathname.split("/").pop(),
      }),
      useSearchParams: () => {
        const nextParams = new URLSearchParams(globalThis.window.location.search);
        if (!currentParams || currentParams.toString() !== nextParams.toString()) {
          currentParams = nextParams;
        }
        return [currentParams, jest.fn()];
      },
    };
  },
  { virtual: true }
);

const mockAddToCart = jest.fn();

jest.mock("../api/api", () => ({
  __esModule: true,
  default: { get: jest.fn(), defaults: { baseURL: "https://api.example.test" } },
}));

jest.mock("../context/CartContext", () => ({
  useCart: () => ({ addToCart: mockAddToCart }),
}));

beforeEach(() => {
  api.get.mockReset();
  mockAddToCart.mockReset();
  window.history.pushState({}, "", "/");
});

test("Shop applies category and search query filters to API products", async () => {
  api.get.mockResolvedValue({
    data: [
      {
        _id: "coat-id",
        name: "Winter Coat",
        description: "Warm jacket",
        category: { name: "Clothing" },
      },
      {
        _id: "shoe-id",
        name: "Running Shoe",
        description: "Lightweight",
        category: { name: "Shoes" },
      },
    ],
  });

  window.history.pushState({}, "", "/shop?category=Clothing&search=coat");
  render(<Shop />);

  expect(await screen.findByText("Winter Coat")).toBeInTheDocument();
  expect(screen.queryByText("Running Shoe")).not.toBeInTheDocument();
});

test("Shop sorts real API products by ascending price", async () => {
  api.get.mockResolvedValue({
    data: [
      { _id: "coat-id", name: "Winter Coat", price: "Rs. 2,500" },
      { _id: "shoe-id", name: "Running Shoe", price: 1800 },
      { _id: "bag-id", name: "Leather Bag", price: 3200 },
    ],
  });

  render(<Shop />);

  await screen.findByText("Winter Coat");
  fireEvent.change(screen.getByRole("combobox", { name: /sort products/i }), {
    target: { value: "price-asc" },
  });

  const productNames = screen
    .getAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent);
  expect(productNames).toEqual(["Running Shoe", "Winter Coat", "Leather Bag"]);
});

test("ProductCard does not navigate or add an item without a product ID", () => {
  render(<ProductCard product={{ name: "Unidentified product", price: 10 }} />);

  expect(screen.getByRole("button", { name: /view details/i })).toBeDisabled();
  expect(screen.getByRole("button", { name: /add to cart/i })).toBeDisabled();
});

test("ProductCard navigates with the Mongo product ID", () => {
  render(
    <ProductCard
      product={{ _id: "mongo-product-id", name: "Winter Coat", price: 10 }}
    />
  );

  fireEvent.click(screen.getByRole("button", { name: /view details/i }));
  expect(window.location.pathname).toBe("/product/mongo-product-id");
});

test("ProductCard shows category labels for existing products without category data", () => {
  render(
    <ProductCard
      product={{
        _id: "kid-product-id",
        name: "Educational Toy",
        price: 2300,
        image: "/products/kids-toy.png",
      }}
    />
  );

  expect(screen.getByText("Kids")).toBeInTheDocument();
});

test("ProductDetails does not request an invalid product ID", async () => {
  window.history.pushState({}, "", "/product/undefined");
  render(<ProductDetails />);

  expect(await screen.findByText("This product has an invalid ID.")).toBeInTheDocument();
  expect(api.get).not.toHaveBeenCalled();
});

test("ProductDetails displays saved attributes and hides unavailable fields", async () => {
  const product = {
    _id: "attribute-product-id",
    name: "Classic Jacket",
    price: 3200,
    category: { name: "Clothing" },
    attributes: {
      sizes: ["S", "M"],
      colors: ["Black"],
      fabric: "Cotton",
      emptyValue: "",
    },
  };
  api.get.mockImplementation((path) =>
    path === "/products/attribute-product-id"
      ? Promise.resolve({ data: product })
      : Promise.resolve({ data: [] })
  );

  window.history.pushState({}, "", "/product/attribute-product-id");
  render(<ProductDetails />);

  expect(await screen.findByText("Details that matter")).toBeInTheDocument();
  expect(screen.getByText("Sizes")).toBeInTheDocument();
  expect(screen.getByText("S, M")).toBeInTheDocument();
  expect(screen.getByText("Fabric")).toBeInTheDocument();
  expect(screen.getByText("Cotton")).toBeInTheDocument();
  expect(screen.queryByText("Empty Value")).not.toBeInTheDocument();
});

test("ProductDetails shows a not-found state for a missing API product", async () => {
  api.get.mockRejectedValue({ response: { status: 404 } });

  window.history.pushState({}, "", "/product/missing-id");
  render(<ProductDetails />);

  expect(await screen.findByText("Product not found. It may have been removed.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /retry/i })).toBeInTheDocument();
  await waitFor(() => expect(api.get).toHaveBeenCalledWith("/products/missing-id"));
});

test("ProductDetails supports image selection, quantity, cart, and related products", async () => {
  const product = {
    _id: "product-id",
    name: "Leather Trail Shoe",
    price: 2500,
    description: "A comfortable everyday shoe.",
    category: { name: "Shoes" },
    image: "/shoe-front.jpg",
    images: ["/shoe-front.jpg", "/shoe-side.jpg"],
  };
  const relatedProduct = {
    _id: "related-id",
    name: "Leather City Shoe",
    price: 2200,
    category: { name: "Shoes" },
  };
  api.get.mockImplementation((path) => {
    if (path === "/products/product-id") {
      return Promise.resolve({ data: product });
    }
    return Promise.resolve({ data: [product, relatedProduct] });
  });

  window.history.pushState({}, "", "/product/product-id");
  const { container } = render(<ProductDetails />);

  expect(
    await screen.findByRole("heading", { name: "Leather Trail Shoe", level: 1 })
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /show product image 2/i }));
  expect(screen.getByRole("img", { name: "Leather Trail Shoe" })).toHaveAttribute(
    "src",
    "/shoe-side.jpg"
  );
  fireEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
  fireEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
  fireEvent.click(container.querySelector(".product-information .product-primary-button"));

  expect(mockAddToCart).toHaveBeenCalledWith(product, 3);
  expect(await screen.findByText("Leather City Shoe")).toBeInTheDocument();
});
