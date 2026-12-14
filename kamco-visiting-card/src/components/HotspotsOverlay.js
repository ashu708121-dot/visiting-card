import React from 'react';
import htm from 'htm';
import { CARD_HOTSPOTS } from '../data/cardData.js';

const html = htm.bind(React.createElement);

export function HotspotsOverlay({ hotspotRefs, onActivateHotspot }) {
  return html`
    <div className="hotspots-layer" aria-label="Interactive card contact links">
      ${CARD_HOTSPOTS.map((spot) => {
        const handleClick = (e) => {
          e.stopPropagation();
          onActivateHotspot(spot);
        };
        const handleKeyDown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            e.stopPropagation();
            onActivateHotspot(spot);
          }
        };
        return html`
          <button
            key=${spot.id}
            ref=${(el) => {
              if (el) {
                hotspotRefs.current[spot.id] = el;
              } else {
                delete hotspotRefs.current[spot.id];
              }
            }}
            type="button"
            className=${`card-hotspot card-hotspot--${spot.type}`}
            title=${spot.label}
            aria-label=${spot.label}
            onClick=${handleClick}
            onPointerUp=${(e) => e.stopPropagation()}
            onKeyDown=${handleKeyDown}
          >
            <span className="card-hotspot__ring" aria-hidden="true"></span>
          </button>
        `;
      })}
    </div>
  `;
}
