function CategoryCard({ title, image }) {
  return (
    <div className="category-card">
      <img src={image} alt={title} loading="lazy" decoding="async" />

      <div className="category-label">
        <h5>{title}</h5>
        <span>Shop Now</span>
      </div>
    </div>
  );
}

export default CategoryCard;
