import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faBell, faUser, faRightFromBracket, faGear, faLifeRing } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../common/Breadcrumb';

export const Header = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="app-header">
      <div className="d-flex align-items-center gap-3">
        <button className="btn btn-sm border-0 text-muted d-lg-none" onClick={toggleSidebar} aria-label="Toggle Navigation">
          <FontAwesomeIcon icon={faBars} size="lg" />
        </button>
        <div>
          <Breadcrumb />
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        <button className="btn btn-light btn-sm position-relative rounded-circle" aria-label="Notifications">
          <FontAwesomeIcon icon={faBell} className="text-muted" />
          <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
            <span className="visually-hidden">New alerts</span>
          </span>
        </button>

        <div className="dropdown">
          <button className="btn p-0 d-flex align-items-center gap-2 border-0" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <div className="header-user-avatar">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="text-start d-none d-md-block">
              <div className="fw-semibold small text-dark leading-tight">{user?.name || 'Authorized User'}</div>
              <div className="text-muted extra-small">{user?.role || 'Staff'}</div>
            </div>
          </button>
          <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2">
            <li><h6 className="dropdown-header">Logged in as {user?.email}</h6></li>
            <li><hr className="dropdown-divider" /></li>
            <li><Link className="dropdown-item small" to="/settings"><FontAwesomeIcon icon={faUser} className="me-2 text-muted" /> My Profile</Link></li>
            <li><Link className="dropdown-item small" to="/settings"><FontAwesomeIcon icon={faGear} className="me-2 text-muted" /> Settings</Link></li>
            <li><Link className="dropdown-item small" to="/help"><FontAwesomeIcon icon={faLifeRing} className="me-2 text-muted" /> Support</Link></li>
            <li><hr className="dropdown-divider" /></li>
            <li>
              <button className="dropdown-item small text-danger" onClick={handleLogout}>
                <FontAwesomeIcon icon={faRightFromBracket} className="me-2" /> Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </header>
  );
};
