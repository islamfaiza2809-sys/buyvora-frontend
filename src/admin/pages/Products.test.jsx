import { render, screen, waitFor } from "@testing-library/react";
import api from "../../api/api";
import Products from "./Products";

jest.mock("../../api/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Admin products", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("shows a clear error instead of rendering non-record product values", async () => {
    api.get.mockImplementation((endpoint) =>
      endpoint === "/products"
        ? Promise.resolve({ data: ["ExclusiveJackets.jpg"] })
        : Promise.reject(new Error("Category service unavailable"))
    );

    const { container } = render(<Products />);

    expect(await screen.findByText(/expected product records/i)).toBeTruthy();
    await waitFor(() => {
      expect(container.querySelectorAll(".admin-table tbody tr")).toHaveLength(0);
    });
    expect(
      container.querySelector(".admin-form button[type='submit']").disabled
    ).toBe(true);
  });
});
