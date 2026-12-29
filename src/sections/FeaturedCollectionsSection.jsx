import coll1 from "../assets/images/coll1.png";
import coll2 from "../assets/images/coll2.jpg";
import coll3 from "../assets/images/coll3.png";

const collections = [
  { title: "Fashion", image: coll1, alt: "Fashion collection" },
  { title: "Home Essentials", image: coll2, alt: "Home essentials collection" },
  { title: "Tech & Gadgets", image: coll3, alt: "Tech and gadgets collection" },
];

function FeaturedCollectionsSection() {
  return (
    <section
      className="featured-collections home-featured-collections"
      aria-labelledby="featured-collections-title"
    >
      <div className="container">
        <div className="home-featured-collections-heading">
          <span className="home-eyebrow">The Buyvora edit</span>
          <h2 id="featured-collections-title" className="featuredcollection-section-title">
            Featured Collections
          </h2>
        </div>

        <div className="home-featured-collections-grid">
          {collections.map(({ title, image, alt }, index) => (
            <article className="featured-collection-card" key={title}>
              <img src={image} alt={alt} loading="lazy" decoding="async" />
              <span className="featured-collection-index" aria-hidden="true">
                0{index + 1}
              </span>
              <div className="featured-collection-caption">
                <span className="featured-collection-rule" aria-hidden="true" />
                <h3>{title}</h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default FeaturedCollectionsSection;
