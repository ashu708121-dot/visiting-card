import React from 'react';
import htm from 'htm';
import { CARD_DATA } from '../data/cardData.js';
import { CardPatternBg } from './CardPatternBg.js';

const html = htm.bind(React.createElement);

function DividerSvgIcon({ type }) {
  if (type === 'user') {
    return html`
      <svg viewBox="0 0 24 24" width="14" height="14" fill="#FFFFFF" aria-hidden="true">
        <circle cx="12" cy="7.5" r="4" />
        <path d="M4.5 20a7.5 7.5 0 0 1 15 0z" />
      </svg>
    `;
  }
  if (type === 'star') {
    return html`
      <svg viewBox="0 0 24 24" width="14" height="14" fill="#FFFFFF" aria-hidden="true">
        <path d="M12 2.2l2.92 6.08 6.7.93-4.88 4.68 1.19 6.66L12 17.34l-5.93 3.21 1.19-6.66-4.88-4.68 6.7-.93z" />
      </svg>
    `;
  }
  if (type === 'phone') {
    return html`
      <svg viewBox="0 0 24 24" width="11" height="11" fill="#C2231B" aria-hidden="true">
        <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.25 1.01l-2.2 2.2z" />
      </svg>
    `;
  }
  if (type === 'email') {
    return html`
      <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#C2231B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    `;
  }
  return html`
    <svg viewBox="0 0 24 24" width="11" height="11" fill="#C2231B" aria-hidden="true">
      <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
    </svg>
  `;
}

export function CardBackFace({ onActivateContact }) {
  const stopFlip = (e) => e.stopPropagation();

  const triggerContact = (e, payload) => {
    e.stopPropagation();
    if (onActivateContact) onActivateContact(payload);
  };

  return html`
    <div className="printed-card printed-card--back">
      <${CardPatternBg} />

      <div className="card-content back-layout">
        <!-- Left Branding & Save Contact QR Column -->
        <div className="back-left">
          <div
            className="back-kamco-logo kamco-emblem-interactive"
            tabIndex="0"
            aria-label="KAMCO - Serving The Trade & Industry Since 1931"
            onPointerUp=${stopFlip}
            onClick=${stopFlip}
          >
            <img
              src="./assets/kamco-logo.png"
              alt="KAMCO - Serving The Trade & Industry Since 1931"
              draggable="false"
            />
            <span className="kamco-tooltip" role="tooltip">
              KAMCO · Est. 1931 · Symbol of Trust
            </span>
          </div>

          <div className="back-qr-save-block">
            <img
              className="back-qr-save-img"
              src="./assets/qr/save-contact.png"
              alt="Save Contact QR Code"
              draggable="false"
            />
            <div className="back-qr-save-label">SAVE CONTACT</div>
          </div>

          <a
            href=${CARD_DATA.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="back-website-link"
            onPointerUp=${stopFlip}
            onClick=${(e) => {
              e.preventDefault();
              triggerContact(e, { type: 'website' });
            }}
          >
            <svg className="back-globe-svg" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#C2231B" strokeWidth="1.9" aria-hidden="true">
              <circle cx="12" cy="12" r="9.5" />
              <ellipse cx="12" cy="12" rx="4.5" ry="9.5" />
              <path d="M2.5 12h19M12 2.5v19" />
            </svg>
            <span>WWW.KAMCO.CO.IN</span>
          </a>
        </div>

        <!-- Center Split Red Vertical Strip & White Icons -->
        <div className="back-divider" aria-hidden="true">
          <div className="back-divider__pill">
            <span className="back-divider__icon back-divider__icon--user">
              <${DividerSvgIcon} type="user" />
            </span>
            <span className="back-divider__icon back-divider__icon--star">
              <${DividerSvgIcon} type="star" />
            </span>
          </div>

          <div className="back-divider__column">
            <span className="back-divider__badge back-divider__badge--phone">
              <${DividerSvgIcon} type="phone" />
            </span>
            <span className="back-divider__badge back-divider__badge--email">
              <${DividerSvgIcon} type="email" />
            </span>
            <span className="back-divider__badge back-divider__badge--loc">
              <${DividerSvgIcon} type="location" />
            </span>
          </div>
        </div>

        <!-- Right Contact Details Column (Real Crisp HTML Typography) -->
        <div className="back-right">
          <div className="back-identity">
            <h2 className="back-name">
              <span className="back-name__cap">A</span>SHUTOSH${' '}
              <span className="back-name__cap">S</span>INGH
            </h2>
            <p className="back-role">${CARD_DATA.contact.designationCard}</p>
          </div>

          <div className="back-contact-group back-contact-group--phones">
            ${CARD_DATA.contact.phones.map(
              (phone, idx) => html`
                <button
                  key=${phone.id}
                  type="button"
                  className="card-inline-action"
                  aria-label=${`Phone options for ${phone.display}`}
                  onPointerUp=${stopFlip}
                  onClick=${(e) =>
                    triggerContact(e, { type: 'phone', index: idx })
                  }
                >
                  ${phone.display}
                </button>
              `
            )}
          </div>

          <div className="back-contact-group back-contact-group--emails">
            ${CARD_DATA.contact.emails.map(
              (email, idx) => html`
                <button
                  key=${email.id}
                  type="button"
                  className="card-inline-action"
                  aria-label=${`Email options for ${email.address}`}
                  onPointerUp=${stopFlip}
                  onClick=${(e) =>
                    triggerContact(e, { type: 'email', index: idx })
                  }
                >
                  ${email.address}
                </button>
              `
            )}
          </div>

          <button
            type="button"
            className="card-inline-action card-inline-action--address"
            aria-label="View showroom location in Google Maps"
            onPointerUp=${stopFlip}
            onClick=${(e) => triggerContact(e, { type: 'address' })}
          >
            ${CARD_DATA.contact.addressLines.map(
              (line, i) => html`<span key=${i} className="back-address-line">${line}</span>`
            )}
          </button>

          <div className="back-qr-catalog-block">
            <img
              className="back-qr-catalog-img"
              src="./assets/qr/download-catalogs.png"
              alt="Download Catalogs QR Code"
              draggable="false"
            />
            <div className="back-qr-catalog-label">DOWNLOAD CATALOGS</div>
          </div>
        </div>
      </div>

      <!-- Subtle Paper Micro-Grain & Dynamic Angle-Reactive Satin Sheen -->
      <div className="card-paper-grain" aria-hidden="true"></div>
      <div className="card-satin-sheen" aria-hidden="true"></div>
    </div>
  `;
}
