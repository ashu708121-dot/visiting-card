import React from 'react';
import { createRoot } from 'react-dom/client';
import htm from 'htm';
import { App } from './App.js';

const html = htm.bind(React.createElement);

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(html`<${App} />`);
}
