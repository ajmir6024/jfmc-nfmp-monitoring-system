import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons';

export const ErrorState = ({ message = "Something went wrong while loading data.", onRetry }) => {
  return (
    <div className="alert alert-danger d-flex align-items-center justify-content-between my-3" role="alert">
      <div className="d-flex align-items-center">
        <FontAwesomeIcon icon={faTriangleExclamation} className="me-2 fs-5" />
        <div>{message}</div>
      </div>
      {onRetry && (
        <button className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
};
