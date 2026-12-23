import React, { useState } from 'react';
import { useCookie } from '../../context/CookieContext';

export const CookieSettingsModal = () => {
  const { showSettingsModal, setShowSettingsModal, saveCustomSettings } = useCookie();
  const [analytics, setAnalytics] = useState(false);
  const [preferences, setPreferences] = useState(true);

  if (!showSettingsModal) return null;

  return (
    <div className="modal show d-block tab-index-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header" style={{ backgroundColor: 'var(--light-green)' }}>
            <h5 className="modal-title text-success fw-bold">Cookie Preferences</h5>
            <button type="button" className="btn-close" onClick={() => setShowSettingsModal(false)}></button>
          </div>
          <div className="modal-body">
            <div className="mb-3">
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" checked disabled id="necessaryCookies" />
                <label className="form-check-label fw-bold" htmlFor="necessaryCookies">Strictly Necessary Cookies</label>
              </div>
              <p className="text-muted small">Essential for system session stability, authentication state, and security routing.</p>
            </div>
            <div className="mb-3">
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="analyticsCookies" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
                <label className="form-check-label fw-bold" htmlFor="analyticsCookies">Analytics & Performance</label>
              </div>
              <p className="text-muted small">Helps us evaluate system aggregate usage and page performance metrics.</p>
            </div>
            <div className="mb-3">
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="prefCookies" checked={preferences} onChange={(e) => setPreferences(e.target.checked)} />
                <label className="form-check-label fw-bold" htmlFor="prefCookies">Preference Cookies</label>
              </div>
              <p className="text-muted small">Remembers layout settings, collapsed sidebar choices, and filter selections.</p>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-sm btn-secondary" onClick={() => setShowSettingsModal(false)}>Cancel</button>
            <button className="btn btn-sm btn-primary-green" onClick={() => saveCustomSettings({ analytics, preferences })}>Save Preferences</button>
          </div>
        </div>
      </div>
    </div>
  );
};
