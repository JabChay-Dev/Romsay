import HomeLink from './HomeLink';
import { useState } from 'react';
import { ArrowUpRight, Globe2, Menu, X } from 'lucide-react';

import Brand from './Brand';

const links = [
  ['About', 'about'],
  ['Explore Features', 'features'],
  ['How It Works', 'how-it-works'],
  ['Find Support', 'feature-cards'],
];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="nav-wrap container">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, section]) => (
            <HomeLink key={section} section={section}>
              {label}
            </HomeLink>
          ))}
        </nav>
        <div className="nav-actions">
          <span className="language">
            <Globe2 size={16} /> English
          </span>
          <HomeLink className="button button--small" section="features">
            Explore Romsay <ArrowUpRight size={15} />
          </HomeLink>
        </div>
        <button
          className="menu-toggle"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav
        id="mobile-menu"
        className={`mobile-nav ${open ? 'is-open' : ''}`}
        aria-label="Mobile navigation"
        hidden={!open}
      >
        {links.map(([label, section]) => (
          <HomeLink
            key={section}
            section={section}
            onClick={() => setOpen(false)}
          >
            {label}
          </HomeLink>
        ))}
        <span className="language">
          <Globe2 size={16} /> English
        </span>
        <HomeLink
          className="button"
          section="features"
          onClick={() => setOpen(false)}
        >
          Explore Romsay <ArrowUpRight size={16} />
        </HomeLink>
      </nav>
    </header>
  );
}
