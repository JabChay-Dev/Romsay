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
      fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 59Q11 46 25 43M39 43Q54 45 57 60M25 39v6q6 8 14 0v-6" />
      <path d="M18 24C14 47 48 51 46 23M17 25c-5-2-4 7 2 7m27-7c6-3 5 7-1 7" />
      <path d="M16 24Q12 12 23 10q6-6 14-2l5-1-1 4q10 2 6 14-7-2-10-9-5 7-17 6l5-5" />
      <path d="M26 27v1m12-1v1m-9 6q3 3 6 0" />
      <path strokeWidth="1.3" d="M16 15q5-9 14-9M13 56l4-6m0 5 2-3m24-37 2 4M22 31l2-1m16 1 2-1" />
    </svg>
  );
}
