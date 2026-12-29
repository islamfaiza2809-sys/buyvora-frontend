import { Link } from "react-router-dom";
import CategoryCard from "../components/CategoryCard";

import catClothing from "../assets/images/cat-clothing.png";
import catElectronics from "../assets/images/cat-electronics.png";
import catFurniture from "../assets/images/cat-furniture.png";
import catKids from "../assets/images/cat-kids.png";
import catBeauty from "../assets/images/cat-beauty.png";
import catAccessories from "../assets/images/cat-accessories.png";
import catFoods from "../assets/images/cat-foods.png";
import catShoes from "../assets/images/cat-shoes.png";

function CategoriesSection() {
  const categories = [
    { title: "Clothing", image: catClothing },
    { title: "Electronics", image: catElectronics },
    { title: "Furniture", image: catFurniture },
    { title: "Kids", image: catKids },
    { title: "Beauty", image: catBeauty },
    { title: "Accessories", image: catAccessories },
    { title: "Foods", image: catFoods },
    { title: "Shoes", image: catShoes },
  ];

  return (
    <section className="categories-section buyvora-luxe-categories">
      <div className="container luxe-categories-inner">
        <div className="luxe-section-heading">
          <div>
            <p className="categories-eyebrow">Shop by department</p>
            <h2 className="categories-section-title">
              A world of essentials,
              <em> thoughtfully curated.</em>
            </h2>
          </div>
          <Link to="/shop" className="luxe-view-all">
            View all products <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="category-grid" aria-label="Shop by category">
          {categories.map((cat) => (
            <Link
              className="category-link"
              to={`/shop?category=${encodeURIComponent(cat.title)}`}
              aria-label={`Shop ${cat.title}`}
              key={cat.title}
            >
              <CategoryCard title={cat.title} image={cat.image} />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default CategoriesSection;
