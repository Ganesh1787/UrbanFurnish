import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

/**
 * Application entry point
 *
 * Renders the top-level React component into the DOM element with id `root`.
 * - Wraps `<App />` in `React.StrictMode` for development checks.
 * - `reportWebVitals` is optional performance measurement utility.
 *
 * No inputs. Mounts UI into `public/index.html` where `<div id="root"></div>` exists.
 */
ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
);

// Initialize performance reporting (no-op unless you configure it)
reportWebVitals();

