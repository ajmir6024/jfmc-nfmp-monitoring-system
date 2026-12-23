import React from 'react';

export const SkeletonTable = ({ rows = 5 }) => {
  return (
    <div className="jfmc-table-container p-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="placeholder-glow d-flex justify-content-between mb-3">
          <span className="placeholder col-3"></span>
          <span className="placeholder col-2"></span>
          <span className="placeholder col-4"></span>
          <span className="placeholder col-1"></span>
        </div>
      ))}
    </div>
  );
};
