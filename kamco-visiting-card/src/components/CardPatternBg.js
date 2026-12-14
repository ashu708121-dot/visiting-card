import React, { useId } from 'react';
import htm from 'htm';

const html = htm.bind(React.createElement);

/**
 * Infinite-resolution SVG geometric hex-pinwheel background pattern
 * matching the physical KAMCO cardstock texture cleanly without photographic shadows.
 */
export function CardPatternBg() {
  const uid = useId().replace(/:/g, '');
  const patId = `kamco-hex-${uid}`;
  const gradId = `kamco-paper-${uid}`;

  // Equilateral hex-star lattice geometry (period dx=249, dy=143.76)
  const L = 83;
  const h = L * Math.sqrt(3); // ~143.76
  const w = L * 3; // 249
  const centers = [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
    [w * 0.5, h * 0.5],
    [-w * 0.5, h * 0.5],
    [w * 1.5, h * 0.5]
  ];

  const spokes = [];
  centers.forEach(([cx, cy], ci) => {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const px = -sin;
      const py = cos;

      const x0 = cx + cos * 8;
      const y0 = cy + sin * 8;
      const x1 = cx + cos * L;
      const y1 = cy + sin * L;
      const hw0 = 0.8;
      const hw1 = 5.6;

      const pts = [
        `${(x0 - px * hw0).toFixed(2)},${(y0 - py * hw0).toFixed(2)}`,
        `${(x0 + px * hw0).toFixed(2)},${(y0 + py * hw0).toFixed(2)}`,
        `${(x1 + px * hw1).toFixed(2)},${(y1 + py * hw1).toFixed(2)}`,
        `${(x1 - px * hw1).toFixed(2)},${(y1 - py * hw1).toFixed(2)}`
      ].join(' ');

      spokes.push(html`<polygon key=${`${ci}-${k}`} points=${pts} />`);
    }
  });

  return html`
    <svg
      className="card-pattern-svg"
      viewBox="0 0 1050 600"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id=${gradId} cx="46%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#F5F5F4" />
          <stop offset="58%" stopColor="#ECECEB" />
          <stop offset="100%" stopColor="#E3E4E3" />
        </radialGradient>

        <pattern
          id=${patId}
          width=${w}
          height=${h}
          patternUnits="userSpaceOnUse"
          patternTransform="translate(57, 42)"
        >
          <g fill="rgba(182, 184, 189, 0.38)">
            ${spokes}
          </g>
        </pattern>
      </defs>

      <rect width="1050" height="600" fill=${`url(#${gradId})`} />
      <rect width="1050" height="600" fill=${`url(#${patId})`} />
    </svg>
  `;
}
