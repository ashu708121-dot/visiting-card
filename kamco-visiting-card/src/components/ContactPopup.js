import React, { useEffect } from 'react';
import htm from 'htm';
import { CARD_DATA } from '../data/cardData.js';

const html = htm.bind(React.createElement);

export function ContactPopup({ popup, onClose, onCopy }) {
  useEffect(() => {
    if (!popup) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [popup, onClose]);

  if (!popup) return null;

  const { type, index } = popup;

  return html`
    <div
      className="popup-backdrop"
      role="presentation"
      onClick=${onClose}
    >
      <div
        className="contact-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-title"
        onClick=${(e) => e.stopPropagation()}
      >
        <div className="contact-popup__header">
          <div>
            <span className="contact-popup__eyebrow">
              ${type === 'phone'
                ? 'Direct Telephone'
                : type === 'email'
                ? 'Email Contact'
                : 'Showroom Location'}
            </span>
            <h2 id="popup-title" className="contact-popup__title">
              ${type === 'phone'
                ? 'Call Ashutosh Singh'
                : type === 'email'
                ? 'Send Email'
                : 'View Location'}
            </h2>
          </div>
          <button
            type="button"
            className="contact-popup__close"
            onClick=${onClose}
            aria-label="Close panel"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        ${type === 'phone' &&
        html`
          <div className="contact-popup__list">
            ${CARD_DATA.contact.phones
              .filter((_, i) => index === undefined || index === i)
              .map(
                (phone) => html`
                  <div key=${phone.id} className="contact-popup__item">
                    <div className="contact-popup__meta">
                      <span className="contact-popup__label">${phone.label}</span>
                      <span className="contact-popup__value">${phone.display}</span>
                    </div>
                    <div className="contact-popup__actions">
                      <a
                        className="btn btn--primary"
                        href=${phone.telHref}
                      >
                        Call Now
                      </a>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick=${() =>
                          onCopy(phone.display, 'Number copied successfully.')
                        }
                      >
                        Copy Number
                      </button>
                    </div>
                  </div>
                `
              )}
          </div>
        `}

        ${type === 'email' &&
        html`
          <div className="contact-popup__list">
            ${CARD_DATA.contact.emails
              .filter((_, i) => index === undefined || index === i)
              .map(
                (email) => html`
                  <div key=${email.id} className="contact-popup__item">
                    <div className="contact-popup__meta">
                      <span className="contact-popup__label">${email.label}</span>
                      <span className="contact-popup__value">${email.address}</span>
                    </div>
                    <div className="contact-popup__actions">
                      <a
                        className="btn btn--primary"
                        href=${email.mailtoHref}
                      >
                        Open Email
                      </a>
                      <button
                        type="button"
                        className="btn btn--secondary"
                        onClick=${() =>
                          onCopy(email.address, 'Email copied successfully.')
                        }
                      >
                        Copy Email
                      </button>
                    </div>
                  </div>
                `
              )}
          </div>
        `}

        ${type === 'address' &&
        html`
          <div className="contact-popup__list">
            <div className="contact-popup__address-card">
              <div className="contact-popup__org">The Krishna American Oil Co. (KAMCO)</div>
              <p className="contact-popup__address">
                ${CARD_DATA.contact.fullAddress}
              </p>
            </div>
            <div className="contact-popup__actions contact-popup__actions--full">
              <a
                className="btn btn--primary"
                href=${CARD_DATA.contact.mapsSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Google Maps
              </a>
              <a
                className="btn btn--secondary"
                href=${CARD_DATA.contact.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get Directions
              </a>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
}
