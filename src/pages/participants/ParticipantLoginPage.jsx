
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api/v1';

const ParticipantLoginPage = () => {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await axios.post(`${API}/participants/login`, {
        mobile: mobile.trim(),
        password,
      });

      const data = response.data?.data || {};

      if (!data.token || !data.participant) {
        throw new Error('Unexpected login response.');
      }

      localStorage.setItem('jfmc_participant_token', data.token);
      localStorage.setItem(
        'jfmc_participant',
        JSON.stringify(data.participant)
      );

      navigate('/participant-dashboard', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: 'var(--dark-green, #0B3D2E)' }}
    >
      <div
        className="jfmc-card shadow-lg p-4"
        style={{ maxWidth: 430, width: '100%' }}
      >
        <div className="text-center mb-4">
          <div className="badge bg-success px-3 py-2 mb-3">
            NFMP NAGALAND
          </div>

          <h3 className="fw-bold" style={{ color: 'var(--dark-green)' }}>
            Participant Login
          </h3>

          <p className="text-muted small">
            JFMC Capacity Development Programme
          </p>
        </div>

        {error && (
          <div className="alert alert-danger small">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">
              Mobile Number
            </label>
            <input
              type="tel"
              className="form-control"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              placeholder="Enter registered mobile number"
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">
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
            className="btn btn-success w-100 py-2"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Participant Sign In'}
          </button>
        </form>

        <div className="text-center mt-4 pt-3 border-top">
          <p className="text-muted small mb-2">
            Don't have a participant account?
          </p>

          <Link
            to="/participant-register"
            className="btn btn-outline-green w-100"
          >
            Register as Participant
          </Link>

          <div className="mt-3">
            <Link to="/login" className="text-success small">
              Back to Staff Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParticipantLoginPage;
