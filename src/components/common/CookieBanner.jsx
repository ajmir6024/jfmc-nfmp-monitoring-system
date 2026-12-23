import React from 'react';
import { useCookie } from '../../context/CookieContext';

export const CookieBanner = () => {
  const { consent, acceptAll, rejectNonEssential, setShowSettingsModal } = useCookie();

  if (consent) return null;

  return (
    <div className="position-fixed bottom-0 start-0 end-0 bg-dark text-white p-3 z-3 shadow-lg border-top border-success" style={{ backgroundColor: 'var(--dark-green) !important' }}>
      <div className="container-fluid d-flex flex-column flex-md-row align-items-center justify-content-between gap-3">
        <div className="small">
          We use cookies and similar technologies to improve functionality, security, and user experience across the JFMC Capacity Development Monitoring System.
        </div>
        <div className="d-flex gap-2 text-nowrap">
          <button className="btn btn-sm btn-outline-light" onClick={rejectNonEssential}>
            Reject Non-Essential
          </button>
          <button className="btn btn-sm btn-light" onClick={() => setShowSettingsModal(true)}>
            Cookie Settings
          </button>
          <button className="btn btn-sm btn-primary-green" onClick={acceptAll}>
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
};
