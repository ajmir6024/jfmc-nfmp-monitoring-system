import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFolderOpen } from '@fortawesome/free-solid-svg-icons';

export const EmptyState = ({ title = "No Data Available", message = "There are no entries to display at this moment.", action }) => {
  return (
    <div className="text-center py-5 jfmc-card my-3">
      <FontAwesomeIcon icon={faFolderOpen} size="3x" className="mb-3 text-muted" />
      <h5 className="fw-semibold text-dark">{title}</h5>
      <p className="text-muted small mx-auto" style={{ maxWidth: '400px' }}>{message}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
};
