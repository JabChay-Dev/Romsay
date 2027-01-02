import Dropdown from './Dropdown';
import Avatar from './Avatar';
import BackHome from './BackHome';
import HomeLink from './HomeLink';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, UserRound, Menu, X } from 'lucide-react';
import usFlag from 'flag-icons/flags/1x1/us.svg';
import khFlag from 'flag-icons/flags/1x1/kh.svg';

import Brand from './Brand';
import { useAuth } from '../auth/AuthContext';

const links = [
  ['About', 'about'],
  ['Features', 'features'],
  ['How it works', 'how-it-works'],
  ['Support', 'feature-cards'],
];
function LanguagePicker() {
  return (
    <div className="language">
      <Dropdown title="Language, English" empty="English" value="" onChange={() => {}}
        trigger={<img src={usFlag} alt="" />}
        options={[[ 'kh', <span><img src={khFlag} width="18" alt="" /> Khmer (coming soon)</span>, true ]]} />
    </div>
  );
}

export default function Navbar({ showBack, hideLogin = false }) {
  const [open, setOpen] = useState(false);
  const { user, displayName, loading } = useAuth();
  const account = useRef(null);

  useEffect(() => {
    function dismiss(event) {
      if (account.current?.open && !account.current.contains(event.target)) {
        account.current.open = false;
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="nav-wrap container">
        {showBack ? <BackHome /> : <Brand />}
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map(([label, section]) => (
            <HomeLink key={section} section={section}>
              {label}
            </HomeLink>
          ))}
          <a href="/mood">Mood Journal</a>
        </nav>
        <div className="nav-actions">
          <LanguagePicker />
          {!loading && (user ? (
            <details className="account-menu" ref={account} onKeyDown={event => {
              if (event.key === 'Escape' && account.current.open) {
                account.current.open = false;
                account.current.querySelector('summary').focus();
              }
            }}>
              <summary>
                <Avatar />
                <span>{displayName}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <AccountDetails user={user} />
            </details>
          ) : !hideLogin && <a className="nav-login" href="/login">Login</a>)}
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
        <a href="/mood">Mood Journal</a>
        <LanguagePicker />
        {!loading && (user ? <AccountDetails user={user} /> : !hideLogin && <a className="nav-login" href="/login">Login</a>)}
      </nav>
    </header>
  );
}

function AccountDetails({ user }) {
  const { signOut, displayName } = useAuth();
  const [error, setError] = useState(false);

  return (
    <div className="account-details">
      <div className="account-identity">
        <Avatar />
        <div>
          <strong>{displayName}</strong>
          <div>{user.email}</div>
        </div>
      </div>
      <a className="profile-link" href="/profile">
        <UserRound size={17} aria-hidden="true" /> My profile
      </a>
      <button type="button" onClick={async () => {
        setError(false);
        try { await signOut(); } catch { setError(true); }
      }}>
        <LogOut size={17} aria-hidden="true" /> Sign out
      </button>
      {error && <p role="alert">Could not sign out. Please try again.</p>}
    </div>
  );
}