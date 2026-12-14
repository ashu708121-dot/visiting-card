export const CARD_DATA = {
  companyName: 'THE KRISHNA AMERICAN OIL CO.',
  companyShort: 'KAMCO',
  subtitle: 'AUTHORISED DISTRIBUTOR',
  established: 'SINCE 1931',
  tagline: 'Symbol of Trust',
  websiteDisplay: 'www.kamco.co.in',
  websiteUrl: 'https://www.kamco.co.in',

  contact: {
    nameUpper: 'ASHUTOSH SINGH',
    fullName: 'Ashutosh Singh',
    designation: 'Manager – Power Tools Showroom',
    designationCard: 'Manager - Power Tools Showroom',
    phones: [
      {
        id: 'phone-1',
        display: '+91 99141 02379',
        raw: '+919914102379',
        telHref: 'tel:+919914102379',
        label: 'Primary Mobile'
      },
      {
        id: 'phone-2',
        display: '+91 90567 72340',
        raw: '+919056772340',
        telHref: 'tel:+919056772340',
        label: 'Showroom Direct'
      }
    ],
    emails: [
      {
        id: 'email-1',
        address: 'showroom.kamco@gmail.com',
        mailtoHref: 'mailto:showroom.kamco@gmail.com',
        label: 'Power Tools Showroom'
      },
      {
        id: 'email-2',
        address: 'vishal.kamco@gmail.com',
        mailtoHref: 'mailto:vishal.kamco@gmail.com',
        label: 'KAMCO Office'
      }
    ],
    addressLines: [
      '#417, Krishna Nagar,',
      'Near Madan Flour Mill Chowk,',
      'Jalandhar - 144 001 (PB) India'
    ],
    fullAddress:
      '#417, Krishna Nagar, Near Madan Flour Mill Chowk, Jalandhar - 144001, Punjab, India',
    mapsSearchUrl:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent(
        '#417, Krishna Nagar, Near Madan Flour Mill Chowk, Jalandhar - 144001, Punjab, India'
      ),
    mapsDirectionsUrl:
      'https://www.google.com/maps/dir/?api=1&destination=' +
      encodeURIComponent(
        '#417, Krishna Nagar, Near Madan Flour Mill Chowk, Jalandhar - 144001, Punjab, India'
      )
  },

  shareText: [
    'Ashutosh Singh',
    'Manager – Power Tools Showroom',
    'The Krishna American Oil Co.',
    '+91 99141 02379',
    '+91 90567 72340',
    'showroom.kamco@gmail.com',
    'www.kamco.co.in'
  ].join('\n')
};

/**
 * Interactive hotspots defined in normalized card-face coordinates [u, v]
 * where u in [0, 1] left->right, v in [0, 1] top->bottom on each printed face.
 * These are mapped onto the 3D card mesh's local coordinate system every frame.
 */
export const CARD_HOTSPOTS = [
  // Front face (Company side) website footer
  {
    id: 'front-website',
    face: 'front',
    type: 'website',
    label: 'Visit www.kamco.co.in',
    u0: 0.25,
    v0: 0.895,
    u1: 0.75,
    v1: 0.96
  },
  // Back face (Ashutosh Singh side)
  {
    id: 'back-phone-1',
    face: 'back',
    type: 'phone',
    payloadIndex: 0,
    label: '+91 99141 02379',
    u0: 0.54,
    v0: 0.41,
    u1: 0.76,
    v1: 0.46
  },
  {
    id: 'back-phone-2',
    face: 'back',
    type: 'phone',
    payloadIndex: 1,
    label: '+91 90567 72340',
    u0: 0.54,
    v0: 0.46,
    u1: 0.76,
    v1: 0.51
  },
  {
    id: 'back-email-1',
    face: 'back',
    type: 'email',
    payloadIndex: 0,
    label: 'showroom.kamco@gmail.com',
    u0: 0.54,
    v0: 0.525,
    u1: 0.90,
    v1: 0.575
  },
  {
    id: 'back-email-2',
    face: 'back',
    type: 'email',
    payloadIndex: 1,
    label: 'vishal.kamco@gmail.com',
    u0: 0.54,
    v0: 0.575,
    u1: 0.86,
    v1: 0.625
  },
  {
    id: 'back-address',
    face: 'back',
    type: 'address',
    label: 'View Location in Maps',
    u0: 0.54,
    v0: 0.64,
    u1: 0.90,
    v1: 0.79
  },
  {
    id: 'back-website',
    face: 'back',
    type: 'website',
    label: 'Visit www.kamco.co.in',
    u0: 0.145,
    v0: 0.885,
    u1: 0.405,
    v1: 0.945
  }
];
