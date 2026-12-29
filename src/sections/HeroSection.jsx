import { Link, useNavigate } from "react-router-dom";
import heroFashion from "../assets/images/coll1.png";
import heroHome from "../assets/images/coll2.jpg";
import catClothing from "../assets/images/cat-clothing.png";
import catElectronics from "../assets/images/cat-electronics.png";
import catFurniture from "../assets/images/cat-furniture.png";
import catBeauty from "../assets/images/cat-beauty.png";
import catKids from "../assets/images/cat-kids.png";
import catAccessories from "../assets/images/cat-accessories.png";
import catFoods from "../assets/images/cat-foods.png";
import catShoes from "../assets/images/cat-shoes.png";

const heroCategories = [
  { title: "Clothing", image: catClothing },
  { title: "Electronics", image: catElectronics },
  { title: "Furniture", image: catFurniture },
  { title: "Beauty", image: catBeauty },
  { title: "Kids", image: catKids },
  { title: "Accessories", image: catAccessories },
  { title: "Foods", image: catFoods },
  { title: "Shoes", image: catShoes },
];

const heroTech = "/products/electronics-laptop.png";

function HeroSection() {
  const navigate = useNavigate();

  return (
    <section className="hero-section premium-hero buyvora-editorial-hero">
      <div className="buyvora-hero-shell">
        <div className="buyvora-hero-main">
          <div className="buyvora-hero-copy">
            <p className="buyvora-hero-eyebrow">
              <span aria-hidden="true" />
              The Buyvora world
            </p>
            <h1>
              Discover more.
              <em>Live exceptionally.</em>
            </h1>
            <p className="buyvora-hero-description">
              From everyday style and smart technology to beautiful homes,
              essentials and little luxuries, explore a curated world of
              products chosen for every part of life.
            </p>
            <div className="buyvora-hero-actions">
              <button
                className="btn buyvora-hero-primary"
                onClick={() => navigate("/shop")}
              >
                Explore Collection
                <span aria-hidden="true">↗</span>
              </button>
              <button
                className="btn buyvora-hero-secondary"
                onClick={() => navigate("/shop?sort=newest")}
              >
                Discover new arrivals
              </button>
            </div>
            <div className="buyvora-hero-meta">
              <span>8 curated departments</span>
              <i aria-hidden="true" />
              <span>One global destination</span>
            </div>
          </div>

          <div className="buyvora-hero-visual" aria-label="Buyvora lifestyle collection">
            <div className="buyvora-hero-image buyvora-hero-image-main">
              <img src={heroFashion} alt="Contemporary fashion and accessories" />
            </div>
            <div className="buyvora-hero-image buyvora-hero-image-home">
              <img src={heroHome} alt="Refined home and lifestyle essentials" />
            </div>
            <div className="buyvora-hero-image buyvora-hero-image-tech">
              <img src={heroTech} alt="Modern technology and everyday devices" />
            </div>
            <div className="buyvora-hero-visual-caption">
              <span>Curated for life</span>
              <strong>Style. Home. Technology.</strong>
            </div>
          </div>
        </div>

        <div className="buyvora-hero-category-preview">
          <div className="buyvora-hero-category-heading">
            <p>Shop your world</p>
            <span>Eight departments. Endless possibilities.</span>
          </div>
          <div className="buyvora-hero-category-track">
            {heroCategories.map((category) => (
              <Link
                key={category.title}
                className="buyvora-hero-category"
                to={`/shop?category=${encodeURIComponent(category.title)}`}
                aria-label={`Shop ${category.title}`}
              >
                <img src={category.image} alt="" loading="lazy" />
                <span>{category.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
