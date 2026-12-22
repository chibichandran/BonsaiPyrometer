import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/styles/variables.css';
import '@/styles/global.css';
import '@/styles/menu.css';
import '@/styles/panels.css';
import '@/styles/transitions.css';
import '@/styles/hud.css';
import '@/styles/interaction.css';
import '@/styles/thermal.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
