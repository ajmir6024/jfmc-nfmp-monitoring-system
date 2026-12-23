
import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPeopleGroup,
  faUsers,
  faChalkboardUser,
  faUserCheck,
  faRotate,
  faSpinner,
  faExclamationCircle,
  faChartLine,
} from '@fortawesome/free-solid-svg-icons';

import apiClient from '../../services/api';
import { PageHeader } from '../../components/common/PageHeader';
import { StatCard } from '../../components/common/StatCard';

const INITIAL_SUMMARY = {
  totalBatches: 0,
  registeredParticipants: 0,
  actualAttendance: 0,
  womenParticipation: 0,
  jfmcMemberParticipation: 0,
  averageLearningScore: 0,
  averageTrainerEvaluation: 0,
  attendancePercentage: 0,
  womenParticipationPercentage: 0,
};

const INITIAL_STATUSES = {
  Planned: 0,
  Scheduled: 0,
  Ongoing: 0,
  Completed: 0,
  Verified: 0,
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-IN');

export const DashboardPlaceholder = () => {
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [statusCounts, setStatusCounts] = useState(INITIAL_STATUSES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get('/t1-reports/summary');
      const result = response.data?.data || {};

      setSummary({
        ...INITIAL_SUMMARY,
        ...(result.summary || {}),
      });

      setStatusCounts({
        ...INITIAL_STATUSES,
        ...(result.statusCounts || {}),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard data. Please check the backend connection.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const statusColors = {
    Planned: '#6c757d',
    Scheduled: '#0d6efd',
    Ongoing: '#d39e00',
    Completed: '#198754',
    Verified: '#14532d',
  };

  return (
    <div>
      <PageHeader
        title="Executive Dashboard"
        subtitle="JFMC Capacity Development Programme Monitoring System – NFMP Nagaland"
      />

      <div className="d-flex justify-content-end mb-3">
        <button
          type="button"
          className="btn btn-outline-success"
          onClick={loadDashboard}
          disabled={loading}
        >
          <FontAwesomeIcon
            icon={loading ? faSpinner : faRotate}
            spin={loading}
            className="me-2"
          />
          Refresh Dashboard
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <FontAwesomeIcon
            icon={faSpinner}
            spin
            size="2x"
            className="text-success"
          />
          <p className="text-muted mt-3">Loading live dashboard data...</p>
        </div>
      ) : (
        <>
          <div className="alert alert-success bg-white border-success">
            <strong>Live data connected:</strong> Dashboard figures below are
            retrieved from the T1 reporting API.
          </div>

          <div className="row g-3 mb-4">
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="Training Batches"
                value={formatNumber(summary.totalBatches)}
                subtext="T1 registered batches"
                icon={faChalkboardUser}
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="Participants"
                value={formatNumber(summary.registeredParticipants)}
                subtext="T1 registrations"
                icon={faUsers}
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="Actual Attendance"
                value={formatNumber(summary.actualAttendance)}
                subtext={`${Number(summary.attendancePercentage || 0).toFixed(2)}% attendance rate`}
                icon={faUserCheck}
              />
            </div>

            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                title="Women Participation"
                value={formatNumber(summary.womenParticipation)}
                subtext={`${Number(summary.womenParticipationPercentage || 0).toFixed(2)}% of participants`}
                icon={faPeopleGroup}
              />
            </div>
          </div>

          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white py-3">
              <h5 className="fw-bold mb-0" style={{ color: '#14532d' }}>
                <FontAwesomeIcon icon={faChartLine} className="me-2" />
                T1 Training Batch Status
              </h5>
            </div>

            <div className="card-body">
              <div className="row g-3">
                {Object.entries(statusCounts).map(([status, count]) => (
                  <div className="col-6 col-md" key={status}>
                    <div
                      className="p-3 rounded-3 text-center h-100"
                      style={{ backgroundColor: '#eaf5ee' }}
                    >
                      <h3
                        className="fw-bold mb-1"
                        style={{ color: statusColors[status] || '#14532d' }}
                      >
                        {formatNumber(count)}
                      </h3>
                      <small className="text-muted fw-semibold">
                        {status}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm">
            <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <h5 className="fw-bold mb-1" style={{ color: '#14532d' }}>
                  T1 Programme Monitoring
                </h5>
                <p className="text-muted mb-0 small">
                  View batch-wise records, performance summaries and export
                  reports.
                </p>
              </div>

              <Link to="/programmes/t1" className="btn btn-success">
                Open T1 Dashboard
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
