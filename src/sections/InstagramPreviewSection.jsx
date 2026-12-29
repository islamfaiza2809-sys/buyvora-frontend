import insta1 from "../assets/images/insta1.png";
import insta2 from "../assets/images/insta2.png";
import insta3 from "../assets/images/insta3.jpg";
import insta4 from "../assets/images/insta4.png";

function InstagramPreviewSection() {
  const pics = [insta1, insta2, insta3, insta4];

  return (
    <section
      className="instagram-preview-section"
      aria-labelledby="first-order-offer-title"
    >
      <div className="container">
        <div className="instagram-preview-card">
          <div className="instagram-offer-content">
            <p className="instagram-offer-eyebrow">A Buyvora welcome</p>
            <h2 className="instagram-title" id="first-order-offer-title">
              Get <span>10%</span> Off
              <span className="instagram-title-line">on Your First Order</span>
            </h2>
            <p className="instagram-subtitle">
              Plus exclusive access to product drops, style tips, and insider
              deals.
            </p>
            <p className="instagram-follow">
              Follow us <span>@BuyvoraStyle</span>
            </p>
          </div>

          <div className="instagram-images" aria-label="Buyvora style inspiration">
            {pics.map((pic, index) => (
              <div className="insta-image-box" key={pic}>
                <img
                  src={pic}
                  alt={`Buyvora style inspiration ${index + 1}`}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default InstagramPreviewSection;
