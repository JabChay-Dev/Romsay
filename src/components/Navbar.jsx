import HomeLink from './HomeLink';
import { useState } from 'react';
import { ArrowUpRight, Globe2, Menu, X } from 'lucide-react';

import Brand from './Brand';
import { useAuth } from '../auth/AuthContext';

const links = [
  ['About', 'about'],
  ['Explore Features', 'features'],
  ['How It Works', 'how-it-works'],
  ['Find Support', 'feature-cards'],
];
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const { user, loading, signOut } = useAuth();
  async function handleSignOut() { try { await signOut(); } catch { setSignOutError('Could not sign out. Please try again.'); } }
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
          {!loading && (user ? <details className="account-menu"><summary>{user.user_metadata?.avatar_url && <img src={user.user_metadata.avatar_url} alt="" referrerPolicy="no-referrer" />}<span>{user.user_metadata?.full_name || user.email || 'Account'}</span></summary>
            <div className="account-details"><strong>{user.user_metadata?.full_name || 'Your account'}</strong><div>{user.email}</div><button onClick={handleSignOut}>Sign out</button>{signOutError && <p role="alert">{signOutError}</p>}</div></details> : <a href="/login">Sign in</a>)}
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
          <HomeLink key={section} section={section} onClick={() => setOpen(false)}>
            {label}
          </HomeLink>
        ))}
        <span className="language"><Globe2 size={16} /> English</span>
        {!loading && (user ? <><div>{user.user_metadata?.full_name || 'Your account'} · {user.email}</div><button onClick={handleSignOut}>Sign out</button>{signOutError && <p role="alert">{signOutError}</p>}</> : <a href="/login">Sign in</a>)}
        <HomeLink className="button" section="features" onClick={() => setOpen(false)}>
          Explore Romsay <ArrowUpRight size={16} />
        </HomeLink>
      </nav>
    </header>
  );
}
