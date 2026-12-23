
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

const ParticipantDashboard = () => {
  const [participant, setParticipant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadProfile = async () => {
      const token = localStorage.getItem('jfmc_participant_token');

      if (!token) {
        navigate('/participant-login');
        return;
      }

      try {
        const response = await axios.get(`${API}/participants/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const profile = response.data?.data?.participant;
        setParticipant(profile || null);

        if (!profile) setError('Participant profile was not returned.');
      } catch (err) {
        localStorage.removeItem('jfmc_participant_token');
        localStorage.removeItem('jfmc_participant');

        setError(
          err.response?.data?.message || 'Session expired. Please log in again.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem('jfmc_participant_token');
    localStorage.removeItem('jfmc_participant');
    navigate('/participant-login');
  };

  if (loading) {
    return <div className="container py-5 text-center">Loading your dashboard...</div>;
  }

  if (error || !participant) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Profile unavailable.'}</div>
        <button className="btn btn-success" onClick={logout}>Return to Login</button>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      <nav className="navbar navbar-dark px-4" style={{ background: 'var(--dark-green)' }}>
        <span className="navbar-brand fw-bold">NFMP Participant Portal</span>
        <button className="btn btn-outline-light btn-sm" onClick={logout}>
          Logout
        </button>
      </nav>

      <main className="container py-4">
        <div className="jfmc-card p-4 mb-4">
          <h3 className="fw-bold" style={{ color: 'var(--dark-green)' }}>
            Welcome, {participant.fullName}
          </h3>
          <p className="text-muted mb-0">
            Your participant account and programme information.
          </p>
        </div>

        <div className="row g-3">
          {[
            ['Participant Code', participant.participantCode],
            ['Mobile Number', participant.mobile],
            ['Email', participant.email],
            ['Gender', participant.gender],
            ['Age', participant.age],
            ['Designation', participant.designation],
            ['District', participant.district],
            ['Forest Division', participant.forestDivision?.divisionName],
            ['JFMC', participant.jfmc?.jfmcName],
            ['Account Status', participant.status],
          ].map(([label, value]) => (
            <div className="col-md-6" key={label}>
              <div className="jfmc-card p-3 h-100">
                <small className="text-muted">{label}</small>
                <div className="fw-semibold mt-1">{value || 'Not provided'}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="jfmc-card p-4 mt-4">
          <h5>Programme Portal</h5>
          <p className="text-muted mb-0">
            Your shared training information and documents will be available here
            when those features are connected.
          </p>
        </div>
      </main>
    </div>
  );
};

export default ParticipantDashboard;
