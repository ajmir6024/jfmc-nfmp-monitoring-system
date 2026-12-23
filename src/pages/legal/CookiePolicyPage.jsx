import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const CookiePolicyPage = () => {
  return (
    <div className="container-fluid">
      <PageHeader title="Cookie Policy" subtitle="Local storage and session management details" />
      <div className="jfmc-card">
        <h5>Use of Local Storage Technologies</h5>
        <p className="text-muted">
          We use local browser session storage to maintain authentication state, preserve user layout settings, and enhance dashboard responsiveness.
        </p>
      </div>
    </div>
  );
};
