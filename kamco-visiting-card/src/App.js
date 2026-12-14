import React, { useCallback, useEffect, useRef, useState } from 'react';
import htm from 'htm';
import { CARD_DATA } from './data/cardData.js';
import { CardStage } from './scene/CardStage.js';
import { ActionBar } from './components/ActionBar.js';
import { ContactPopup } from './components/ContactPopup.js';
import { Toast } from './components/Toast.js';
import { downloadVCard } from './utils/vcf.js';
import { copyTextToClipboard, shareDigitalCard } from './utils/share.js';

const html = htm.bind(React.createElement);

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function App() {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [popup, setPopup] = useState(null);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [introDone, setIntroDone] = useState(() => reducedMotion);
  const [uiRevealed, setUiRevealed] = useState(() => reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setIntroDone(true);
      setUiRevealed(true);
    }
  }, [reducedMotion]);

  const handleRevealUI = useCallback(() => {
    setUiRevealed(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
    setUiRevealed(true);
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleToggleFlip = useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleReady = useCallback(() => {
    setIsReady(true);
  }, []);

  const handleActivateWebsite = useCallback(() => {
    window.open(CARD_DATA.websiteUrl, '_blank', 'noopener,noreferrer');
  }, []);

  const handleActivateContact = useCallback(
    (payload) => {
      if (payload.type === 'website') {
        handleActivateWebsite();
        return;
      }
      setPopup(payload);
    },
    [handleActivateWebsite]
  );

  const handleCopy = useCallback(
    async (value, successMsg) => {
      try {
        await copyTextToClipboard(value);
        showToast(successMsg);
      } catch {
        showToast('Could not copy to clipboard.');
      }
    },
    [showToast]
  );

  const handleSaveContact = useCallback(() => {
    downloadVCard();
    showToast('Contact card (.vcf) downloaded.');
  }, [showToast]);

  const handleShare = useCallback(async () => {
    try {
      const result = await shareDigitalCard();
      if (result.method === 'clipboard') {
        showToast('Contact details & link copied to clipboard.');
      }
    } catch {
      showToast('Unable to share right now.');
    }
  }, [showToast]);

  // Keyboard navigation: F or Left/Right arrows flip card when popup is closed
  useEffect(() => {
    const onKeyDown = (e) => {
      if (popup) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'f' || e.key === 'F' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleToggleFlip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [popup, handleToggleFlip]);

  return html`
    <div className=${`studio-shell ${uiRevealed ? 'is-revealed' : 'is-intro'}`}>
      <header className="studio-header">
        <div className="studio-brand">
          <img
            src="./assets/kamco-logo.png"
            alt="KAMCO Emblem"
            className="studio-brand__logo"
          />
          <div className="studio-brand__text">
            <span className="studio-brand__name">The Krishna American Oil Co.</span>
            <span className="studio-brand__sub">Ashutosh Singh · Manager – Power Tools Showroom</span>
          </div>
        </div>

        <div className="studio-side-pill" aria-label="Active card face">
          <button
            type="button"
            className=${`side-tab ${!isFlipped ? 'is-active' : ''}`}
            onClick=${() => setIsFlipped(false)}
          >
            Company
          </button>
          <button
            type="button"
            className=${`side-tab ${isFlipped ? 'is-active' : ''}`}
            onClick=${() => setIsFlipped(true)}
          >
            Contact
          </button>
        </div>
      </header>

      <main className="studio-main">
        <div className="stage-wrapper">
          <${CardStage}
            isFlipped=${isFlipped}
            onToggleFlip=${handleToggleFlip}
            onActivateContact=${handleActivateContact}
            onActivateWebsite=${handleActivateWebsite}
            onReady=${handleReady}
            onRevealUI=${handleRevealUI}
            onIntroComplete=${handleIntroComplete}
            reducedMotion=${reducedMotion}
          />
          ${!isReady &&
          introDone &&
          html`
            <div className="stage-loader" aria-hidden="true">
              <div className="stage-loader__card"></div>
            </div>
          `}
        </div>

        <div className="flip-control-row">
          <button
            type="button"
            className="flip-pill-btn"
            onClick=${handleToggleFlip}
            aria-pressed=${isFlipped}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
              <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
              <path d="M16 16h5v5" />
            </svg>
            <span>FLIP CARD</span>
          </button>
          <span className="flip-hint">
            ${isFlipped
              ? 'Tap phone, email, address or website · Click card to flip'
              : 'Hover logos for details · Drag to inspect 3D card · Click to flip'}
          </span>
        </div>
      </main>

      <footer className="studio-footer">
        <${ActionBar}
          onOpenPopup=${(type) => setPopup({ type })}
          onFlip=${handleToggleFlip}
          onShare=${handleShare}
          onSaveContact=${handleSaveContact}
        />
      </footer>

      <${ContactPopup}
        popup=${popup}
        onClose=${() => setPopup(null)}
        onCopy=${handleCopy}
      />

      <${Toast} message=${toast} />
    </div>
  `;
}
