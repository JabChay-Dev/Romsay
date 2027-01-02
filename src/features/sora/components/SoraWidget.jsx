import { useLayoutEffect, useRef, useState } from 'react';
import { MessageCircleHeart, X } from 'lucide-react';
import ChatWindow from './ChatWindow';
import useSoraChat from '../hooks/useSoraChat';
import '../styles/sora.css';
import { useAuth } from '../../../auth/AuthContext';

function AccountChat({ onClose }) {
  const chat = useSoraChat();
  return <ChatWindow {...chat} onClose={onClose} />;
}

export default function SoraWidget() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const launcher = useRef(null);

  const panel = useRef(null);
  useLayoutEffect(() => {
    if (!open) return;
    const dialog = panel.current;
    const compact = window.matchMedia('(max-width: 600px), (max-height: 540px)');
    const viewport = window.visualViewport;

    function resize() {
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? window.innerHeight;
      dialog.style.setProperty('--visible-height', height + 'px');
      dialog.style.setProperty('--visible-bottom', top + height + 'px');
    }

    function present() {
      const typing = dialog.querySelector('input') === document.activeElement;
      dialog.close();
      if (compact.matches) {
        resize();
        dialog.showModal();
        const target = typing ? dialog.querySelector('input') : dialog.querySelector('.sora-dismiss');
        target?.focus({ preventScroll: true });
      } else {
        dialog.show();
        dialog.querySelector('input, .sora-action')?.focus({ preventScroll: true });
      }
    }

    present();
    compact.addEventListener('change', present);
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', resize);
    return () => {
      compact.removeEventListener('change', present);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', resize);
      dialog.close();
    };
  }, [open]);

  function close() {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }

  return (
    <aside
      className="sora-widget"
      aria-label="Sora AI"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') close();
      }}
    >
      <button
        className="sora-launch"
        ref={launcher}
        aria-expanded={open}
        aria-controls="sora-panel"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X aria-hidden="true" /> : <MessageCircleHeart aria-hidden="true" />}
        {open ? 'Close chat' : 'Sora AI'}
      </button>
      <dialog ref={panel} hidden={!open} id="sora-panel" aria-label="Sora AI chat"
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
          if (event.clientX < left || event.clientX > right ||
              event.clientY < top || event.clientY > bottom) close();
        }}>
        {user ? (
          <AccountChat key={user.id} onClose={close} />
        ) : (
          <section className="sora-chat">
            <div className="sora-chat-header">
              <span className="sora-avatar"><MessageCircleHeart size={20} aria-hidden="true" /></span>
              <strong>Sora AI</strong>
              <button className="sora-dismiss" onClick={close} aria-label="Minimize chat">
                <X size={20} />
              </button>
            </div>
            <div className="sora-preview">
              <p>Hi, I&rsquo;m Sora. What&rsquo;s on your mind today? You can talk to me in Khmer or English.</p>
              {!loading && <a className="sora-action" href="/login?next=%2Fsora">Log in to chat</a>}
            </div>
          </section>
        )}
        <p className="sora-disclosure">
          For urgent help, contact local emergency services.
        </p>
      </dialog>
    </aside>
  );
}
