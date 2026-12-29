import { render, screen, waitFor } from "@testing-library/react";
import api from "../../api/api";
import Dashboard from "./Dashboard";

jest.mock("../../api/api", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));
jest.mock(
  "react-router-dom",
  () => ({ Link: "a" }),
  { virtual: true }
);

describe("Admin dashboard", () => {
  beforeEach(() => {
    api.get.mockImplementation((endpoint) => {
      const responses = {
        "/products": [{ _id: "product-1" }, { _id: "product-2" }],
        "/orders": [
          {
            _id: "order-old-12345678",
            items: [{ name: "Older item" }],
            totalAmount: 12,
            status: "pending",
            createdAt: "2025-01-01T10:00:00.000Z",
          },
          {
            _id: "order-new-87654321",
            items: [{ name: "New item" }, { name: "Another item" }],
            totalAmount: 24,
            status: "completed",
            createdAt: "2025-02-01T10:00:00.000Z",
          },
        ],
        "/auth/users": [{ _id: "user-1" }],
        "/categories": [{ _id: "category-1" }],
      };

      return Promise.resolve({ data: responses[endpoint] });
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("uses live API collections for totals and lists newest orders first", async () => {
    const { container } = render(<Dashboard />);

    await waitFor(() => {
      expect(
        Array.from(container.querySelectorAll(".admin-stat-value")).map(
          (node) => node.textContent
        )
      ).toEqual(["2", "2", "1", "1"]);
    });

    expect(await screen.findByText("#87654321")).toBeTruthy();
    expect(screen.getByText("#12345678")).toBeTruthy();
    expect(api.get.mock.calls.map(([endpoint]) => endpoint)).toEqual([
      "/products",
      "/orders",
      "/auth/users",
      "/categories",
    ]);
  });

  it("does not count non-record product values as store analytics", async () => {
    api.get.mockImplementation((endpoint) =>
      Promise.resolve({
        data:
          endpoint === "/products"
            ? ["ExclusiveJackets.jpg"]
            : [{ _id: `${endpoint}-record` }],
      })
    );

    const { container } = render(<Dashboard />);

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(
      Array.from(container.querySelectorAll(".admin-stat-value")).map(
        (node) => node.textContent
      )
    ).toEqual(["—", "—", "—", "—"]);
  });
});
