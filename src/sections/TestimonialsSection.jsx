function TestimonialsSection() {
  return (
    <section
      className="testimonials-section"
      aria-labelledby="homepage-testimonials-title"
    >
      <div className="container">
        <header className="testimonials-heading">
          <p className="testimonials-eyebrow">The Buyvora experience</p>
          <h2
            className="testimonals-section-title"
            id="homepage-testimonials-title"
          >
            What Our Customers Say
          </h2>
          <p className="testimonials-subtitle">
            A few words from customers who shop with Buyvora.
          </p>
        </header>

        <div className="testimonials-grid">
          <article className="testimonial-card">
            <span className="quote-icon" aria-hidden="true">“</span>
            <p className="testimonial-text">
              Buyvora has completely transformed how I shop online.
              The quality and comfort are unmatched, and every order
              exceeds my expectations.
            </p>
            <div className="testimonial-user">
              <h3>Aisha K.</h3>
              <small>Karachi</small>
            </div>
          </article>

          <article className="testimonial-card-2">
            <span className="quote-icon" aria-hidden="true">“</span>
            <p className="testimonial-text">
              I'm always looking for versatile products and Buyvora
              delivers every time. Fast shipping and premium quality.
            </p>
            <div className="testimonial-user">
              <h3>Omar R.</h3>
              <small>Lahore</small>
            </div>
          </article>

          <article className="testimonial-card">
            <span className="quote-icon" aria-hidden="true">“</span>
            <p className="testimonial-text">
              The wide range of categories makes Buyvora my favorite
              shopping platform. Reliable, stylish, and affordable.
            </p>
            <div className="testimonial-user">
              <h3>Zara M.</h3>
              <small>Islamabad</small>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default TestimonialsSection;
