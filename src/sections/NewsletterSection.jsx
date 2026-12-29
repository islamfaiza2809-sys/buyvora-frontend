function NewsletterSection() {
  return (
    <section
      className="newsletter-section"
      aria-labelledby="homepage-newsletter-title"
    >
      <div className="container">
        <div className="newsletter-card">
          <div className="newsletter-copy">
            <p className="newsletter-eyebrow">The Buyvora edit</p>
            <h2 id="homepage-newsletter-title">Stay in the Loop</h2>
            <p id="homepage-newsletter-description">
              Subscribe for exclusive deals
            </p>
          </div>

          <div
            className="newsletter-signup"
            role="group"
            aria-label="Newsletter subscription"
          >
            <label
              className="visually-hidden"
              htmlFor="homepage-newsletter-email"
            >
              Email address
            </label>
            <div className="newsletter-control">
              <input
                id="homepage-newsletter-email"
                type="email"
                className="form-control newsletter-input"
                placeholder="Enter your email"
                aria-describedby="homepage-newsletter-description"
                autoComplete="email"
              />
              <button className="btn btn-dark newsletter-submit" type="button">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default NewsletterSection;
