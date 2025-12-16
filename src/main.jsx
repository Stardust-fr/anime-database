import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './css/main.css';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { UserAnimeProvider } from './context/UserAnimeContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <UserAnimeProvider>
        <App />
      </UserAnimeProvider>
    </BrowserRouter>
  </StrictMode>
);
