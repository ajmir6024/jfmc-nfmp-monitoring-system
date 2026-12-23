import React from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation, faHouse } from '@fortawesome/free-solid-svg-icons';

export const NotFoundPage = () => {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light text-center p-4">
      <div>
        <FontAwesomeIcon icon={faTriangleExclamation} size="4x" className="text-warning mb-3" />
        <h1 className="display-4 fw-bold" style={{ color: 'var(--dark-green)' }}>404</h1>
        <h4 className="fw-semibold mb-2">Page Not Found</h4>
        <p className="text-muted mb-4" style={{ maxWidth: '450px' }}>
          The requested page or resource could not be found within the system directory.
        </p>
        <Link to="/dashboard" className="btn btn-primary-green">
          <FontAwesomeIcon icon={faHouse} className="me-2" /> Back to Dashboard
        </Link>
      </div>
    </div>
  );
};
