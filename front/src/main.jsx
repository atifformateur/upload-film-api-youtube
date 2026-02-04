/**
 * Point d'entrée de l'application React
 * 
 * Monte le composant App dans l'élément #root du HTML.
 * Le fichier styles.css est importé ici → tous les styles sont centralisés.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
