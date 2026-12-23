import React from 'react';

export const ProgressBar = ({ value, max = 100, label, showPercentage = true }) => {
  const percentage = Math.min(Math.round((value / max) * 100), 100);

  return (
    <div className="w-100 mb-2">
      {(label || showPercentage) && (
        <div className="d-flex justify-content-between mb-1 small fw-medium">
          {label && <span>{label}</span>}
          {showPercentage && <span>{percentage}%</span>}
        </div>
      )}
      <div className="progress" style={{ height: '8px', backgroundColor: 'var(--border-color)' }}>
        <div
          className="progress-bar"
          role="progressbar"
          style={{ width: `${percentage}%`, backgroundColor: 'var(--primary-green)' }}
          aria-valuenow={value}
          aria-valuemin="0"
          aria-valuemax={max}
        ></div>
      </div>
    </div>
  );
};
