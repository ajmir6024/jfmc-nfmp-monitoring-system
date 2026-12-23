import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const AccessibilityPage = () => {
  return (
    <div className="container-fluid">
      <PageHeader title="Accessibility Commitment" subtitle="WCAG 2.1 Compliance Framework" />
      <div className="jfmc-card">
        <h5>Accessible Design Standards</h5>
        <p className="text-muted">
          This web application is built with high contrast standards (Dark Green on White), keyboard navigation focus rings, semantic markup, and screen-reader compatibility.
        </p>
      </div>
    </div>
  );
};
