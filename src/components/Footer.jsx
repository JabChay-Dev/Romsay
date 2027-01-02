import HomeLink from './HomeLink';
import Brand from './Brand';
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand light />
            <p>A gentler space to be heard, understood, and supported.</p>
            <span>
              Made with care in Cambodia. <span className="footer-heart">♥</span>
            </span>
          </div>
          <div className="footer-links">
            <h3>EXPLORE</h3>
            <HomeLink section="about">About Romsay</HomeLink>
            <HomeLink section="features">Our Features</HomeLink>
            <HomeLink section="how-it-works">How It Works</HomeLink>
          </div>
          <div className="footer-links">
            <h3>SUPPORT</h3>
            <a href="/support">Find Support</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Use</a>
          </div>
          <div className="footer-signoff">
            <span>TAKE GOOD CARE</span>
            <span className="footer-flower">✽</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Romsay. Made with care.</span>
          <span>For emotional well-being, not medical diagnosis or treatment.</span>
        </div>
      </div>
    </footer>
  );
}
