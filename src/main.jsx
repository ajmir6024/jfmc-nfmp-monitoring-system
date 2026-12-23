import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App';

import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap/dist/css/bootstrap.min.css';

import './styles/variables.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/header.css';
import './styles/sidebar.css';
import './styles/footer.css';
import './styles/tables.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);