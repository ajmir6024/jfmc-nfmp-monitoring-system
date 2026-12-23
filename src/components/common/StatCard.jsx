import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export const StatCard = ({ title, value, subtext, icon, color = "var(--primary-green)" }) => {
  return (
    <div className="jfmc-card h-100 d-flex align-items-center justify-content-between">
      <div>
        <span className="text-muted small fw-semibold text-uppercase">{title}</span>
        <h3 className="mb-0 mt-1 fw-bold" style={{ color: 'var(--dark-green)' }}>{value}</h3>
        {subtext && <small className="text-muted">{subtext}</small>}
      </div>
      {icon && (
        <div className="p-3 rounded-circle" style={{ backgroundColor: 'var(--light-green)', color }}>
          <FontAwesomeIcon icon={icon} size="lg" />
        </div>
      )}
    </div>
  );
};
