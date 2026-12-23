
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authService.login(email, password);
      login(res.user, res.token);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center py-4 px-3"
      style={{ backgroundColor: 'var(--dark-green, #0B3D2E)' }}
    >
      <div className="jfmc-card p-4 shadow-lg"
        style={{ maxWidth: '440px', width: '100%' }}>

        <div className="text-center mb-4">
          <div className="badge bg-success mb-2 px-3 py-2 fw-bold">
            NFMP NAGALAND
          </div>
          <h4 className="fw-bold" style={{ color: 'var(--dark-green)' }}>
            JFMC PROGRAMME
          </h4>
          <p className="text-muted small">
            Monitoring &amp; Management System
          </p>
        </div>

        <h5 className="fw-bold mb-3">Staff Login</h5>

        {error && (
          <div className="alert alert-danger small">{error}</div>
        )}

        <form onSubmit={handleLogin}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">
              Official Email
            </label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter official email"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">
              Password
            </label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary-green w-100"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Staff Sign In'}
          </button>
        </form>

        <div className="text-center mt-3">
          <Link to="/register" className="text-success small">
            Staff Registration
          </Link>
        </div>

        <hr className="my-4" />

        <div className="text-center">
          <h5 className="fw-bold mb-2">Are you a Participant?</h5>
          <p className="text-muted small">
            Access your participant account using your registered mobile number.
          </p>

          <Link
            to="/participant-login"
            className="btn btn-outline-green w-100 fw-semibold"
          >
            Participant Login
          </Link>

          <div className="mt-3">
            <Link
              to="/participant-register"
              className="text-success small fw-semibold"
            >
              New Participant? Register Here
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
