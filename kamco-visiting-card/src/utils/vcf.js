/**
 * Generates an RFC-compliant vCard (.vcf) dynamically in the browser
 * and triggers a direct contact download for mobile and desktop devices.
 */
export function buildVCardString() {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Singh;Ashutosh;;;',
    'FN:Ashutosh Singh',
    'ORG:The Krishna American Oil Co.',
    'TITLE:Manager - Power Tools Showroom',
    'TEL;TYPE=CELL,VOICE:+919914102379',
    'TEL;TYPE=WORK,VOICE:+919056772340',
    'EMAIL;TYPE=WORK,INTERNET:showroom.kamco@gmail.com',
    'EMAIL;TYPE=WORK,INTERNET:vishal.kamco@gmail.com',
    'ADR;TYPE=WORK:;;#417, Krishna Nagar, Near Madan Flour Mill Chowk;Jalandhar;Punjab;144001;India',
    'LABEL;TYPE=WORK:#417, Krishna Nagar, Near Madan Flour Mill Chowk, Jalandhar - 144001, Punjab, India',
    'URL:https://www.kamco.co.in',
    'NOTE:Authorised Distributor - Serving the Trade & Industry Since 1931',
    'END:VCARD'
  ];
  return lines.join('\r\n');
}

export function downloadVCard() {
  const vcfContent = buildVCardString();
  const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = 'Ashutosh-Singh-KAMCO.vcf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
