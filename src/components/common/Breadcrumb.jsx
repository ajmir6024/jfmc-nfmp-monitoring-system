import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHouse, faChevronRight } from '@fortawesome/free-solid-svg-icons';

export const Breadcrumb = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <nav aria-label="breadcrumb" className="mb-2">
      <ol className="breadcrumb mb-0 small">
        <li className="breadcrumb-item">
          <Link to="/dashboard" className="text-muted">
            <FontAwesomeIcon icon={faHouse} className="me-1" /> Home
          </Link>
        </li>
        {pathnames.map((name, index) => {
          const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          const formattedName = name.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

          return isLast ? (
            <li key={name} className="breadcrumb-item active text-success fw-semibold" aria-current="page">
              {formattedName}
            </li>
          ) : (
            <li key={name} className="breadcrumb-item">
              <Link to={routeTo} className="text-muted">{formattedName}</Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
