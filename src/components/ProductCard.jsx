import { useEffect, useState } from "react";
import { FaCheck } from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";

const CATEGORY_IMAGE_MARKERS = {
  Clothing: ["flowlinedresses", "exclusivejackets", "summer-t-shirt", "summert-shirt"],
  Electronics: ["electronics-", "headphones", "phone", "laptop"],
  Furniture: ["furniture-", "chair", "lamp", "vase"],
  Beauty: ["beauty-", "lipstick", "makeup", "skincare"],
  Kids: ["kids-", "toy", "princesshoodie", "minijackets"],
  Accessories: ["accessories-", "watch", "jewelrybox", "bow"],
  Foods: ["food-", "pickle", "snacks", "proteinsnacks"],
  Shoes: ["shoes-", "sneakers", "boots", "outdoorfootwear"],
};

function getProductCategory(product, categoryOverride) {
  if (categoryOverride) return categoryOverride;
  const explicitCategory =
    typeof product?.category === "string"
      ? product.category
      : product?.category?.name || "";
  if (explicitCategory) return explicitCategory;

  const imageName = String(product?.image || product?.images?.[0] || "")
    .toLowerCase()
    .split("/")
    .pop();
  return (
    Object.entries(CATEGORY_IMAGE_MARKERS).find(([, markers]) =>
      markers.some((marker) => imageName.includes(marker))
    )?.[0] || ""
  );
}

function ProductCard({ product, className = "", category: categoryOverride = "" }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const productId = product?._id;
  const category = getProductCategory(product, categoryOverride);
  const originalPrice =
    product?.originalPrice ?? product?.compareAtPrice ?? product?.oldPrice;
  const hasRealDiscount =
    Number(originalPrice) > Number(product?.price) &&
    Number.isFinite(Number(originalPrice)) &&
    Number.isFinite(Number(product?.price));
  const canOpenDetails =
    productId !== undefined && productId !== null && String(productId).trim() !== "";
  const openDetails = () => {
    if (canOpenDetails) {
      navigate(`/product/${encodeURIComponent(productId)}`);
    }
  };

  useEffect(() => {
    if (!added) return undefined;
    const timer = window.setTimeout(() => setAdded(false), 2200);
    return () => window.clearTimeout(timer);
  }, [added]);

  const handleAddToCart = (event) => {
    event.stopPropagation();
    if (!canOpenDetails || added) return;
    addToCart(product);
    setAdded(true);
    window.dispatchEvent(
      new CustomEvent("buyvora-cart-added", {
        detail: { productName: product.name || "Product" },
      })
    );
  };

  return (
    <div className={["product-card", className].filter(Boolean).join(" ")}>
      {category && <span className="shop-product-category">{category}</span>}
      <img
        src={product.image || product.images?.[0]}
        alt={product.name}
        className="product-image"
        onClick={openDetails}
      />

      <h3 className="product-name">{product.name}</h3>
      <div className="shop-product-pricing">
        <p className="product-price">Rs. {product.price}</p>
        {hasRealDiscount && (
          <del className="shop-product-original-price">Rs. {originalPrice}</del>
        )}
      </div>

      <div className="product-actions">
         <button
           className="btn btn-dark btn-sm"
           onClick={openDetails}
           disabled={!canOpenDetails}
         >
         View Details
        </button>

         <button
           className={`btn btn-outline-dark btn-sm product-card-add${added ? " is-added" : ""}`}
           onClick={handleAddToCart}
           disabled={!canOpenDetails || added}
         >
          {added ? <><FaCheck aria-hidden="true" /> Added to Cart</> : "Add to Cart"}
        </button>

      </div>
    </div>
  );
}

export default ProductCard;
