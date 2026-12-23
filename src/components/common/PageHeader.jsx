import React from 'react';

export const PageHeader = ({ title, subtitle, actions }) => {
  return (
    <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between pb-3 mb-4 border-bottom">
      <div>
        <h1 className="h3 font-weight-bold mb-1" style={{ color: 'var(--dark-green)' }}>{title}</h1>
        {subtitle && <p className="text-muted mb-0 small">{subtitle}</p>}
      </div>
      {actions && <div className="mt-3 mt-md-0 d-flex gap-2">{actions}</div>}
    </div>
  );
};
