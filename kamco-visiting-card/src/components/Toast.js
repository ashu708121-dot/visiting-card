import React from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

export function Toast({ message }) {
  if (!message) return null;

  return html`
    <div className="studio-toast" role="status" aria-live="polite">
      <span className="studio-toast__dot" aria-hidden="true"></span>
      <span>${message}</span>
    </div>
  `;
}
