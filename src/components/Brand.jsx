export default function Brand({ light = false }) {
  return (
    <a className={`brand ${light ? 'brand--light' : ''}`} href="/#top" aria-label="Romsay home">
      <span className="brand-mark" aria-hidden="true"></span>
      <span>
        romsay<span className="brand-dot">.</span>
      </span>
    </a>
  );
}
