import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaCheck, FaMinus, FaPlus, FaShoppingBag, FaTimes } from "react-icons/fa";
import api from "../api/api";
import ProductCard from "../components/ProductCard";
import { useCart } from "../context/CartContext";
import { getCategoryAttributeFields } from "../constants/productAttributes";

function getProductCategory(product) {
  return typeof product?.category === "string"
    ? product.category
    : product?.category?.name || "";
}

const CATEGORY_IMAGE_MARKERS = {
  Clothing: ["flowlinedresses", "exclusivejackets", "summert-shirt"],
  Electronics: ["electronics-", "headphones", "phone", "laptop"],
  Furniture: ["furniture-", "chair", "lamp", "vase"],
  Beauty: ["beauty-", "lipstick", "makeup", "skincare"],
  Kids: ["kids-", "toy", "princesshoodie", "minijackets"],
  Accessories: ["accessories-", "watch", "jewelrybox", "bow"],
  Foods: ["food-", "pickle", "snacks", "proteinsnacks"],
  Shoes: ["shoes-", "sneakers", "boots", "outdoorfootwear"],
};

function inferProductCategory(product) {
  const explicitCategory = getProductCategory(product);
  if (explicitCategory) return explicitCategory;
  const imageName = String(product?.image || product?.images?.[0] || "")
    .toLowerCase()
    .split("/")
    .pop();
  return (
    Object.entries(CATEGORY_IMAGE_MARKERS).find(([, markers]) =>
      markers.some((marker) => imageName.includes(marker.toLowerCase()))
    )?.[0] || ""
  );
}

function getProductSpecs(product) {
  if (!product || typeof product !== "object") return [];
  const candidates = [
    ["SKU", product.sku || product.SKU],
    ["Brand", product.brand],
    ["Material", product.material],
    ["Size", product.size || product.sizes],
    ["Color", product.color || product.colors],
    ["Dimensions", product.dimensions],
    ["Weight", product.weight],
    ["Technical details", product.specifications || product.specs],
  ];
  return candidates
    .filter(([, value]) => value !== undefined && value !== null && String(value).trim())
    .map(([label, value]) => [
      label,
      typeof value === "object" ? JSON.stringify(value) : String(value),
    ]);
}

function getProductAttributes(product, category) {
  if (!product?.attributes || typeof product.attributes !== "object") return [];

  const fields = getCategoryAttributeFields(category);
  const fieldMap = new Map(fields.map((field) => [field.key, field.label]));
  return Object.entries(product.attributes)
    .filter(([, value]) => {
      if (Array.isArray(value)) return value.some((item) => String(item).trim());
      if (value && typeof value === "object") return Object.keys(value).length > 0;
      return value !== undefined && value !== null && String(value).trim();
    })
    .map(([key, value]) => {
      const label =
        fieldMap.get(key) ||
        key
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (letter) => letter.toUpper());
      const displayValue = Array.isArray(value)
        ? value.filter((item) => String(item).trim()).join(", ")
        : value && typeof value === "object"
          ? Object.entries(value)
              .filter(([, itemValue]) => String(itemValue).trim())
              .map(([name, itemValue]) => `${name}: ${itemValue}`)
              .join(" · ")
          : String(value);
      return [label, displayValue];
    })
    .filter(([, value]) => value);
}

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [relatedError, setRelatedError] = useState("");
  const [added, setAdded] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [activeTab, setActiveTab] = useState("description");

  useEffect(() => {
    let active = true;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      setProduct(null);

      if (!id || id === "undefined") {
        setError("This product has an invalid ID.");
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get(`/products/${encodeURIComponent(id)}`);
        if (active) {
          setProduct(data);
        }
      } catch (requestError) {
        if (active) {
          if (!api.defaults.baseURL) {
            setError("The product API URL is not configured. Set REACT_APP_API_URL.");
          } else if (requestError.response?.status === 404) {
            setError("Product not found. It may have been removed.");
          } else {
            setError("Unable to load this product. Please try again.");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProduct();
    return () => {
      active = false;
    };
  }, [id, retryCount]);

  const productImages = useMemo(() => {
    if (!product) return [];
    return [...new Set([product.image, ...(Array.isArray(product.images) ? product.images : [])]
      .filter((image) => typeof image === "string" && image.trim()))];
  }, [product]);
  const category = inferProductCategory(product);
  const originalPrice =
    product?.originalPrice ?? product?.compareAtPrice ?? product?.oldPrice;
  const hasRealDiscount =
    Number(originalPrice) > Number(product?.price) &&
    Number.isFinite(Number(originalPrice)) &&
    Number.isFinite(Number(product?.price));
  const stock =
    product?.countInStock !== undefined && product?.countInStock !== null
      ? Number(product.countInStock)
      : null;
  const specifications = getProductSpecs(product);
  const productAttributes = getProductAttributes(product, category);

  const handleAddToCart = () => {
    if (!product?._id || added) return;
    addToCart(product, quantity);
    setAdded(true);
    setToastVisible(true);
  };

  useEffect(() => {
    setSelectedImage(productImages[0] || "");
  }, [id, productImages]);

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
    setToastVisible(false);
  }, [id]);

  useEffect(() => {
    if (!toastVisible) return undefined;
    const timer = window.setTimeout(() => setToastVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [toastVisible]);

  useEffect(() => {
    let active = true;

    const fetchRelatedProducts = async () => {
      if (!product || !category) {
        setRelatedProducts([]);
        setRelatedLoading(false);
        setRelatedError("");
        return;
      }

      setRelatedLoading(true);
      setRelatedError("");
      try {
        const { data } = await api.get("/products");
        if (!Array.isArray(data)) {
          throw new Error("Unexpected products response");
        }
        if (active) {
          setRelatedProducts(
            data.filter((item) => {
              if (!item || typeof item !== "object") return false;
              if (String(item._id) === String(product._id)) return false;
              return inferProductCategory(item).trim().toLowerCase() ===
                category.trim().toLowerCase();
            }).slice(0, 4)
          );
        }
      } catch {
        if (active) {
          setRelatedError("Related products are currently unavailable.");
        }
      } finally {
        if (active) {
          setRelatedLoading(false);
        }
      }
    };

    fetchRelatedProducts();
    return () => {
      active = false;
    };
  }, [product, category]);

  if (loading) {
    return (
      <main className="product-state-page" role="status">
        <span className="product-loader" aria-hidden="true" />
        <p>Loading product details…</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="product-state-page" role="alert">
        <h1>Product unavailable</h1>
        <p>{error}</p>
        {id && id !== "undefined" && (
          <button
            className="btn product-primary-button"
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Retry
          </button>
        )}
      </main>
    );
  }

  if (!product) {
    return (
      <main className="product-state-page" role="alert">
        <h1>Product not found</h1>
        <p>This product is no longer available.</p>
      </main>
    );
  }

  return (
    <main className="product-details-page">
      <nav className="product-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop">Shop</Link>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/shop?category=${encodeURIComponent(category)}`}>{category}</Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-details">
        <section className="product-gallery" aria-label={`${product.name} images`}>
          <div
            className={`product-image-stage${zoomed ? " is-zoomed" : ""}`}
            role="button"
            tabIndex={0}
            aria-label={zoomed ? "Zoom out product image" : "Zoom product image"}
            onClick={() => setZoomed((current) => !current)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setZoomed((current) => !current);
              }
            }}
          >
            {selectedImage ? (
              <img src={selectedImage} alt={product.name} />
            ) : (
              <div className="product-image-unavailable">Image unavailable</div>
            )}
          </div>
          {productImages.length > 1 && (
            <div className="product-image-thumbnails" aria-label="Choose product image">
              {productImages.map((image, index) => (
                <button
                  className={`product-image-thumbnail${selectedImage === image ? " is-active" : ""}`}
                  type="button"
                  key={`${image}-${index}`}
                  aria-label={`Show product image ${index + 1}`}
                  aria-pressed={selectedImage === image}
                  onClick={() => setSelectedImage(image)}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="product-information">
          <p className="product-detail-eyebrow">{category || "Buyvora collection"}</p>
          <h1>{product.name}</h1>
          <div className="product-detail-pricing">
            <p className="product-detail-price">Rs. {product.price}</p>
            {hasRealDiscount && (
              <del className="product-detail-original-price">Rs. {originalPrice}</del>
            )}
          </div>

          {stock !== null && (
            <p className={`product-stock-status${stock <= 0 ? " is-out" : ""}`}>
              <span aria-hidden="true" />
              {stock > 0 ? `${stock} available` : "Currently unavailable"}
            </p>
          )}

          {product.description && (
            <div className="product-description">
              <h2>About this product</h2>
              <p>{product.description}</p>
            </div>
          )}

          <div className="product-purchase-row">
            <div className="product-quantity-control">
              <span id="product-quantity-label">Quantity</span>
              <div className="product-quantity-selector" aria-labelledby="product-quantity-label">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                >
                  <FaMinus aria-hidden="true" />
                </button>
                <output aria-live="polite" aria-label="Selected quantity">
                  {quantity}
                </output>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={stock !== null && quantity >= stock}
                  onClick={() => setQuantity((current) => current + 1)}
                >
                  <FaPlus aria-hidden="true" />
                </button>
              </div>
            </div>
            <button
              className={`btn product-primary-button${added ? " is-added" : ""}`}
              type="button"
              onClick={handleAddToCart}
              disabled={!product._id || added || stock === 0}
            >
              {added ? <><FaCheck aria-hidden="true" /> Added to Cart</> : "Add to Cart"}
            </button>
          </div>

          <div className="product-meta">
            {category && (
              <p>
                <span>Category</span>
                <Link to={`/shop?category=${encodeURIComponent(category)}`}>{category}</Link>
              </p>
            )}
          </div>
        </section>
      </div>

      {productAttributes.length > 0 && (
        <section className="product-attributes-section" aria-labelledby="product-information-title">
          <div className="product-attributes-heading">
            <p className="product-detail-eyebrow">PRODUCT INFORMATION</p>
            <h2 id="product-information-title">Details that matter</h2>
            <p>Essential information for this {category || "product"}.</p>
          </div>
          <dl className="product-attributes-grid">
            {productAttributes.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="product-information-tabs" aria-label="Product information">
        <div className="product-tab-buttons" role="tablist" aria-label="Product details">
          {[
            ["description", "Description"],
            ["details", "Product Details"],
            ["specifications", "Specifications"],
            ["shipping", "Shipping Information"],
          ].map(([value, label]) => (
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === value}
              className={activeTab === value ? "is-active" : ""}
              key={value}
              onClick={() => setActiveTab(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="product-tab-panel" role="tabpanel">
          {activeTab === "description" && (
            <p>{product.description || "No additional description is available."}</p>
          )}
          {activeTab === "details" && (
            <dl>
              {category && <><dt>Category</dt><dd>{category}</dd></>}
              {product.sku || product.SKU ? <><dt>SKU</dt><dd>{product.sku || product.SKU}</dd></> : null}
              {product.brand && <><dt>Brand</dt><dd>{product.brand}</dd></>}
              {!category && !product.sku && !product.SKU && !product.brand && (
                <p>No additional product details are available.</p>
              )}
            </dl>
          )}
          {activeTab === "specifications" && (
            specifications.length > 0 ? (
              <dl>
                {specifications.map(([label, value]) => (
                  <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                ))}
              </dl>
            ) : (
              <p>No specifications were provided for this product.</p>
            )
          )}
          {activeTab === "shipping" && (
            <p>Delivery and shipping details are available during checkout.</p>
          )}
        </div>
      </section>

      {toastVisible && (
        <div className="product-cart-toast" role="status" aria-live="polite">
          <span className="product-cart-toast-icon"><FaCheck aria-hidden="true" /></span>
          <div>
            <strong>Added to Cart Successfully</strong>
            <p>{product.name}</p>
          </div>
          <Link to="/cart" onClick={() => setToastVisible(false)}>
            <FaShoppingBag aria-hidden="true" /> View Cart
          </Link>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToastVisible(false)}
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>
      )}

      {category && (
        <section className="related-products-section" aria-labelledby="related-products-title">
          <div className="related-products-heading">
            <p className="product-detail-eyebrow">Continue exploring</p>
            <h2 id="related-products-title">More from {category}</h2>
          </div>
          {relatedLoading ? (
            <p className="related-products-status" role="status">
              Finding more from this category…
            </p>
          ) : relatedError ? (
            <p className="related-products-status" role="alert">{relatedError}</p>
          ) : relatedProducts.length > 0 ? (
            <div className="products-grid related-products-grid">
              {relatedProducts.map((relatedProduct, index) => (
                <ProductCard
                  key={relatedProduct._id ?? index}
                  product={relatedProduct}
                  className="related-product-card"
                />
              ))}
            </div>
          ) : (
            <p className="related-products-status">
              No other products in this category are available right now.
            </p>
          )}
        </section>
      )}
    </main>
  );
}

export default ProductDetails;
