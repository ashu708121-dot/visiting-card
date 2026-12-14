import React from 'react';
import htm from 'htm';
import { CARD_DATA } from '../data/cardData.js';
import { BRAND_LOGOS } from '../data/brands.js';
import { CardPatternBg } from './CardPatternBg.js';

const html = htm.bind(React.createElement);

export function CardFrontFace({ onActivateWebsite }) {
  const stopFlip = (e) => e.stopPropagation();

  return html`
    <div className="printed-card printed-card--front">
      <${CardPatternBg} />

      <div className="card-content">
        <!-- Top Badges & Official KAMCO Emblem -->
        <div className="front-header">
          <div className="front-badge front-badge--iso" title="ISO 9001:2015 Certified">
            <img
              src="./assets/badges/iso-9001.png"
              alt="ISO 9001:2015"
              draggable="false"
            />
          </div>

          <div
            className="front-kamco-logo kamco-emblem-interactive"
            tabIndex="0"
            aria-label="The Krishna American Oil Co. - Since 1931, Symbol of Trust"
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

          <div className="front-badge front-badge--94" title="94 Years of Trust Since 1931">
            <img
              src="./assets/badges/kamco-94.png"
              alt="94 Years KAMCO"
              draggable="false"
            />
          </div>
        </div>

        <!-- Crisp Real HTML Company Heading -->
        <h1 className="front-company-title">
          ${CARD_DATA.companyName}
        </h1>

        <!-- Red Horizontal Rule + Real HTML Subheading -->
        <div className="front-subtitle-row">
          <span className="front-rule" aria-hidden="true"></span>
          <span className="front-subtitle">${CARD_DATA.subtitle}</span>
          <span className="front-rule" aria-hidden="true"></span>
        </div>

        <!-- 32 Independent Brand Logo Elements (4x8 Grid) -->
        <div className="brand-grid" role="list" aria-label="Authorised Distributor Brands">
          ${BRAND_LOGOS.map(
            (brand) => html`
              <div
                key=${brand.slug}
                className="brand-tile"
                role="listitem"
                title=${brand.name}
                onPointerUp=${stopFlip}
                onClick=${stopFlip}
              >
                <img
                  src=${brand.src}
                  alt=${brand.name}
                  loading="eager"
                  draggable="false"
                />
                <span className="brand-tooltip" aria-hidden="true">${brand.name}</span>
              </div>
            `
          )}
        </div>

        <!-- Real HTML Clickable Website Footer -->
        <div className="front-footer">
          <a
            href=${CARD_DATA.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="front-website-link"
            onPointerUp=${stopFlip}
            onClick=${(e) => {
              e.stopPropagation();
              if (onActivateWebsite) {
                e.preventDefault();
                onActivateWebsite();
              }
            }}
          >
            WWW.KAMCO.CO.IN
          </a>
        </div>
      </div>

      <!-- Subtle Paper Micro-Grain & Dynamic Angle-Reactive Satin Sheen -->
      <div className="card-paper-grain" aria-hidden="true"></div>
      <div className="card-satin-sheen" aria-hidden="true"></div>
    </div>
  `;
}
