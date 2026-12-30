import { ArrowUpRight } from 'lucide-react';
export default function FeatureCard({ icon: Icon, title, description, label, variant, number, href }) {
  const Tag = href ? 'a' : 'article';
  return (
    <Tag href={href} className={`feature-card feature-card--${variant}`}>
      <div className="card-top">
        <div className="feature-icon">
          <Icon size={25} strokeWidth={1.6} />
        </div>
        <span className="card-number">{number}</span>
      </div>
      <div className="card-content">
        <span className="card-label">{label}</span>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <div className="card-arrow" aria-hidden="true">
        <ArrowUpRight size={18} />
      </div>
    </Tag>
  );
}
