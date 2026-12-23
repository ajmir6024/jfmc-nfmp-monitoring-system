import React, { createContext, useContext, useState, useEffect } from 'react';

const CookieContext = createContext(null);

export const CookieProvider = ({ children }) => {
  const [consent, setConsent] = useState(null);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('jfmc_cookie_consent');
    if (saved) {
      setConsent(JSON.parse(saved));
    }
  }, []);

  const acceptAll = () => {
    const fullConsent = { necessary: true, analytics: true, preferences: true };
    setConsent(fullConsent);
    localStorage.setItem('jfmc_cookie_consent', JSON.stringify(fullConsent));
  };

  const rejectNonEssential = () => {
    const minConsent = { necessary: true, analytics: false, preferences: false };
    setConsent(minConsent);
    localStorage.setItem('jfmc_cookie_consent', JSON.stringify(minConsent));
  };

  const saveCustomSettings = (settings) => {
    const updated = { necessary: true, ...settings };
    setConsent(updated);
    localStorage.setItem('jfmc_cookie_consent', JSON.stringify(updated));
    setShowSettingsModal(false);
  };

  return (
    <CookieContext.Provider value={{
      consent,
      acceptAll,
      rejectNonEssential,
      saveCustomSettings,
      showSettingsModal,
      setShowSettingsModal
    }}>
      {children}
    </CookieContext.Provider>
  );
};

export const useCookie = () => useContext(CookieContext);
