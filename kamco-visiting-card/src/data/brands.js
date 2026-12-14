/**
 * Authorised Distributor brand manifest (4 rows x 8 columns = 32 brand slots).
 * Each entry maps directly to an original image file in ./assets/brands/.
 * To upgrade any brand tile later with a higher-resolution original asset,
 * replace the corresponding PNG file in /assets/brands/<slug>.png while keeping
 * the filename unchanged — aspect ratio is always preserved via contain fitting.
 */
export const BRAND_GRID_LAYOUT = {
  canvasWidth: 2100,
  canvasHeight: 1200,
  columns: [
    { x: 98, w: 218 },
    { x: 339, w: 218 },
    { x: 580, w: 218 },
    { x: 821, w: 218 },
    { x: 1062, w: 218 },
    { x: 1303, w: 218 },
    { x: 1544, w: 218 },
    { x: 1785, w: 218 }
  ],
  rows: [
    { y: 574, h: 109 },
    { y: 705, h: 109 },
    { y: 836, h: 110 },
    { y: 967, h: 111 }
  ]
};

export const BRAND_LOGOS = [
  // Row 1
  { row: 0, col: 0, slug: 'deerfos', name: 'DEERFOS', src: './assets/brands/deerfos.png' },
  { row: 0, col: 1, slug: 'totem', name: 'TOTEM', src: './assets/brands/totem.png' },
  { row: 0, col: 2, slug: 'tvs', name: 'TVS', src: './assets/brands/tvs.png' },
  { row: 0, col: 3, slug: 'makita', name: 'MAKITA', src: './assets/brands/makita.png' },
  { row: 0, col: 4, slug: 'fag', name: 'FAG Schaeffler', src: './assets/brands/fag.png' },
  { row: 0, col: 5, slug: 'bpt', name: 'BPT Birla Precision', src: './assets/brands/bpt.png' },
  { row: 0, col: 6, slug: 'greenleaf', name: 'Greenleaf', src: './assets/brands/greenleaf.png' },
  { row: 0, col: 7, slug: 'hurco', name: 'HURCO', src: './assets/brands/hurco.png' },

  // Row 2
  { row: 1, col: 0, slug: 'vargus', name: 'VARGUS', src: './assets/brands/vargus.png' },
  { row: 1, col: 1, slug: 'seco', name: 'SECO', src: './assets/brands/seco.png' },
  { row: 1, col: 2, slug: 'insize', name: 'INSIZE', src: './assets/brands/insize.png' },
  { row: 1, col: 3, slug: 'orient', name: 'ORIENT', src: './assets/brands/orient.png' },
  { row: 1, col: 4, slug: 'addison', name: 'ADDISON', src: './assets/brands/addison.png' },
  { row: 1, col: 5, slug: 'dewalt-stanley', name: 'DEWALT / STANLEY', src: './assets/brands/dewalt-stanley.png' },
  { row: 1, col: 6, slug: 'stihl', name: 'STIHL', src: './assets/brands/stihl.png' },
  { row: 1, col: 7, slug: 'bosch', name: 'BOSCH', src: './assets/brands/bosch.png' },

  // Row 3
  { row: 2, col: 0, slug: 'tg', name: 'TG', src: './assets/brands/tg.png' },
  { row: 2, col: 1, slug: 'sunner-india', name: 'SUNNER INDIA', src: './assets/brands/sunner-india.png' },
  { row: 2, col: 2, slug: 'continental', name: 'Continental V-Belts', src: './assets/brands/continental.png' },
  { row: 2, col: 3, slug: 'pidilite', name: 'Pidilite', src: './assets/brands/pidilite.png' },
  { row: 2, col: 4, slug: 'dh-secheron', name: 'D&H Secheron', src: './assets/brands/dh-secheron.png' },
  { row: 2, col: 5, slug: 'cumi', name: 'CUMI', src: './assets/brands/cumi.png' },
  { row: 2, col: 6, slug: 'rolon', name: 'ROLON', src: './assets/brands/rolon.png' },
  { row: 2, col: 7, slug: 'meba', name: 'MEBA', src: './assets/brands/meba.png' },

  // Row 4
  { row: 3, col: 0, slug: 'apl', name: 'APL', src: './assets/brands/apl.png' },
  { row: 3, col: 1, slug: 'raaj', name: 'RAAJ', src: './assets/brands/raaj.png' },
  { row: 3, col: 2, slug: 'molygraph', name: 'MOLYGRAPH', src: './assets/brands/molygraph.png' },
  { row: 3, col: 3, slug: 'milwaukee', name: 'Milwaukee', src: './assets/brands/milwaukee.png' },
  { row: 3, col: 4, slug: 'hilti', name: 'HILTI', src: './assets/brands/hilti.png' },
  { row: 3, col: 5, slug: 'katashi', name: 'KATASHI', src: './assets/brands/katashi.png' },
  { row: 3, col: 6, slug: 'bds', name: 'BDS Maschinen', src: './assets/brands/bds.png' },
  { row: 3, col: 7, slug: 'veedol', name: 'Veedol', src: './assets/brands/veedol.png' }
];
