import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCheck,
  FaSearch,
  FaShoppingBag,
  FaThLarge,
  FaThList,
  FaTimes,
} from "react-icons/fa";
import api from "../api/api";
import ProductCard from "../components/ProductCard";

const FALLBACK_CATEGORIES = [
  "Clothing",
  "Electronics",
  "Furniture",
  "Beauty",
  "Kids",
  "Accessories",
  "Foods",
  "Shoes",
];

const CATEGORY_IMAGE_PREFIXES = {
  Clothing: ["flowlinedresses", "exclusivejackets", "summert-shirt"],
  Electronics: ["electronics-", "headphones", "phone", "laptop"],
  Furniture: ["furniture-", "chair", "lamp", "vase"],
  Beauty: ["beauty-", "lipstick", "makeup", "skincare"],
  Kids: ["kids-", "toy", "princesshoodie", "minijackets"],
  Accessories: ["accessories-", "watch", "jewelrybox", "bow"],
  Foods: ["food-", "pickle", "snacks", "proteinsnacks"],
  Shoes: ["shoes-", "sneakers", "boots", "outdoorfootwear"],
};

const PRODUCTS_PER_PAGE = 12;

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function getProductCategoryName(product) {
  if (typeof product?.category === "string") return product.category;
  if (product?.category?.name) return product.category.name;

  const imageName = normalizeText(product?.image || product?.images?.[0]).split("/").pop();
  const match = Object.entries(CATEGORY_IMAGE_PREFIXES).find(([, prefixes]) =>
    prefixes.some((prefix) => imageName.includes(normalizeText(prefix)))
  );
  return match?.[0] || "";
}

function getComparablePrice(value) {
  if (value === null || value === undefined || String(value).trim() === "") {
    return Number.POSITIVE_INFINITY;
  }
  const priceMatch =
    typeof value === "number"
      ? null
      : String(value).replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  const parsedPrice = typeof value === "number" ? value : Number(priceMatch?.[0]);
  return Number.isFinite(parsedPrice) ? parsedPrice : Number.POSITIVE_INFINITY;
}

function Shop() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "");
  const [sortOrder, setSortOrder] = useState(searchParams.get("sort") || "default");
  const [gridColumns, setGridColumns] = useState(3);
  const [page, setPage] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const handleCartAdded = (event) => {
      setToast({
        productName: event.detail?.productName || "Product",
        id: Date.now(),
      });
    };
    window.addEventListener("buyvora-cart-added", handleCartAdded);
    return () => window.removeEventListener("buyvora-cart-added", handleCartAdded);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      setLoading(true);
      setError("");

      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          api.get("/products"),
          api.get("/categories"),
        ]);
        if (!Array.isArray(productsResponse.data)) {
          throw new Error("Unexpected products response");
        }
        if (active) {
          setProducts(productsResponse.data);
          setCategories(Array.isArray(categoriesResponse.data) ? categoriesResponse.data : []);
        }
      } catch (requestError) {
        if (active) {
          if (!api.defaults.baseURL) {
            setError("The product API URL is not configured.");
          } else if (requestError.message === "Unexpected products response") {
            setError("The products API returned an unexpected response.");
          } else {
            setError("Unable to load the collection. Please try again.");
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [retryCount]);

  useEffect(() => {
    setSearchTerm(searchParams.get("search") || "");
    setSortOrder(searchParams.get("sort") || "default");
    setPage(1);
  }, [searchParams]);

  const categoryFilter = normalizeText(
    searchParams.get("category") || searchParams.get("cat") || ""
  );
  const categoryOptions = useMemo(() => {
    const apiCategories = categories
      .filter(
        (category) =>
          typeof category === "string" ||
          (category &&
            typeof category.name === "string" &&
            category.price === undefined &&
            category.image === undefined &&
            category.description === undefined)
      )
      .map((category) => (typeof category === "string" ? category : category.name))
      .filter(Boolean);
    return [...new Set([...apiCategories, ...FALLBACK_CATEGORIES])];
  }, [categories]);
  const selectedCategory =
    categoryOptions.find((category) => normalizeText(category) === categoryFilter) || "";
  const normalizedSearch = normalizeText(searchTerm);

  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        if (!product || typeof product !== "object") return false;
        const category = getProductCategoryName(product);
        const matchesCategory =
          !categoryFilter || normalizeText(category) === categoryFilter;
        const matchesSearch =
          !normalizedSearch ||
          [product.name, product.description, category].some((value) =>
            normalizeText(value).includes(normalizedSearch)
          );
        return matchesCategory && matchesSearch;
      }),
    [products, categoryFilter, normalizedSearch]
  );

  const visibleProducts = useMemo(() => {
    const sortedProducts = [...filteredProducts];
    if (sortOrder === "name-asc") {
      sortedProducts.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), undefined, {
          sensitivity: "base",
        })
      );
    } else if (sortOrder === "price-asc") {
      sortedProducts.sort(
        (a, b) => getComparablePrice(a.price) - getComparablePrice(b.price)
      );
    } else if (sortOrder === "price-desc") {
      sortedProducts.sort(
        (a, b) => getComparablePrice(b.price) - getComparablePrice(a.price)
      );
    } else if (sortOrder === "newest") {
      sortedProducts.sort(
        (a, b) =>
          new Date(b.createdAt || b.created || 0).getTime() -
          new Date(a.createdAt || a.created || 0).getTime()
      );
    }
    return sortedProducts;
  }, [filteredProducts, sortOrder]);

  const pageCount = Math.max(1, Math.ceil(visibleProducts.length / PRODUCTS_PER_PAGE));
  const paginatedProducts = visibleProducts.slice(
    (page - 1) * PRODUCTS_PER_PAGE,
    page * PRODUCTS_PER_PAGE
  );

  useEffect(() => {
    setPage((currentPage) => Math.min(currentPage, pageCount));
  }, [pageCount]);

  const submitSearch = (event) => {
    event.preventDefault();
    const nextParams = new URLSearchParams(searchParams);
    if (searchTerm.trim()) nextParams.set("search", searchTerm.trim());
    else nextParams.delete("search");
    setSearchParams(nextParams);
  };

  const updateCategory = (category) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("cat");
    if (category) nextParams.set("category", category);
    else nextParams.delete("category");
    setSearchParams(nextParams);
  };

  const updateSort = (sort) => {
    setSortOrder(sort);
    const nextParams = new URLSearchParams(searchParams);
    if (sort && sort !== "default") nextParams.set("sort", sort);
    else nextParams.delete("sort");
    setSearchParams(nextParams);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSortOrder("default");
    setPage(1);
    setSearchParams({});
  };

  const removeSearch = () => {
    setSearchTerm("");
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("search");
    setSearchParams(nextParams);
  };

  const removeCategory = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("category");
    nextParams.delete("cat");
    setSearchParams(nextParams);
  };

  return (
    <main className="page-container shop-page">
      <nav className="shop-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Shop</span>
      </nav>

      <header className="shop-header">
        <p className="shop-eyebrow">The Buyvora collection</p>
        <h1 className="page-title">Discover Something Exceptional</h1>
        <p className="shop-intro">
          Explore considered finds across style, technology, home essentials,
          beauty, family favourites and everyday living.
        </p>
        <span className="shop-header-rule" aria-hidden="true" />
      </header>

      <section className="shop-controls" aria-label="Filter and sort products">
        <form className="shop-search" onSubmit={submitSearch} role="search">
          <label className="visually-hidden" htmlFor="shop-search-input">
            Search products
          </label>
          <FaSearch aria-hidden="true" />
          <input
            id="shop-search-input"
            className="form-control"
            type="search"
            placeholder="Search products"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          {searchTerm && (
            <button
              className="shop-search-clear"
              type="button"
              aria-label="Clear search"
              onClick={removeSearch}
            >
              <FaTimes aria-hidden="true" />
            </button>
          )}
          <button className="btn shop-search-button" type="submit">Search</button>
        </form>

        <label className="shop-select-control">
          <span>Category</span>
          <select
            aria-label="Filter by category"
            className="form-select"
            value={selectedCategory}
            onChange={(event) => updateCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {categoryOptions.map((category) => (
              <option value={category} key={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="shop-select-control shop-sort-control">
          <span>Sort by</span>
          <select
            aria-label="Sort products"
            className="form-select"
            value={sortOrder}
            onChange={(event) => updateSort(event.target.value)}
          >
            <option value="default">Default order</option>
            <option value="name-asc">Name: A to Z</option>
            <option value="price-asc">Price: Low to high</option>
            <option value="price-desc">Price: High to low</option>
            <option value="newest">Newest</option>
          </select>
        </label>

        <div className="shop-view-controls" aria-label="Product grid columns">
          <button
            type="button"
            aria-label="Three column grid"
            aria-pressed={gridColumns === 3}
            className={gridColumns === 3 ? "is-active" : ""}
            onClick={() => setGridColumns(3)}
          >
            <FaThLarge aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Two column grid"
            aria-pressed={gridColumns === 2}
            className={gridColumns === 2 ? "is-active" : ""}
            onClick={() => setGridColumns(2)}
          >
            <FaThList aria-hidden="true" />
          </button>
        </div>
      </section>

      {(categoryFilter || normalizedSearch || sortOrder !== "default") && (
        <div className="shop-active-filters" aria-label="Active filters">
          <span>Active:</span>
          {selectedCategory && (
            <button type="button" onClick={removeCategory}>
              {selectedCategory} <FaTimes aria-hidden="true" />
            </button>
          )}
          {normalizedSearch && (
            <button type="button" onClick={removeSearch}>
              “{searchTerm}” <FaTimes aria-hidden="true" />
            </button>
          )}
          {sortOrder !== "default" && (
            <button type="button" onClick={() => updateSort("default")}>
              Sorted <FaTimes aria-hidden="true" />
            </button>
          )}
          <button className="shop-clear-all" type="button" onClick={clearFilters}>
            Clear all
          </button>
        </div>
      )}

      <section className="shop-results" aria-live="polite">
        <div className="shop-results-heading">
          <h2>{selectedCategory || "Shop all"}</h2>
          <p>
            {loading
              ? "Loading the collection…"
              : error
                ? "Products are temporarily unavailable"
                : `${visibleProducts.length} ${
                    visibleProducts.length === 1 ? "product" : "products"
                  }`}
          </p>
        </div>

        {loading ? (
          <div className="shop-skeleton-grid" aria-label="Loading products" role="status">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="shop-skeleton-card" key={index}>
                <span />
                <i />
                <i />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="shop-state shop-error" role="alert">
            <h3>We couldn’t load the collection</h3>
            <p>{error}</p>
            <button
              className="btn shop-search-button"
              type="button"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </button>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="shop-state shop-empty">
            <h3>{products.length === 0 ? "No products available yet" : "No matches found"}</h3>
            <p>
              {products.length === 0
                ? "Please check back soon for new arrivals."
                : "Try another search or category, or clear your filters."}
            </p>
            {(categoryFilter || normalizedSearch || sortOrder !== "default") && (
              <button className="btn shop-clear-button" type="button" onClick={clearFilters}>
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className={`products-grid shop-product-grid shop-grid-${gridColumns}`}>
            {paginatedProducts.map((product, index) => (
              <ProductCard
                key={product._id ?? product.id ?? `${getProductCategoryName(product)}-${index}`}
                product={product}
                className="shop-product-card"
                category={getProductCategoryName(product)}
              />
            ))}
          </div>
        )}

        {!loading && !error && visibleProducts.length > 0 && pageCount > 1 && (
          <nav className="shop-pagination" aria-label="Shop pagination">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
            >
              <FaArrowLeft aria-hidden="true" /> Previous
            </button>
            <span>Page {page} of {pageCount}</span>
            <button
              type="button"
              disabled={page === pageCount}
              onClick={() => setPage((currentPage) => Math.min(pageCount, currentPage + 1))}
            >
              Next <span aria-hidden="true">→</span>
            </button>
          </nav>
        )}
      </section>

      {toast && (
        <div className="shop-cart-toast" role="status" aria-live="polite" key={toast.id}>
          <span className="shop-cart-toast-icon">
            <FaCheck aria-hidden="true" />
          </span>
          <div>
            <strong>Added to Cart Successfully</strong>
            <p>{toast.productName}</p>
          </div>
          <Link to="/cart" onClick={() => setToast(null)}>
            <FaShoppingBag aria-hidden="true" /> View Cart
          </Link>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToast(null)}
          >
            <FaTimes aria-hidden="true" />
          </button>
        </div>
      )}
    </main>
  );
}

export default Shop;
