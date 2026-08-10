import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
// import './style.css'; // Removed in favor of global assets/style.css

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
