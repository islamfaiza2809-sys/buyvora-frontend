import { useEffect, useState } from "react";
import api from "../api/api";
import ProductCard from "../components/ProductCard";

const PRODUCTS_PER_SECTION = 4;

function HomeProductsSection({ showFeatured = true }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const { data } = await api.get("/products");
        if (
          !Array.isArray(data) ||
          data.some(
            (product) =>
              !product || typeof product !== "object" || Array.isArray(product)
          )
        ) {
          throw new Error("Unexpected products response");
        }
        if (active) {
          setProducts(data);
        }
      } catch (requestError) {
        if (active) {
          if (!api.defaults.baseURL) {
            setError("The product API URL is not configured. Set REACT_APP_API_URL.");
          } else if (requestError.message === "Unexpected products response") {
            setError("The products API returned an unexpected response.");
          } else if (requestError.response?.status === 404) {
            setError("Products could not be found at the configured API URL.");
          } else {
            setError("Unable to load products. Please try again.");
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [retryCount]);

  const featuredProducts = products.slice(0, PRODUCTS_PER_SECTION);
  const trendingProducts = products.slice(
    PRODUCTS_PER_SECTION,
    PRODUCTS_PER_SECTION * 2
  );

  const renderProducts = (
    sectionProducts,
    title,
    description,
    className,
    showRetryOnError = false
  ) => (
    <section className={`home-products-section ${className}`}>
      <div className="container">
        <div className="home-section-heading">
          <p className="home-eyebrow">The Buyvora edit</p>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {loading ? (
          <p className="home-products-status" role="status" aria-live="polite">
            Loading {title.toLowerCase()}…
          </p>
        ) : error && showRetryOnError ? (
          <div className="home-products-error" role="alert">
            <p>{error}</p>
            <button
              className="btn btn-outline-dark"
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Retry
            </button>
          </div>
        ) : error ? (
          <p className="home-products-status" role="status">
            More products will appear when the catalog is available.
          </p>
        ) : sectionProducts.length > 0 ? (
          <div className="home-product-grid">
            {sectionProducts.map((product, index) => (
              <ProductCard
                key={product._id ?? `${product.name ?? "product"}-${index}`}
                product={product}
              />
            ))}
          </div>
        ) : (
          <p className="home-products-status" role="status">
            {products.length === 0
              ? "No products are available right now."
              : "More products will appear here as they become available."}
          </p>
        )}
      </div>
    </section>
  );

  return (
    <>
      {showFeatured &&
        renderProducts(
          featuredProducts,
          "Featured finds",
          "A selection from the Buyvora catalog.",
          "home-featured-products",
          true
        )}
      {renderProducts(
        trendingProducts,
        "Trending products",
        "Explore more from the Buyvora catalog.",
        "home-trending-products",
        !showFeatured
      )}
    </>
  );
}

export default HomeProductsSection;
