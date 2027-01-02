import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';

export default function Avatar({ preview }) {
  const { avatarUrl } = useAuth();
  const [failedUrl, setFailedUrl] = useState(null);
  const url = preview === undefined ? avatarUrl : preview;
  return url && url !== failedUrl ? (
    <img className="account-avatar" src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} />
  ) : (
    <svg className="account-avatar" viewBox="0 0 64 64" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <circle cx="32" cy="22" r="10" />
      <path d="M13 52C14 42.8 22.4 36 32 36S50 42.8 51 52" />
    </svg>
  );
}
