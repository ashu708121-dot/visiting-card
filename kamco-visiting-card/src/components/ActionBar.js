import React from 'react';
import htm from 'htm';
import { CARD_DATA } from '../data/cardData.js';

const html = htm.bind(React.createElement);

function Icon({ name }) {
  switch (name) {
    case 'phone':
      return html`
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      `;
    case 'email':
      return html`
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      `;
    case 'location':
      return html`
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      `;
    case 'website':
      return html`
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      `;
    case 'flip':
      return html`
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
      `;
    case 'share':
      return html`
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
        </svg>
      `;
    case 'save':
      return html`
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M19 8v6M22 11h-6" />
        </svg>
      `;
    default:
      return null;
  }
}

export function ActionBar({
  onOpenPopup,
  onFlip,
  onShare,
  onSaveContact
}) {
  return html`
    <nav className="action-bar" aria-label="Digital card actions">
      <button
        type="button"
        className="action-btn"
        onClick=${() => onOpenPopup('phone')}
      >
        <span className="action-btn__icon"><${Icon} name="phone" /></span>
        <span className="action-btn__label">Call</span>
      </button>

      <button
        type="button"
        className="action-btn"
        onClick=${() => onOpenPopup('email')}
      >
        <span className="action-btn__icon"><${Icon} name="email" /></span>
        <span className="action-btn__label">Email</span>
      </button>

      <button
        type="button"
        className="action-btn"
        onClick=${() => onOpenPopup('address')}
      >
        <span className="action-btn__icon"><${Icon} name="location" /></span>
        <span className="action-btn__label">Location</span>
      </button>

      <a
        className="action-btn"
        href=${CARD_DATA.websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="action-btn__icon"><${Icon} name="website" /></span>
        <span className="action-btn__label">Website</span>
      </a>

      <button
        type="button"
        className="action-btn"
        onClick=${onFlip}
      >
        <span className="action-btn__icon"><${Icon} name="flip" /></span>
        <span className="action-btn__label">Flip</span>
      </button>

      <button
        type="button"
        className="action-btn"
        onClick=${onShare}
      >
        <span className="action-btn__icon"><${Icon} name="share" /></span>
        <span className="action-btn__label">Share</span>
      </button>

      <button
        type="button"
        className="action-btn action-btn--accent"
        onClick=${onSaveContact}
      >
        <span className="action-btn__icon"><${Icon} name="save" /></span>
        <span className="action-btn__label">Save Contact</span>
      </button>
    </nav>
  `;
}
