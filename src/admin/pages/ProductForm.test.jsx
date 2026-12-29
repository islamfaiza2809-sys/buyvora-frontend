import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import api from "../../api/api";
import ProductForm from "./ProductForm";
import { getCategoryAttributeFields } from "../../constants/productAttributes";

jest.mock("../../api/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

describe("ProductForm category attributes", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockResolvedValue({
      data: [{ _id: "clothing-id", name: "Clothing" }],
    });
    api.post.mockResolvedValue({ data: {} });
  });

  it("provides attribute fields for all eight supported categories", () => {
    const categories = [
      "Clothing",
      "Electronics",
      "Furniture",
      "Beauty",
      "Shoes",
      "Kids",
      "Accessories",
      "Foods",
    ];

    categories.forEach((category) => {
      expect(getCategoryAttributeFields(category).length).toBeGreaterThan(0);
    });
  });

  it("saves optional clothing attributes with a new product", async () => {
    const onSaved = jest.fn();
    render(<ProductForm editProduct={null} onSaved={onSaved} onCancel={jest.fn()} />);

    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/categories"));
    fireEvent.change(screen.getByLabelText(/product name/i), {
      target: { value: "Classic Jacket" },
    });
    fireEvent.change(screen.getByLabelText(/price/i), {
      target: { value: "3200" },
    });
    fireEvent.change(screen.getByLabelText(/category/i), {
      target: { value: "clothing-id" },
    });

    fireEvent.change(screen.getByPlaceholderText("Add size"), {
      target: { value: "M" },
    });
    fireEvent.change(screen.getByPlaceholderText("Add color"), {
      target: { value: "Black" },
    });
    fireEvent.change(screen.getByLabelText("Fabric"), {
      target: { value: "Cotton" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add product" }));

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        "/products",
        expect.objectContaining({
          name: "Classic Jacket",
          category: "clothing-id",
          attributes: {
            sizes: ["M"],
            colors: ["Black"],
            fabric: "Cotton",
          },
        })
      )
    );
    expect(onSaved).toHaveBeenCalled();
  });

  it("loads and updates attributes when editing an existing product", async () => {
    api.put.mockResolvedValue({ data: {} });
    render(
      <ProductForm
        editProduct={{
          _id: "existing-id",
          name: "Classic Jacket",
          price: 3200,
          category: { _id: "clothing-id", name: "Clothing" },
          attributes: { sizes: ["M"], fabric: "Cotton" },
        }}
        onSaved={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    const sizeInput = await screen.findByPlaceholderText("Add size");
    expect(sizeInput).toHaveValue("M");
    fireEvent.change(sizeInput, { target: { value: "L" } });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(api.put).toHaveBeenCalledWith(
        "/products/existing-id",
        expect.objectContaining({
          attributes: expect.objectContaining({
            sizes: ["L"],
            fabric: "Cotton",
          }),
        })
      )
    );
  });
});
