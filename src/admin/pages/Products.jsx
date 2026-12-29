import { useCallback, useEffect, useState } from "react";
import api from "../../api/api";
import { isAdminRecordCollection } from "../adminData";
import ProductForm from "./ProductForm";

function Products() {
  const [products, setProducts] = useState([]);
  const [editProduct, setEditProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/products");
      if (!isAdminRecordCollection(data)) {
        throw new Error("Products returned data that does not match the expected product records.");
      }
      setProducts(data);
    } catch (requestError) {
      setProducts([]);
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load products."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const deleteProduct = async (id) => {
    setDeletingId(id);
    setActionError("");
    try {
      await api.delete(`/products/${id}`);
      await loadProducts();
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to delete this product."
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <p className="admin-eyebrow">CATALOGUE</p>
          <h2>Products</h2>
          <p className="admin-page-description">Manage the products shown in your store.</p>
        </div>
        <span className="admin-record-count">
          {loading ? "Loading…" : `${products.length} ${products.length === 1 ? "product" : "products"}`}
        </span>
      </div>

      <ProductForm
        editProduct={editProduct}
        onCancel={() => setEditProduct(null)}
        onSaved={() => {
          setEditProduct(null);
          loadProducts();
        }}
      />

      {(error || actionError) && (
        <div className="admin-alert" role="alert">
          <span>{actionError || error}</span>
          {error && (
            <button type="button" onClick={loadProducts}>Try again</button>
          )}
        </div>
      )}

      <section className="admin-panel">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">STORE CATALOGUE</p>
            <h3>All products</h3>
          </div>
        </div>

        {loading ? (
          <p className="admin-state">Loading products…</p>
        ) : products.length === 0 && !error ? (
          <p className="admin-state">No products are available.</p>
        ) : !error ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => {
                  const productId = product._id;

                  return (
                    <tr key={productId || `product-row-${index}`}>
                      <td data-label="Product">
                        <div className="admin-product-cell">
                          {product.image ? (
                            <img src={product.image} alt="" className="admin-product-thumb" />
                          ) : (
                            <span className="admin-product-thumb admin-product-placeholder" aria-hidden="true">B</span>
                          )}
                          <span className="admin-cell-primary">{product.name || "—"}</span>
                        </div>
                      </td>
                      <td data-label="Category">{product.category?.name || "—"}</td>
                      <td data-label="Price">{product.price == null ? "—" : `Rs. ${product.price}`}</td>
                      <td data-label="Actions">
                        <div className="admin-action-group">
                          <button
                            type="button"
                            className="admin-btn admin-btn-secondary"
                            onClick={() => {
                              setActionError("");
                              setEditProduct(product);
                            }}
                            disabled={!productId}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger"
                            onClick={() => deleteProduct(productId)}
                            disabled={!productId || deletingId === productId}
                          >
                            {deletingId === productId ? "Removing…" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </section>
  );
}

export default Products;
