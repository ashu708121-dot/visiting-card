import { CARD_DATA } from '../data/cardData.js';

export async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(textarea);
  if (!ok) {
    throw new Error('Clipboard copy failed');
  }
  return true;
}

export async function shareDigitalCard() {
  const shareUrl = window.location.href;
  const payload = {
    title: 'Ashutosh Singh – KAMCO | The Krishna American Oil Co.',
    text: CARD_DATA.shareText,
    url: shareUrl
  };

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share(payload);
      return { method: 'native' };
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return { method: 'cancelled' };
      }
    }
  }

  await copyTextToClipboard(`${CARD_DATA.shareText}\n${shareUrl}`);
  return { method: 'clipboard' };
}
