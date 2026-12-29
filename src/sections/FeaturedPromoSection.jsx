import { useNavigate } from "react-router-dom";
import promoImage from "../assets/images/featured-jacket.jpg";

function FeaturedPromo() {
  const navigate = useNavigate();

  return (
    <section className="featured-promo-section">
      <div className="featured-promo-wrapper">

        {/* Image */}
        <div className="featured-promo-image">
          <img src={promoImage} alt="Buyvora exclusive jacket collection" />
        </div>

        {/* Content */}
        <div className="featured-promo-content">
          <p className="featured-promo-eyebrow">The outerwear edit</p>
          <h2>The Exclusive Jackets</h2>
          <p className="featured-promo-price">
            Starting at just <strong>Rs.2000</strong>
          </p>
          <p className="featured-promo-description">
            Crafted for comfort, designed for impact — this outerwear piece
            redefines everyday style. Our best-selling jacket brings warmth,
            versatility, and edge to any outfit.
          </p>

          <button
            className="featured-promo-btn"
            onClick={() => navigate("/shop?")}
          >
            SHOP THE EXCLUSIVE JACKET
          </button>
        </div>

      </div>
    </section>
  );
}

export default FeaturedPromo;
