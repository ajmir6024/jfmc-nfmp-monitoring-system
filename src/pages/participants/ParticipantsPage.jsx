import React, { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faSearch,
  faPlus,
  faRotate,
  faEye,
  faCheck,
  faBan,
  faUserPlus,
  faLock,
} from '@fortawesome/free-solid-svg-icons';

import apiClient from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';

const initialForm = {
  fullName: '',
  mobile: '',
  email: '',
  password: '',
  gender: 'Male',
  age: '',
  designation: '',
  district: '',
  forestDivision: '',
  jfmc: '',
  address: '',
};

const ParticipantsPage = () => {
  const { user } = useAuth();

  const canApproveParticipants = [
    'project_director',
    'administrator',
  ].includes(user?.role);

  const [participants, setParticipants] = useState([]);
  const [processingParticipantId, setProcessingParticipantId] = useState(null);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);

  const [form, setForm] = useState(initialForm);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load participants
  const loadParticipants = useCallback(
    async (page = 1) => {
      try {
        setLoading(true);
        setError('');

        const response = await apiClient.get('/participants', {
          params: {
            search: search.trim(),
            status: status || undefined,
            page,
            limit: 10,
          },
        });

        const data = response.data?.data || {};

        setParticipants(data.participants || []);

        setPagination(
          data.pagination || {
            page: 1,
            totalPages: 1,
            total: 0,
          }
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to load participants. Please try again.'
        );
      } finally {
        setLoading(false);
      }
    },
    [search, status]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      loadParticipants(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [loadParticipants]);

  // Form input handler
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Open registration form
  const openRegistrationForm = () => {
    setForm(initialForm);
    setError('');
    setMessage('');
    setShowForm(true);
  };

  // Register participant
  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setSubmitting(true);
      setError('');
      setMessage('');

      const payload = {
        fullName: form.fullName.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
        gender: form.gender,
        email: form.email.trim() || undefined,
        age: form.age ? Number(form.age) : undefined,
        designation: form.designation.trim() || undefined,
        district: form.district.trim() || undefined,
        forestDivision: form.forestDivision.trim() || undefined,
        jfmc: form.jfmc.trim() || undefined,
        address: form.address.trim() || undefined,
      };

      // Remove empty optional fields
      Object.keys(payload).forEach((key) => {
        if (payload[key] === undefined || payload[key] === '') {
          delete payload[key];
        }
      });

      const response = await apiClient.post(
        '/participants/register',
        payload
      );

      setMessage(
        response.data?.message ||
          'Participant registered successfully.'
      );

      setForm(initialForm);
      setShowForm(false);

      await loadParticipants(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Participant registration failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Status badge
  const getStatusClass = (value) => {
    switch (value) {
      case 'active':
        return 'bg-success';

      case 'inactive':
        return 'bg-secondary';

      case 'suspended':
        return 'bg-danger';

      case 'pending':
        return 'bg-warning text-dark';

      case 'rejected':
        return 'bg-danger';

      default:
        return 'bg-secondary';
    }
  };

  // Approve or reject participant
  const handleParticipantDecision = async (person, nextStatus) => {
    const participantId = person._id || person.id;

    if (!participantId || !canApproveParticipants) return;

    if (!['active', 'rejected'].includes(nextStatus)) return;

    const actionLabel =
      nextStatus === 'active' ? 'approve' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} ${person.fullName}?`
    );

    if (!confirmed) return;

    try {
      setProcessingParticipantId(participantId);
      setError('');
      setMessage('');

      const response = await apiClient.patch(
        `/participants/${participantId}/status`,
        {
          status: nextStatus,
        }
      );

      setMessage(
        response.data?.message ||
          `Participant ${
            nextStatus === 'active' ? 'approved' : 'rejected'
          } successfully.`
      );

      if (selectedParticipant?._id === participantId) {
        setSelectedParticipant(null);
      }

      await loadParticipants(pagination.page);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${actionLabel} participant. Please try again.`
      );
    } finally {
      setProcessingParticipantId(null);
    }
  };

  // View participant details
  const handleViewParticipant = async (person) => {
    try {
      setError('');

      const participantId = person._id || person.id;

      const response = await apiClient.get(
        `/participants/${participantId}`
      );

      setSelectedParticipant(
        response.data?.data?.participant
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to load participant details.'
      );
    }
  };

  return (
    <div>
      <PageHeader
        title="Participant Management"
        subtitle="Register, search and manage programme participants."
      />

      {/* Success Message */}
      {message && (
        <div className="alert alert-success alert-dismissible">
          <strong>Success!</strong> {message}

          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage('')}
            aria-label="Close"
          />
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}

          <button
            type="button"
            className="btn-close"
            onClick={() => setError('')}
            aria-label="Close"
          />
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="jfmc-card p-3 h-100">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div className="text-muted small">
                  Total Participants
                </div>

                <h3 className="mb-0 mt-2">
                  {pagination.total}
                </h3>
              </div>

              <FontAwesomeIcon
                icon={faUsers}
                size="2x"
                className="text-success"
              />
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="jfmc-card p-3 h-100">
            <div className="text-muted small">
              Currently Displayed
            </div>

            <h3 className="mb-0 mt-2">
              {participants.length}
            </h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="jfmc-card p-3 h-100">
            <div className="text-muted small">
              Current Page
            </div>

            <h3 className="mb-0 mt-2">
              {pagination.page} / {pagination.totalPages}
            </h3>
          </div>
        </div>
      </div>

      {/* Participants Table */}
      <div className="jfmc-card p-3">
        <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
          <h5 className="mb-0">
            Participants List
          </h5>

          <div className="d-flex flex-wrap gap-2">
            <button
              type="button"
              className="btn btn-outline-success"
              onClick={() => loadParticipants(pagination.page)}
              disabled={loading}
            >
              <FontAwesomeIcon
                icon={faRotate}
                className="me-2"
              />
              Refresh
            </button>

            <button
              type="button"
              className="btn btn-success"
              onClick={openRegistrationForm}
            >
              <FontAwesomeIcon
                icon={faPlus}
                className="me-2"
              />
              Add Participant
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="row g-2 mb-3">
          <div className="col-md-8">
            <div className="input-group">
              <span className="input-group-text">
                <FontAwesomeIcon icon={faSearch} />
              </span>

              <input
                type="search"
                className="form-control"
                placeholder="Search name, mobile, email or participant code"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending Approval</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Participant</th>
                <th>Mobile</th>
                <th>Gender</th>
                <th>Forest Division</th>
                <th>JFMC</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="text-center py-4">
                    Loading participants...
                  </td>
                </tr>
              ) : participants.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="text-center text-muted py-4"
                  >
                    <FontAwesomeIcon
                      icon={faUsers}
                      size="2x"
                      className="mb-2 d-block"
                    />

                    No participants found.

                    <div className="mt-2">
                      Add your first participant to get started.
                    </div>
                  </td>
                </tr>
              ) : (
                participants.map((person) => {
                  const participantId = person._id || person.id;
                  const isProcessing =
                    processingParticipantId === participantId;

                  return (
                    <tr key={participantId}>
                      <td>
                        <div className="fw-semibold">
                          {person.fullName}
                        </div>

                        <small className="text-muted">
                          {person.participantCode ||
                            'No participant code'}
                        </small>
                      </td>

                      <td>{person.mobile}</td>

                      <td>{person.gender || '—'}</td>

                      <td>
                        {person.forestDivision?.divisionName || '—'}
                      </td>

                      <td>
                        {person.jfmc?.jfmcName || '—'}
                      </td>

                      <td>
                        <span
                          className={`badge ${getStatusClass(
                            person.status
                          )}`}
                        >
                          {person.status || 'Unknown'}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {/* View */}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            title="View participant"
                            onClick={() =>
                              handleViewParticipant(person)
                            }
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </button>

                          {/* Approve and Reject */}
                          {canApproveParticipants &&
                            person.status === 'pending' && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-success"
                                  title="Approve participant"
                                  aria-label={`Approve ${person.fullName}`}
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleParticipantDecision(
                                      person,
                                      'active'
                                    )
                                  }
                                >
                                  <FontAwesomeIcon icon={faCheck} />
                                </button>

                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger"
                                  title="Reject participant"
                                  aria-label={`Reject ${person.fullName}`}
                                  disabled={isProcessing}
                                  onClick={() =>
                                    handleParticipantDecision(
                                      person,
                                      'rejected'
                                    )
                                  }
                                >
                                  <FontAwesomeIcon icon={faBan} />
                                </button>
                              </>
                            )}

                          {isProcessing && (
                            <span className="small text-muted align-self-center">
                              Updating...
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <small className="text-muted">
            Total records: {pagination.total}
          </small>

          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              disabled={loading || pagination.page <= 1}
              onClick={() =>
                loadParticipants(pagination.page - 1)
              }
            >
              Previous
            </button>

            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              disabled={
                loading ||
                pagination.page >= pagination.totalPages
              }
              onClick={() =>
                loadParticipants(pagination.page + 1)
              }
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Registration Modal */}
      {showForm && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <form onSubmit={handleRegister}>
                <div className="modal-header">
                  <div>
                    <h5 className="modal-title">
                      <FontAwesomeIcon
                        icon={faUserPlus}
                        className="me-2 text-success"
                      />
                      Register Participant
                    </h5>

                    <small className="text-muted">
                      Create a participant account for programme access.
                    </small>
                  </div>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowForm(false)}
                    disabled={submitting}
                    aria-label="Close"
                  />
                </div>

                <div className="modal-body">
                  <div className="row g-3">
                    {/* Full Name */}
                    <div className="col-md-6">
                      <label className="form-label">
                        Full Name *
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        name="fullName"
                        value={form.fullName}
                        onChange={handleChange}
                        required
                        minLength="2"
                        maxLength="120"
                        placeholder="Enter full name"
                      />
                    </div>

                    {/* Mobile */}
                    <div className="col-md-6">
                      <label className="form-label">
                        Mobile Number *
                      </label>

                      <input
                        type="tel"
                        className="form-control"
                        name="mobile"
                        value={form.mobile}
                        onChange={handleChange}
                        required
                        pattern="[6-9][0-9]{9}"
                        maxLength="10"
                        placeholder="10-digit Indian mobile number"
                      />
                    </div>

                    {/* Email */}
                    <div className="col-md-6">
                      <label className="form-label">
                        Email Address
                      </label>

                      <input
                        type="email"
                        className="form-control"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        placeholder="Optional email address"
                      />
                    </div>

                    {/* Password */}
                    <div className="col-md-6">
                      <label className="form-label">
                        Create Password *
                      </label>

                      <div className="input-group">
                        <span className="input-group-text">
                          <FontAwesomeIcon icon={faLock} />
                        </span>

                        <input
                          type="password"
                          className="form-control"
                          name="password"
                          value={form.password}
                          onChange={handleChange}
                          required
                          minLength="8"
                          placeholder="Minimum 8 characters"
                        />
                      </div>

                      <small className="text-muted">
                        Share the login credentials securely with the participant.
                      </small>
                    </div>

                    {/* Gender */}
                    <div className="col-md-4">
                      <label className="form-label">
                        Gender *
                      </label>

                      <select
                        className="form-select"
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                        required
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">
                          Prefer not to say
                        </option>
                      </select>
                    </div>

                    {/* Age */}
                    <div className="col-md-4">
                      <label className="form-label">
                        Age
                      </label>

                      <input
                        type="number"
                        className="form-control"
                        name="age"
                        value={form.age}
                        onChange={handleChange}
                        min="18"
                        max="100"
                        placeholder="Age"
                      />
                    </div>

                    {/* Designation */}
                    <div className="col-md-4">
                      <label className="form-label">
                        Designation
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        name="designation"
                        value={form.designation}
                        onChange={handleChange}
                        placeholder="e.g. JFMC Member"
                      />
                    </div>

                    {/* District */}
                    <div className="col-md-6">
                      <label className="form-label">
                        District
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        name="district"
                        value={form.district}
                        onChange={handleChange}
                        placeholder="Enter district"
                      />
                    </div>

                    {/* Forest Division */}
                    <div className="col-md-6">
                      <label className="form-label">
                        Forest Division ID
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        name="forestDivision"
                        value={form.forestDivision}
                        onChange={handleChange}
                        placeholder="Optional MongoDB ID"
                      />

                      <small className="text-muted">
                        Enter the existing Forest Division MongoDB ID.
                      </small>
                    </div>

                    {/* JFMC */}
                    <div className="col-12">
                      <label className="form-label">
                        JFMC ID
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        name="jfmc"
                        value={form.jfmc}
                        onChange={handleChange}
                        placeholder="Optional MongoDB ID"
                      />

                      <small className="text-muted">
                        If a JFMC is selected, its Forest Division is resolved by the backend.
                      </small>
                    </div>

                    {/* Address */}
                    <div className="col-12">
                      <label className="form-label">
                        Address
                      </label>

                      <textarea
                        className="form-control"
                        rows="2"
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        placeholder="Enter participant address"
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowForm(false)}
                    disabled={submitting}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={submitting}
                  >
                    {submitting
                      ? 'Registering...'
                      : 'Create Participant Account'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Participant Details Modal */}
      {selectedParticipant && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  Participant Details
                </h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedParticipant(null)}
                  aria-label="Close"
                />
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  {[
                    ['Name', selectedParticipant.fullName],
                    ['Participant Code', selectedParticipant.participantCode],
                    ['Mobile', selectedParticipant.mobile],
                    ['Email', selectedParticipant.email],
                    ['Gender', selectedParticipant.gender],
                    ['Age', selectedParticipant.age],
                    ['Designation', selectedParticipant.designation],
                    ['District', selectedParticipant.district],
                    [
                      'Forest Division',
                      selectedParticipant.forestDivision?.divisionName,
                    ],
                    [
                      'JFMC',
                      selectedParticipant.jfmc?.jfmcName,
                    ],
                    ['Status', selectedParticipant.status],
                    ['Address', selectedParticipant.address],
                  ].map(([label, value]) => (
                    <div className="col-md-6" key={label}>
                      <small className="text-muted">
                        {label}
                      </small>

                      <div className="fw-semibold">
                        {value || '—'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={() => setSelectedParticipant(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ParticipantsPage;