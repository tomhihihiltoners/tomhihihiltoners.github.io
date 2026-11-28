import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

/**
 * The portfolio is served from /portfolio; the domain root is the separate
 * static landing page. Keeping the basename in sync lets every existing
 * root-relative route and link keep working from its new location.
 */
const basename = window.location.pathname.startsWith('/portfolio') ? '/portfolio' : undefined;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={basename}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
