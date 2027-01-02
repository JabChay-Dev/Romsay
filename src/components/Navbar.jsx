import BackHome from './BackHome';
import HomeLink from './HomeLink';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Menu, X } from 'lucide-react';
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
  const [expanded, setExpanded] = useState(false);
  const picker = useRef(null);
  const trigger = useRef(null);

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event) {
      if (!picker.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [expanded]);

  function close() {
    setExpanded(false);
    trigger.current.focus();
  }

  return (
    <div className="language" ref={picker} onKeyDown={event => {
      if (expanded && event.key === 'Escape') close();
    }}>
      <button
        type="button"
        ref={trigger}
        aria-label="Language, English"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <img src={usFlag} alt="" />
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      {expanded && (
        <div className="language-options">
          <button type="button" aria-current="true" onClick={close}>
            <img src={usFlag} alt="" /> English <Check size={16} aria-hidden="true" />
          </button>
          <button type="button" disabled>
            <img src={khFlag} alt="" /> Khmer <small>Coming soon</small>
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar({ showBack, hideLogin = false }) {
  const [open, setOpen] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const { user, loading, signOut } = useAuth();
  async function handleSignOut() { try { await signOut(); } catch { setSignOutError('Could not sign out. Please try again.'); } }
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
        </nav>
        <div className="nav-actions">
          <LanguagePicker />
          {!loading && (user ? <details className="account-menu"><summary>{user.user_metadata?.avatar_url && <img src={user.user_metadata.avatar_url} alt="" referrerPolicy="no-referrer" />}<span>{user.user_metadata?.full_name || user.email || 'Account'}</span></summary>
            <div className="account-details"><strong>{user.user_metadata?.full_name || 'Your account'}</strong><div>{user.email}</div><button onClick={handleSignOut}>Sign out</button>{signOutError && <p role="alert">{signOutError}</p>}</div></details> : !hideLogin && <a className="nav-login" href="/login">Login</a>)}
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
        <LanguagePicker />
        {!loading && (user ? <><div>{user.user_metadata?.full_name || 'Your account'} · {user.email}</div><button onClick={handleSignOut}>Sign out</button>{signOutError && <p role="alert">{signOutError}</p>}</> : !hideLogin && <a className="nav-login" href="/login">Login</a>)}
      </nav>
    </header>
  );
}
