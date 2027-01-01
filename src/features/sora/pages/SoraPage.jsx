import { Heart, ArrowLeft } from 'lucide-react';
import ChatWindow from '../components/ChatWindow';
import useSoraChat from '../hooks/useSoraChat';
import '../styles/sora.css';

export default function SoraPage() {
  const chat = useSoraChat();
  return (
    <div className="sora-page">
      <div className="sora-inner">
        <a className="sora-back" href="/">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Romsay
        </a>
        <div className="sora-heading">
          <div className="sora-heading-icon">
            <Heart size={25} strokeWidth={1.6} aria-hidden="true" />
          </div>
          <div>
            <p className="sora-kicker">A LITTLE SPACE FOR YOU</p>
            <h1>
              Sora <span>— Your AI Wellness Companion by Romsay</span>
            </h1>
            <p className="sora-subheading">Take a breath. You can start wherever you are.</p>
          </div>
        </div>
        <ChatWindow {...chat} />
        <p className="sora-note">
          Sora sends recent messages and earlier excerpts from this chat to Google Gemini. Your conversation is saved to your account until you clear it.
        </p>
        <p className="sora-note sora-note--safety">
          Sora is an AI companion, not a therapist or emergency service. If you’re in immediate
          danger, contact local emergency services or someone you trust. <a href="/support">Find support</a>.
        </p>
      </div>
    </div>
  );
}
