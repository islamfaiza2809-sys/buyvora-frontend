import { FaHeadset, FaLock, FaShippingFast } from "react-icons/fa";

function FeaturesSection() {
  const features = [
    { title: "Free Shipping", detail: "On orders above $100", icon: FaShippingFast },
    { title: "Secure Payments", detail: "100% protected", icon: FaLock },
    { title: "24/7 Support", detail: "Always available", icon: FaHeadset },
  ];

  return (
    <section className="features-section home-benefits-section">
      <div className="container">
        <div className="home-benefits-grid">
          {features.map(({ title, detail, icon: Icon }) => (
            <div className="home-benefit-card" key={title}>
              <span className="home-benefit-icon">
                <Icon aria-hidden="true" />
              </span>
              <div>
                <h5>{title}</h5>
                <p>{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturesSection;
