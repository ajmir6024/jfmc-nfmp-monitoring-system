
import React, { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faClock,
  faCheckCircle,
  faTimesCircle,
  faUserShield,
  faUserCheck,
  faUserXmark,
  faRefresh,
  faMagnifyingGlass,
  faSpinner,
} from '@fortawesome/free-solid-svg-icons';

import apiClient from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const OPERATIONAL_ROLES = [
  { value: 'monitoring_officer', label: 'Monitoring Officer' },
  { value: 'district_officer', label: 'District Officer' },
  { value: 'training_coordinator', label: 'Training Coordinator' },
];

const formatRole = (role) => {
  if (!role) return 'Not assigned';

  return role
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const formatDate = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const statusClass = (status) => {
  const classes = {
    pending: 'bg-warning-subtle text-warning-emphasis',
    approved: 'bg-success-subtle text-success',
    rejected: 'bg-danger-subtle text-danger',
    suspended: 'bg-secondary-subtle text-secondary',
  };

  return classes[status] || 'bg-light text-dark';
};

export const AdminUsersPage = () => {
  const { user } = useAuth();

  const isAdmin = ['project_director', 'administrator'].includes(user?.role);
  const isProjectDirector = user?.role === 'project_director';

  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadUsers = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const endpoint =
        activeTab === 'pending'
          ? '/admin/users/pending'
          : `/admin/users?status=${activeTab}`;

      const response = await apiClient.get(endpoint);
      const fetchedUsers = response.data.data.users || [];

      setUsers(fetchedUsers);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load users. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, isAdmin]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const showSuccess = (message) => {
    setSuccess(message);
    setError('');
  };

  const approveUser = async (userId, role) => {
    if (!role) {
      setError('Please select a role before approving.');
      return;
    }

    try {
      setActionLoading(userId);
      setError('');

      const response = await apiClient.patch(
        `/admin/users/${userId}/approve`,
        { role }
      );

      showSuccess(response.data.message || 'User approved successfully.');
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to approve user.');
    } finally {
      setActionLoading(null);
    }
  };

  const rejectUser = async (userId) => {
    const reason = window.prompt('Enter the reason for rejecting this registration:');

    if (reason === null) return;

    if (!reason.trim()) {
      setError('A rejection reason is required.');
      return;
    }

    try {
      setActionLoading(userId);
      setError('');

      const response = await apiClient.patch(
        `/admin/users/${userId}/reject`,
        { reason: reason.trim() }
      );

      showSuccess(response.data.message || 'Registration rejected.');
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to reject registration.');
    } finally {
      setActionLoading(null);
    }
  };

  const suspendUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to suspend ${name}?`)) {
      return;
    }

    try {
      setActionLoading(userId);
      setError('');

      const response = await apiClient.patch(
        `/admin/users/${userId}/suspend`
      );

      showSuccess(response.data.message || 'User suspended successfully.');
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to suspend user.');
    } finally {
      setActionLoading(null);
    }
  };

  const appointAdministrator = async (userId, name) => {
    if (
      !window.confirm(
        `Appoint ${name} as an Administrator? They will receive administrative permissions.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(userId);
      setError('');

      const response = await apiClient.patch(
        `/admin/users/${userId}/appoint-administrator`
      );

      showSuccess(response.data.message || 'Administrator appointed successfully.');
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to appoint administrator.');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter((item) => {
    const searchText = search.toLowerCase();

    return (
      item.fullName?.toLowerCase().includes(searchText) ||
      item.email?.toLowerCase().includes(searchText) ||
      item.district?.toLowerCase().includes(searchText) ||
      item.forestDivision?.toLowerCase().includes(searchText)
    );
  });

  if (!isAdmin) {
    return (
      <div className="container-fluid py-4">
        <div className="alert alert-danger">
          You do not have permission to access User Management.
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">

      {/* Page Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ color: '#174D36' }}>
            User Management
          </h3>
          <p className="text-muted mb-0">
            Manage registrations, user access and administrative roles.
          </p>
        </div>

        <button
          className="btn btn-outline-success"
          onClick={loadUsers}
          disabled={loading}
        >
          <FontAwesomeIcon
            icon={faRefresh}
            spin={loading}
            className="me-2"
          />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {success && (
        <div className="alert alert-success alert-dismissible fade show">
          <FontAwesomeIcon icon={faCheckCircle} className="me-2" />
          {success}
          <button
            type="button"
            className="btn-close"
            onClick={() => setSuccess('')}
          />
        </div>
      )}

      {error && (
        <div className="alert alert-danger alert-dismissible fade show">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError('')}
          />
        </div>
      )}

      {/* User Management Tabs */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white border-bottom p-3">
          <div className="d-flex flex-wrap gap-2">
            {[
              { value: 'pending', label: 'Pending Requests', icon: faClock },
              { value: 'approved', label: 'Approved Users', icon: faUserCheck },
              { value: 'rejected', label: 'Rejected Users', icon: faTimesCircle },
              { value: 'suspended', label: 'Suspended Users', icon: faUserXmark },
            ].map((tab) => (
              <button
                key={tab.value}
                className={`btn ${
                  activeTab === tab.value
                    ? 'btn-success'
                    : 'btn-outline-success'
                }`}
                onClick={() => {
                  setActiveTab(tab.value);
                  setSearch('');
                  setSuccess('');
                  setError('');
                }}
              >
                <FontAwesomeIcon icon={tab.icon} className="me-2" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="p-3 border-bottom">
          <div className="input-group" style={{ maxWidth: '400px' }}>
            <span className="input-group-text bg-white">
              <FontAwesomeIcon icon={faMagnifyingGlass} />
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search by name, email, district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Users Table */}
        <div className="card-body p-0">
          {loading ? (
            <div className="text-center py-5">
              <FontAwesomeIcon
                icon={faSpinner}
                spin
                size="2x"
                className="text-success mb-3"
              />
              <p className="text-muted mb-0">Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="text-center py-5">
              <FontAwesomeIcon
                icon={faUsers}
                size="2x"
                className="text-muted mb-3"
              />
              <h6>No users found</h6>
              <p className="text-muted mb-0">
                There are no users in this category.
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th className="px-3">User Details</th>
                    <th>Organisation</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Registered</th>
                    <th className="text-end px-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((item) => (
                    <UserRow
                      key={item.id}
                      item={item}
                      activeTab={activeTab}
                      isProjectDirector={isProjectDirector}
                      actionLoading={actionLoading}
                      onApprove={approveUser}
                      onReject={rejectUser}
                      onSuspend={suspendUser}
                      onAppoint={appointAdministrator}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-footer bg-white text-muted small">
          Showing {filteredUsers.length} user(s)
        </div>
      </div>

      {/* Administrative Information */}
      <div className="alert alert-light border mt-4">
        <FontAwesomeIcon
          icon={faUserShield}
          className="me-2 text-success"
        />
        <strong>Administrative access:</strong>{' '}
        {isProjectDirector
          ? 'You can manage users and appoint administrators.'
          : 'You can manage users but cannot appoint administrators.'}
      </div>
    </div>
  );
};

const UserRow = ({
  item,
  activeTab,
  isProjectDirector,
  actionLoading,
  onApprove,
  onReject,
  onSuspend,
  onAppoint,
}) => {
  const [selectedRole, setSelectedRole] = useState(
    OPERATIONAL_ROLES[0].value
  );

  const busy = actionLoading === item.id;

  return (
    <tr>
      <td className="px-3">
        <div className="fw-semibold">{item.fullName}</div>
        <div className="small text-muted">{item.email}</div>
        {item.mobile && (
          <div className="small text-muted">{item.mobile}</div>
        )}
      </td>

      <td>
        <div>{item.forestDivision || '—'}</div>
        <div className="small text-muted">{item.district || ''}</div>
      </td>

      <td>{formatRole(item.role)}</td>

      <td>
        <span className={`badge ${statusClass(item.status)}`}>
          {item.status}
        </span>
      </td>

      <td>{formatDate(item.createdAt)}</td>

      <td className="text-end px-3">
        {busy ? (
          <FontAwesomeIcon icon={faSpinner} spin className="text-success" />
        ) : (
          <div className="d-flex flex-column align-items-end gap-2">

            {activeTab === 'pending' && (
              <>
                <select
                  className="form-select form-select-sm"
                  style={{ minWidth: '175px' }}
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  {OPERATIONAL_ROLES.map((role) => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>

                <div className="d-flex gap-1">
                  <button
                    className="btn btn-sm btn-success"
                    onClick={() => onApprove(item.id, selectedRole)}
                  >
                    <FontAwesomeIcon icon={faCheckCircle} className="me-1" />
                    Approve
                  </button>

                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => onReject(item.id)}
                  >
                    Reject
                  </button>
                </div>
              </>
            )}

            {activeTab === 'approved' && item.role !== 'project_director' && (
              <>
                {isProjectDirector && item.role !== 'administrator' && (
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => onAppoint(item.id, item.fullName)}
                  >
                    <FontAwesomeIcon icon={faUserShield} className="me-1" />
                    Make Administrator
                  </button>
                )}

                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => onSuspend(item.id, item.fullName)}
                >
                  Suspend
                </button>
              </>
            )}

            {activeTab === 'rejected' && (
              <span className="small text-muted">
                {item.rejectionReason || 'No reason provided'}
              </span>
            )}

            {activeTab === 'suspended' && (
              <span className="small text-muted">
                Account suspended
              </span>
            )}

          </div>
        )}
      </td>
    </tr>
  );
};

export default AdminUsersPage;

