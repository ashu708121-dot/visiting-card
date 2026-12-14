# KAMCO – Interactive 3D Digital Visiting Card

A production-ready, physically modeled interactive 3D digital visiting card for **The Krishna American Oil Co. (KAMCO)** and **Ashutosh Singh** (Manager – Power Tools Showroom).

Built with **React 18** and **Three.js** using self-contained ES modules (`vendor/`), requiring zero build step or backend services.

## Features

- **Authentic Double-Sided 3D Card Geometry**: Extruded rounded-rectangle card body with physical thickness, beveled edges, satin-matte printed paper micro-texture, and perfectly aligned front (Company / 32 Authorised Distributor brand logos) and back (Ashutosh Singh contact details + original QR codes) faces.
- **Commercial Photography Studio Lighting**: Softbox key, fill, and rim lights, subtle studio environment reflections (`RoomEnvironment`), soft cast shadows, and dynamic contact shadow on a pure light studio pedestal.
- **Smooth Animations**:
  - Quintic-eased entrance animation on initial load
  - Subtle `5.2s` vertical floating animation
  - Mouse and touch parallax tilt (reduced intensity on mobile)
  - `800ms` physical `180°` card flip on click, swipe, keyboard (`F` / `←` / `→`), or `FLIP CARD` button
- **Card-Attached Interactive Hotspots**: Projected directly from the 3D card mesh matrix onto phone numbers, emails, physical address, and `www.kamco.co.in` so hitboxes move, tilt, and flip with the card.
- **Direct Actions**:
  - Call / Copy either phone number (`+91 99141 02379`, `+91 90567 72340`)
  - Open Email / Copy (`showroom.kamco@gmail.com`, `vishal.kamco@gmail.com`)
  - View Location / Open in Google Maps / Get Directions
  - Native Web Share API with clipboard fallback
  - Dynamic vCard (`.vcf`) download (`Ashutosh-Singh-KAMCO.vcf`)
- **Accessibility**: Full keyboard navigation, focus states, ARIA attributes, and `prefers-reduced-motion` support.

## Upgrading Brand Logos Later

All 32 brand tiles on the company side are rendered as independent `<img>` elements (`object-fit: contain`) inside `src/components/CardFrontFace.js`, mapped via `src/data/brands.js` directly to `assets/brands/<slug>.png`.

To swap in higher-resolution original logo files later:
1. Replace the matching PNG file inside `assets/brands/` (e.g. `bosch.png`, `milwaukee.png`, `makita.png`, etc.) keeping the same filename.
2. Refresh the browser — every brand image updates immediately while preserving its aspect ratio.

## Local Preview

Serve the project folder with any static HTTP server (ES modules require HTTP rather than `file://`):

```bash
# Using Node
npx serve .

# Or using Python
python -m http.server 3000
```

Then open `http://localhost:3000`.

## Deployment

### Vercel
1. Push this directory to a GitHub/GitLab/Bitbucket repository (or install Vercel CLI and run `vercel` inside this folder).
2. Framework Preset: **Other** (or leave defaults — `vercel.json` already sets `framework: null`, `buildCommand: null`, and `outputDirectory: "."`).
3. Deploy — your static site goes live directly from `.`.

### Netlify
1. Drag and drop the project folder into Netlify Drop, or connect the Git repository.
2. Leave Build command empty and Publish directory as `.`.

### GitHub Pages
1. Push to a GitHub repository.
2. Go to **Settings → Pages → Build and deployment** and select **Deploy from a branch** (`main`, `/ (root)`).
