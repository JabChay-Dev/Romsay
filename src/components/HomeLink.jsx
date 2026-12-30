import { useLayoutEffect } from 'react';

function scrollToSection(id) {
  const section = document.getElementById(id);
  if (!section) return;
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
  section.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'instant'
      : 'smooth',
  });
}

export function useHomeSection() {
  useLayoutEffect(() => {
    if (window.location.pathname !== '/') return;
    const id = window.location.hash.slice(1);
    if (!id || !document.getElementById(id)) return;
    history.replaceState(history.state, '', '/' + window.location.search);
    scrollToSection(id);
  }, []);
}

export default function HomeLink({ section, onClick, ...props }) {
  const home = window.location.pathname === '/';
  function navigate(event) {
    onClick?.(event);
    if (
      !home ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    scrollToSection(section);
  }
  return (
    <a
      {...props}
      href={home || section === 'top' ? '/' : '/#' + section}
      onClick={navigate}
    />
  );
}
