import { ShieldCheck, ChevronDown, MessageCircleHeart, HeartHandshake } from 'lucide-react';
import { useAuth } from '../../../auth/AuthContext';
import ChatWindow from '../components/ChatWindow';
import useSoraChat from '../hooks/useSoraChat';
import moon from './moon.svg';
import '../styles/sora.css';

function AccountChat() {
  const chat = useSoraChat();
  return <ChatWindow {...chat} />;
}

function SoraConversation() {
  const { loading, user } = useAuth();
  if (loading) return <div className="sora-guest" aria-busy="true" aria-label="Restoring chat" />;
  if (user) return <AccountChat key={user.id} />;

  const next = window.location.pathname + window.location.search + window.location.hash;
  return (
    <section className="sora-guest">
      <img className="sora-moon" src={moon} alt="" width="360" height="156" />
      <div className="sora-intro">
        <p className="eyebrow">YOUR AI COMPANION</p>
        <h1>Hi, I&rsquo;m <em>Sora.</em></h1>
        <p>Tell me about your day in Khmer or English.</p>
        <a className="sora-action" href={`/login?next=${encodeURIComponent(next)}`}>
          <MessageCircleHeart size={19} aria-hidden="true" /> Log in to chat
        </a>
      </div>
    </section>
  );
}

export default function SoraPage() {
  return (
    <div className="sora-page">
      <div className="sora-inner container">
        <SoraConversation />
      </div>
      <div className="sora-resources container">
        <details className="sora-info">
          <summary>
            <ShieldCheck size={16} aria-hidden="true" />
            AI chat &amp; privacy
            <ChevronDown size={15} aria-hidden="true" />
          </summary>
          <p>
            Your chat stays in your account until you clear it.
            Sora provides AI support and cannot replace professional care.
            {' '}<a href="/privacy">Privacy Policy</a> &middot; <a href="/terms">Terms of Use</a>
          </p>
        </details>
        <a className="sora-support" href="/support">
          <HeartHandshake size={18} aria-hidden="true" /> Find support
        </a>
        <p className="sora-note">
          In immediate danger? Contact local emergency services.
        </p>
      </div>
    </div>
  );
}
