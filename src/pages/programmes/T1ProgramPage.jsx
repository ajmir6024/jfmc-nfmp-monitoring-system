
import React, { useCallback, useEffect, useState } from 'react';
import apiClient from '../../services/api';
import {
  faUsers,
  faUserCheck,
  faVenus,
  faPeopleGroup,
  faGraduationCap,
  faChalkboardTeacher,
  faCalendarDays,
  faDownload,
  faFileExcel,
  faFilePdf,
  faRotate,
  faSearch,
  faChartLine,
  faClipboardCheck,
  faSpinner,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

const GREEN = '#14532d';
const LIGHT_GREEN = '#eaf5ee';
const BORDER = '#e2ece6';

const initialSummary = {
  totalBatches: 0,
  registeredParticipants: 0,
  actualAttendance: 0,
  womenParticipation: 0,
  jfmcMemberParticipation: 0,
  averageLearningScore: 0,
  averageTrainerEvaluation: 0,
  attendancePercentage: 0,
  womenParticipationPercentage: 0
};

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-IN');

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const StatCard = ({ title, value, subtitle, icon, percentage }) => (
  <div
    className="h-100 p-3 rounded-3 bg-white"
    style={{ border: `1px solid ${BORDER}` }}
  >
    <div className="d-flex justify-content-between align-items-start">
      <div>
        <div className="text-muted small fw-semibold text-uppercase">
          {title}
        </div>

        <h3 className="fw-bold mt-2 mb-1" style={{ color: GREEN }}>
          {value}
        </h3>

        {subtitle && (
          <small className="text-muted">{subtitle}</small>
        )}
      </div>

      <div
        className="rounded-circle d-flex align-items-center justify-content-center"
        style={{
          width: 46,
          height: 46,
          background: LIGHT_GREEN,
          color: GREEN
        }}
      >
        <FontAwesomeIcon icon={icon} size="lg" />
      </div>
    </div>

    {percentage !== undefined && (
      <div className="mt-3">
        <div className="progress" style={{ height: 6 }}>
          <div
            className="progress-bar"
            style={{
              width: `${Math.min(Number(percentage) || 0, 100)}%`,
              backgroundColor: GREEN
            }}
          />
        </div>
        <small className="text-muted">
          {Number(percentage || 0).toFixed(2)}%
        </small>
      </div>
    )}
  </div>
);

const T1ProgramPage = () => {
  const [summary, setSummary] = useState(initialSummary);
  const [statusCounts, setStatusCounts] = useState({});
  const [divisions, setDivisions] = useState([]);
  const [batches, setBatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState('');

  const [forestDivision, setForestDivision] = useState('');
  const [status, setStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  });

  const fetchSummary = useCallback(async () => {
    const response = await apiClient.get('/t1-reports/summary');

    const result = response.data?.data || {};

    setSummary({
      ...initialSummary,
      ...(result.summary || {})
    });

    setStatusCounts(result.statusCounts || {});
  }, []);

  const fetchDivisions = useCallback(async () => {
    const response = await apiClient.get('/t1-reports/divisions');

    setDivisions(response.data?.data?.divisions || []);
  }, []);

  const fetchBatches = useCallback(async () => {
    const params = {
      page,
      limit: 10
    };

    if (forestDivision) params.forestDivision = forestDivision;
    if (status) params.status = status;
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;

    const response = await apiClient.get('/t1-reports/batches', {
      params
    });

    const result = response.data?.data || {};

    setBatches(result.batches || []);

    setPagination({
      total: result.pagination?.total || 0,
      page: result.pagination?.page || page,
      limit: result.pagination?.limit || 10,
      pages: result.pagination?.pages || 1
    });
  }, [page, forestDivision, status, dateFrom, dateTo]);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      await Promise.all([
        fetchSummary(),
        fetchDivisions(),
        fetchBatches()
      ]);
    } catch (err) {
      console.error('T1 dashboard error:', err);

      setError(
        err.response?.data?.message ||
        'Unable to load T1 programme data. Please check your login and backend server.'
      );
    } finally {
      setLoading(false);
    }
  }, [fetchSummary, fetchDivisions, fetchBatches]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const clearFilters = () => {
    setForestDivision('');
    setStatus('');
    setDateFrom('');
    setDateTo('');
    setPage(1);
  };

  const downloadReport = async (type) => {
    setExporting(type);
    setError('');

    try {
      const params = {};

      if (forestDivision) params.forestDivision = forestDivision;
      if (status) params.status = status;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;

      const response = await apiClient.get(
        `/t1-reports/export/${type}`,
        {
          params,
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], {
        type:
          type === 'excel'
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            : 'application/pdf'
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download =
        type === 'excel'
          ? 'T1_Training_Report.xlsx'
          : 'T1_Training_Report.pdf';

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Report export error:', err);
      setError(
        err.response?.data?.message ||
        `Unable to export ${type.toUpperCase()} report.`
      );
    } finally {
      setExporting('');
    }
  };

  return (
    <div className="container-fluid py-4 px-3 px-md-4">

      {/* Page Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ color: GREEN }}>
            T1 Programme
          </h3>

          <p className="text-muted mb-0">
            Training Monitoring and Performance Dashboard
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <button
            className="btn btn-outline-success"
            onClick={loadDashboard}
            disabled={loading}
          >
            <FontAwesomeIcon
              icon={faRotate}
              className="me-2"
            />
            Refresh
          </button>

          <button
            className="btn btn-success"
            style={{ backgroundColor: GREEN }}
            onClick={() => downloadReport('excel')}
            disabled={!!exporting}
          >
            <FontAwesomeIcon icon={faFileExcel} className="me-2" />
            {exporting === 'excel' ? 'Exporting...' : 'Excel'}
          </button>

          <button
            className="btn btn-danger"
            onClick={() => downloadReport('pdf')}
            disabled={!!exporting}
          >
            <FontAwesomeIcon icon={faFilePdf} className="me-2" />
            {exporting === 'pdf' ? 'Exporting...' : 'PDF'}
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger d-flex align-items-center">
          <FontAwesomeIcon icon={faExclamationCircle} className="me-2" />
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="text-center py-5">
          <FontAwesomeIcon
            icon={faSpinner}
            spin
            size="2x"
            style={{ color: GREEN }}
          />
          <p className="text-muted mt-3">
            Loading T1 programme data...
          </p>
        </div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="mb-4">
            <h5 className="fw-bold mb-3" style={{ color: GREEN }}>
              Programme Summary
            </h5>

            <div className="row g-3">
              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Total Batches"
                  value={formatNumber(summary.totalBatches)}
                  subtitle="Training batches"
                  icon={faCalendarDays}
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Registered Participants"
                  value={formatNumber(summary.registeredParticipants)}
                  subtitle="Total registrations"
                  icon={faUsers}
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Actual Attendance"
                  value={formatNumber(summary.actualAttendance)}
                  subtitle="Participants attended"
                  icon={faUserCheck}
                  percentage={summary.attendancePercentage}
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Women Participation"
                  value={formatNumber(summary.womenParticipation)}
                  subtitle="Women participants"
                  icon={faVenus}
                  percentage={summary.womenParticipationPercentage}
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="JFMC Participation"
                  value={formatNumber(summary.jfmcMemberParticipation)}
                  subtitle="JFMC members attended"
                  icon={faPeopleGroup}
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Learning Assessment"
                  value={`${Number(summary.averageLearningScore || 0).toFixed(2)}%`}
                  subtitle="Average learning score"
                  icon={faGraduationCap}
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Trainer Evaluation"
                  value={`${Number(summary.averageTrainerEvaluation || 0).toFixed(2)}%`}
                  subtitle="Average evaluation score"
                  icon={faChalkboardTeacher}
                />
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <StatCard
                  title="Attendance Rate"
                  value={`${Number(summary.attendancePercentage || 0).toFixed(2)}%`}
                  subtitle="Attendance performance"
                  icon={faChartLine}
                  percentage={summary.attendancePercentage}
                />
              </div>
            </div>
          </div>

          {/* Batch Status */}
          <div
            className="bg-white rounded-3 p-3 p-md-4 mb-4"
            style={{ border: `1px solid ${BORDER}` }}
          >
            <h5 className="fw-bold mb-3" style={{ color: GREEN }}>
              <FontAwesomeIcon icon={faClipboardCheck} className="me-2" />
              Batch Status Overview
            </h5>

            <div className="row g-3">
              {['Planned', 'Scheduled', 'Ongoing', 'Completed', 'Verified'].map(
                (item) => (
                  <div className="col-6 col-md" key={item}>
                    <div
                      className="p-3 rounded-3 text-center"
                      style={{ backgroundColor: LIGHT_GREEN }}
                    >
                      <h4 className="fw-bold mb-1" style={{ color: GREEN }}>
                        {formatNumber(statusCounts[item])}
                      </h4>
                      <small className="text-muted fw-semibold">
                        {item}
                      </small>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>

          {/* Filters */}
          <div
            className="bg-white rounded-3 p-3 p-md-4 mb-4"
            style={{ border: `1px solid ${BORDER}` }}
          >
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0" style={{ color: GREEN }}>
                <FontAwesomeIcon icon={faSearch} className="me-2" />
                Filter Training Batches
              </h5>

              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-6 col-xl-3">
                <label className="form-label small fw-semibold">
                  Forest Division
                </label>

                <select
                  className="form-select"
                  value={forestDivision}
                  onChange={(e) => {
                    setForestDivision(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Forest Divisions</option>

                  {divisions.map((division) => (
                    <option
                      key={division.forestDivision}
                      value={division.forestDivision}
                    >
                      {division.forestDivisionName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <label className="form-label small fw-semibold">
                  Batch Status
                </label>

                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="">All Statuses</option>
                  <option value="Planned">Planned</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                  <option value="Verified">Verified</option>
                </select>
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <label className="form-label small fw-semibold">
                  Start Date
                </label>

                <input
                  type="date"
                  className="form-control"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <label className="form-label small fw-semibold">
                  End Date
                </label>

                <input
                  type="date"
                  className="form-control"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                />
              </div>
            </div>
          </div>

          {/* Batch Table */}
          <div
            className="bg-white rounded-3 p-3 p-md-4"
            style={{ border: `1px solid ${BORDER}` }}
          >
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <div>
                <h5 className="fw-bold mb-1" style={{ color: GREEN }}>
                  Batch-wise Training Reports
                </h5>

                <small className="text-muted">
                  Total records: {formatNumber(pagination.total)}
                </small>
              </div>
            </div>

            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead>
                  <tr style={{ backgroundColor: LIGHT_GREEN }}>
                    <th>Batch Code</th>
                    <th>Training Title</th>
                    <th>Forest Division</th>
                    <th>JFMC</th>
                    <th>Start Date</th>
                    <th>Participants</th>
                    <th>Attendance</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {batches.length > 0 ? (
                    batches.map((batch) => (
                      <tr key={batch._id}>
                        <td className="fw-semibold">
                          {batch.batchCode || '—'}
                        </td>

                        <td>{batch.title || batch.component || '—'}</td>

                        <td>
                          {batch.forestDivisionName || '—'}
                        </td>

                        <td>{batch.jfmcName || '—'}</td>

                        <td>{formatDate(batch.startDate)}</td>

                        <td>
                          {formatNumber(
                            batch.attendance?.registeredParticipants
                          )}
                        </td>

                        <td>
                          {formatNumber(
                            batch.attendance?.actualAttendance
                          )}
                        </td>

                        <td>
                          <span
                            className="badge rounded-pill"
                            style={{
                              backgroundColor:
                                batch.status === 'Verified'
                                  ? '#d1e7dd'
                                  : batch.status === 'Completed'
                                  ? '#cfe2ff'
                                  : batch.status === 'Ongoing'
                                  ? '#fff3cd'
                                  : '#e9ecef',
                              color:
                                batch.status === 'Verified'
                                  ? '#0f5132'
                                  : '#333'
                            }}
                          >
                            {batch.status || 'Unknown'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="8" className="text-center py-5">
                        <p className="text-muted mb-0">
                          No training batches found.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">
              <small className="text-muted">
                Page {pagination.page} of {pagination.pages}
              </small>

              <div className="d-flex gap-2">
                <button
                  className="btn btn-outline-success btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Previous
                </button>

                <button
                  className="btn btn-outline-success btn-sm"
                  disabled={page >= pagination.pages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="mt-4 text-muted small">
            <FontAwesomeIcon icon={faDownload} className="me-2" />
            Reports can be exported in Excel and PDF formats.
          </div>
        </>
      )}
    </div>
  );
};

export default T1ProgramPage;
