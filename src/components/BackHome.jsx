import { ArrowLeft } from 'lucide-react';

export default function BackHome() {
  return (
    <a className="back-home" href="/">
      <ArrowLeft size={17} aria-hidden="true" /> Back to home
    </a>
  );
}
