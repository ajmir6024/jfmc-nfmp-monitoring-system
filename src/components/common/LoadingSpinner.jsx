import React from 'react';

export const LoadingSpinner = ({ label = "Loading data..." }) => {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5">
      <div className="spinner-border" style={{ color: 'var(--primary-green)' }} role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <span className="mt-2 text-muted small fw-medium">{label}</span>
    </div>
  );
};
