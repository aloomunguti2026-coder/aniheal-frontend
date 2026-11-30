import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './index.css';

const rootElement = document.getElementById('root');

if (rootElement && rootElement.hasChildNodes()) {
  hydrateRoot(
    rootElement,
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
} else if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
}

const revealPage = () => {
  document.documentElement.classList.remove('app-loading');
  document.getElementById('aniheal-page-loader')?.remove();
};

if (document.fonts) {
  const fontLoading = Promise.allSettled([
    document.fonts.load('400 14px Montserrat'),
    document.fonts.load('24px "Material Symbols Outlined"'),
  ]);
  const revealTimeout = window.setTimeout(revealPage, 1800);

  fontLoading.then(() => {
    window.clearTimeout(revealTimeout);
    window.requestAnimationFrame(revealPage);
  });
} else {
  revealPage();
}
