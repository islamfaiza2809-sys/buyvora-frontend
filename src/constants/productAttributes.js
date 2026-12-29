export const PRODUCT_ATTRIBUTE_FIELDS = {
  Clothing: [
    { key: "sizes", label: "Sizes", type: "list" },
    { key: "colors", label: "Colors", type: "list" },
    { key: "fabric", label: "Fabric", type: "text" },
  ],
  Electronics: [
    { key: "brand", label: "Brand", type: "text" },
    { key: "model", label: "Model", type: "text" },
    { key: "technicalSpecifications", label: "Technical Specifications", type: "keyValue" },
  ],
  Furniture: [
    { key: "material", label: "Material", type: "text" },
    { key: "dimensions", label: "Dimensions", type: "text" },
    { key: "color", label: "Color", type: "text" },
  ],
  Beauty: [
    { key: "ingredients", label: "Ingredients", type: "list" },
    { key: "volume", label: "Volume", type: "text" },
  ],
  Shoes: [
    { key: "sizes", label: "Sizes", type: "list" },
    { key: "colors", label: "Colors", type: "list" },
    { key: "material", label: "Material", type: "text" },
  ],
  Kids: [
    { key: "ageGroup", label: "Age Group", type: "text" },
    { key: "material", label: "Material", type: "text" },
  ],
  Accessories: [
    { key: "material", label: "Material", type: "text" },
    { key: "color", label: "Color", type: "text" },
  ],
  Foods: [
    { key: "ingredients", label: "Ingredients", type: "list" },
    { key: "weight", label: "Weight", type: "text" },
    { key: "expiryDate", label: "Expiry Date", type: "date" },
  ],
};

export function getCategoryAttributeFields(categoryName) {
  const normalizedName = String(categoryName || "").trim().toLowerCase();
  const categoryKey = Object.keys(PRODUCT_ATTRIBUTE_FIELDS).find(
    (name) => name.toLowerCase() === normalizedName
  );
  return categoryKey ? PRODUCT_ATTRIBUTE_FIELDS[categoryKey] : [];
}
