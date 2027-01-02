import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './auth/AuthContext';
import './auth/auth.css';
import './styles/base.css';
import './styles/navigation.css';
import './features/home/styles/hero.css';
import './features/home/styles/sections.css';
import './styles/footer.css';
import './styles/responsive.css';
import './styles/motion.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider><App /></AuthProvider>
  </React.StrictMode>,
);
