import HomeLink from '../components/HomeLink';
import { ArrowDown, ArrowUpRight, Heart } from 'lucide-react';
import { HeroIllustration } from '../components/Illustrations';
export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-line" /> A GENTLER SPACE FOR YOUR MIND
          </p>
          <h1>
            You don’t have to
            <br />
            <em>figure it all out</em>
            <br />
            alone<span className="accent-dot">.</span>
          </h1>
          <p className="hero-description">
            A little space to talk, understand your feelings, and find support — one step at a time.
          </p>
          <div className="button-row">
            <HomeLink className="button" section="features">
              Discover Romsay <ArrowUpRight size={17} />
            </HomeLink>
            <HomeLink className="button button--outline" section="about">
              Get to know us <ArrowDown size={16} />
            </HomeLink>
          </div>
          <div className="trust">
            <span className="trust-icon">
              <Heart size={15} fill="currentColor" />
            </span>
            <div>
              <strong>A space for Cambodian youth</strong>
              <span>Available in Khmer & English</span>
            </div>
          </div>
        </div>
        <HeroIllustration />
      </div>
      <div className="hero-bottom container">
        <span>MADE FOR YOUR EVERYDAY</span>
        <span>
          TAKE A BREATH. YOU’RE HERE. <span className="little-star">✽</span>
        </span>
      </div>
    </section>
  );
}
