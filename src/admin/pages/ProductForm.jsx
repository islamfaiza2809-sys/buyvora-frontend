import { useEffect, useState } from "react";
import api from "../../api/api";
import { isAdminRecordCollection } from "../adminData";
import { getCategoryAttributeFields } from "../../constants/productAttributes";

const emptyForm = {
    name: "",
    price: "",
    description: "",
    image: "",
    category: "",
    attributes: {},
};

function getAttributeValues(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) return [value];
  return [""];
}

function getSpecificationEntries(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [["", ""]];
  const entries = Object.entries(value);
  return entries.length ? entries : [["", ""]];
}

function cleanAttributes(attributes) {
  return Object.entries(attributes || {}).reduce((cleaned, [key, value]) => {
    if (Array.isArray(value)) {
      const values = value
        .filter((item) => typeof item === "string" && item.trim())
        .map((item) => item.trim());
      if (values.length) cleaned[key] = values;
      return cleaned;
    }

    if (value && typeof value === "object") {
      const entries = Object.entries(value).filter(
        ([name, itemValue]) =>
          String(name).trim() && String(itemValue ?? "").trim()
      );
      if (entries.length) {
        cleaned[key] = Object.fromEntries(
          entries.map(([name, itemValue]) => [name.trim(), String(itemValue).trim()])
        );
      }
      return cleaned;
    }

    if (typeof value === "string" && value.trim()) {
      cleaned[key] = value.trim();
    }
    return cleaned;
  }, {});
}

function ProductForm({ editProduct, onSaved, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      setCategoriesLoading(true);
      setCategoriesError("");
      try {
        const { data } = await api.get("/categories");
        if (
          !isAdminRecordCollection(data) ||
          data.some((category) => typeof category.name !== "string")
        ) {
          throw new Error("Categories returned data that does not match the expected records.");
        }
        if (active) {
          setCategories(data);
          setForm((current) => {
            if (!current.category) return current;
            const matchingCategory = data.find(
              (category) =>
                String(category._id) === String(current.category) ||
                String(category.name).trim().toLowerCase() ===
                  String(current.category).trim().toLowerCase()
            );
            return matchingCategory
              ? { ...current, category: String(matchingCategory._id) }
              : current;
          });
        }
      } catch (requestError) {
        if (active) {
          setCategoriesError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load categories."
          );
        }
      } finally {
        if (active) setCategoriesLoading(false);
      }
    };

    loadCategories();
    if (editProduct) {
      setForm({
        name: editProduct.name || "",
        price: editProduct.price ?? "",
        description: editProduct.description || "",
        image: editProduct.image || "",
        category: editProduct.category?._id || editProduct.category || "",
        attributes:
          editProduct.attributes &&
          typeof editProduct.attributes === "object" &&
          !Array.isArray(editProduct.attributes)
            ? { ...editProduct.attributes }
            : {},
      });
    } else {
      setForm({ ...emptyForm });
    }
    setError("");

    return () => {
      active = false;
    };
  }, [editProduct]);

  const selectedCategory = categories.find(
    (category) => String(category._id) === String(form.category)
  );
  const attributeFields = getCategoryAttributeFields(selectedCategory?.name);

  const updateAttribute = (key, value) => {
    setForm((current) => ({
      ...current,
      attributes: {
        ...(current.attributes || {}),
        [key]: value,
      },
    }));
  };

  const updateListAttribute = (key, index, value) => {
    const currentValues = getAttributeValues(form.attributes?.[key]);
    const nextValues = [...currentValues];
    nextValues[index] = value;
    updateAttribute(key, nextValues);
  };

  const removeListAttribute = (key, index) => {
    const nextValues = getAttributeValues(form.attributes?.[key]).filter(
      (_, valueIndex) => valueIndex !== index
    );
    updateAttribute(key, nextValues.length ? nextValues : []);
  };

  const updateSpecifications = (entries) => {
    const specifications = entries.reduce((result, [key, value]) => {
      if (key.trim()) result[key.trim()] = value;
      return result;
    }, {});
    updateAttribute("technicalSpecifications", specifications);
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        ...form,
        attributes: cleanAttributes(form.attributes),
      };
      if (editProduct) {
        await api.put(`/products/${editProduct._id}`, payload);
      } else {
        await api.post("/products", payload);
      }
      onSaved();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Unable to save this product."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="admin-form admin-panel" onSubmit={submitHandler}>
      <div className="admin-section-heading">
        <div>
          <p className="admin-eyebrow">PRODUCT DETAILS</p>
          <h3>{editProduct ? "Edit product" : "Add a product"}</h3>
        </div>
      </div>

      {error && <p className="admin-form-error" role="alert">{error}</p>}
      {categoriesError && (
        <p className="admin-form-error" role="alert">
          {categoriesError} Choose a category once the category list is available.
        </p>
      )}

      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Product name</span>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoComplete="off"
            required
          />
        </label>

        <label className="admin-field">
          <span>Price (Rs.)</span>
          <input
            type="number"
            min="0"
            step="any"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />
        </label>

        <label className="admin-field admin-field-full">
          <span>Description</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows="4"
          />
        </label>

        <label className="admin-field">
          <span>Image URL</span>
          <input
            type="text"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />
        </label>

        <label className="admin-field">
          <span>Category</span>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
            disabled={categoriesLoading || Boolean(categoriesError)}
          >
            <option value="">
              {categoriesLoading ? "Loading categories…" : "Select a category"}
            </option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>{category.name}</option>
            ))}
          </select>
        </label>
      </div>

      {attributeFields.length > 0 && (
        <div className="admin-product-attributes">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">CATEGORY INFORMATION</p>
              <h3>Additional attributes</h3>
            </div>
            <p>All fields are optional.</p>
          </div>

          <div className="admin-form-grid">
            {attributeFields.map((field) => {
              const attributeValue = form.attributes?.[field.key];

              if (field.type === "list") {
                const values = getAttributeValues(attributeValue);
                return (
                  <div className="admin-field admin-field-full" key={field.key}>
                    <span>{field.label}</span>
                    <div className="admin-attribute-values">
                      {values.map((value, index) => (
                        <div className="admin-attribute-value-row" key={`${field.key}-${index}`}>
                          <input
                            type="text"
                            value={value}
                            placeholder={`Add ${field.label.toLowerCase().replace(/s$/, "")}`}
                            onChange={(event) =>
                              updateListAttribute(field.key, index, event.target.value)
                            }
                          />
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger"
                            aria-label={`Remove ${field.label} value ${index + 1}`}
                            onClick={() => removeListAttribute(field.key, index)}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="admin-btn admin-btn-secondary"
                        onClick={() => updateAttribute(field.key, [...values, ""])}
                      >
                        Add {field.label.toLowerCase().replace(/s$/, "")}
                      </button>
                    </div>
                  </div>
                );
              }

              if (field.type === "keyValue") {
                const entries = getSpecificationEntries(attributeValue);
                return (
                  <div className="admin-field admin-field-full" key={field.key}>
                    <span>{field.label}</span>
                    <div className="admin-attribute-values">
                      {entries.map(([key, value], index) => (
                        <div className="admin-attribute-spec-row" key={`${field.key}-${index}`}>
                          <input
                            type="text"
                            value={key}
                            placeholder="Specification"
                            aria-label={`${field.label} name ${index + 1}`}
                            onChange={(event) => {
                              const nextEntries = [...entries];
                              nextEntries[index] = [event.target.value, value];
                              updateSpecifications(nextEntries);
                            }}
                          />
                          <input
                            type="text"
                            value={value}
                            placeholder="Value"
                            aria-label={`${field.label} value ${index + 1}`}
                            onChange={(event) => {
                              const nextEntries = [...entries];
                              nextEntries[index] = [key, event.target.value];
                              updateSpecifications(nextEntries);
                            }}
                          />
                          <button
                            type="button"
                            className="admin-btn admin-btn-danger"
                            aria-label={`Remove ${field.label} value ${index + 1}`}
                            onClick={() => {
                              const nextEntries = entries.filter((_, entryIndex) => entryIndex !== index);
                              updateSpecifications(nextEntries);
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="admin-btn admin-btn-secondary"
                        onClick={() => updateSpecifications([...entries, ["", ""]])}
                      >
                        Add specification
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <label className="admin-field" key={field.key}>
                  <span>{field.label}</span>
                  <input
                    type={field.type === "date" ? "date" : "text"}
                    value={typeof attributeValue === "string" ? attributeValue : ""}
                    onChange={(event) => updateAttribute(field.key, event.target.value)}
                  />
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div className="admin-form-actions">
        <button className="admin-btn admin-btn-primary" type="submit" disabled={saving || categoriesLoading || Boolean(categoriesError)}>
          {saving ? "Saving…" : editProduct ? "Save changes" : "Add product"}
        </button>
        {editProduct && (
          <button className="admin-btn admin-btn-secondary" type="button" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default ProductForm;
