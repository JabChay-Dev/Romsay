import HomeLink from './HomeLink';
export default function Brand({ light = false }) {
  return (
    <HomeLink
      className={`brand ${light ? 'brand--light' : ''}`}
      section="top"
      aria-label="Romsay home"
    >
      <span className="brand-mark" aria-hidden="true"></span>
      <span>
        romsay<span className="brand-dot">.</span>
      </span>
    </HomeLink>
  );
}
