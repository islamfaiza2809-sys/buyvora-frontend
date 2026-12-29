import { useCallback, useEffect, useState } from "react";
import api from "../../api/api";
import { isAdminRecordCollection } from "../adminData";

function Categories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/categories");
      if (
        !isAdminRecordCollection(data) ||
        data.some((category) => typeof category.name !== "string")
      ) {
        throw new Error("Categories returned data that does not match the expected category records.");
      }
      setCategories(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to load categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const addCategory = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError("");
    try {
      await api.post("/categories", { name });
      setName("");
      await loadCategories();
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to add this category."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (id) => {
    setDeletingId(id);
    setActionError("");
    try {
      await api.delete(`/categories/${id}`);
      setCategories((currentCategories) =>
        currentCategories.filter((category) => category._id !== id)
      );
    } catch (requestError) {
      setActionError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to delete this category."
      );
    } finally {
      setDeletingId("");
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <p className="admin-eyebrow">STORE ORGANIZATION</p>
          <h2>Categories</h2>
          <p className="admin-page-description">Organize products using your existing store categories.</p>
        </div>
        <span className="admin-record-count">
          {loading ? "Loading…" : `${categories.length} ${categories.length === 1 ? "category" : "categories"}`}
        </span>
      </div>

      <form className="admin-form admin-panel admin-category-form" onSubmit={addCategory}>
        <label className="admin-field">
          <span>New category name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <button className="admin-btn admin-btn-primary" type="submit" disabled={saving}>
          {saving ? "Adding…" : "Add category"}
        </button>
      </form>

      {(error || actionError) && (
        <div className="admin-alert" role="alert">
          <span>{actionError || error}</span>
          {error && (
            <button type="button" onClick={loadCategories}>Try again</button>
          )}
        </div>
      )}

      <section className="admin-panel">
        <div className="admin-section-heading">
          <div>
            <p className="admin-eyebrow">PRODUCT DISCOVERY</p>
            <h3>All categories</h3>
          </div>
        </div>

        {loading ? (
          <p className="admin-state">Loading categories…</p>
        ) : categories.length === 0 && !error ? (
          <p className="admin-state">No categories are available.</p>
        ) : !error ? (
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category._id}>
                    <td data-label="Category">
                      <span className="admin-cell-primary">{category.name}</span>
                    </td>
                    <td data-label="Actions">
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger"
                        onClick={() => deleteCategory(category._id)}
                        disabled={deletingId === category._id}
                      >
                        {deletingId === category._id ? "Removing…" : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>
    </section>
  );
}

export default Categories;
