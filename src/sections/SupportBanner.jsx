import { ArrowUpRight } from 'lucide-react';
import { SupportIllustration } from '../components/Illustrations';
export default function SupportBanner() {
  return (
    <section className="support-section" id="support">
      <div className="container">
        <div className="support-banner">
          <div className="support-copy">
            <p className="eyebrow">
              <span className="eyebrow-line" /> YOU DON’T HAVE TO DO IT ALONE
            </p>
            <h2>
              Sometimes, the bravest step is <em>reaching out.</em>
            </h2>
            <p>
              When you need more than a moment of reflection, finding a trusted person or
              professional can make a difference.
            </p>
            <a href="#support-note" className="button">
              Explore Support Resources <ArrowUpRight size={17} />
            </a>
            <p className="support-note" id="support-note">
              Support resources are coming soon.
            </p>
          </div>
          <SupportIllustration />
        </div>
      </div>
    </section>
  );
}
