
import React, { useCallback, useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFileLines,
  faUpload,
  faSearch,
  faRotate,
  faEye,
  faDownload,
  faCheck,
  faTimes,
  faShare,
  faCloudArrowUp,
} from '@fortawesome/free-solid-svg-icons';

import apiClient from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';

const CATEGORIES = [
  'Project Report',
  'Training',
  'Attendance Sheet',
  'Training Photograph',
  'Assessment Sheet',
  'Batch Report',
  'Certificate',
  'Participant Document',
  'Supporting Document',
  'Other',
];

const initialForm = {
  title: '',
  description: '',
  category: 'Project Report',
  forestDivision: '',
  jfmc: '',
  participant: '',
  trainingBatch: '',
  isSharedWithParticipant: false,
};

const DocumentsPage = () => {
  const { user } = useAuth();

  const canVerify = [
    'project_director',
    'administrator',
    'monitoring_officer',
  ].includes(user?.role);

  const [documents, setDocuments] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const [showUpload, setShowUpload] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadDocuments = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');

      const response = await apiClient.get('/documents', {
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          category: category || undefined,
          status: status || undefined,
        },
      });

      const data = response.data?.data || {};

      setDocuments(data.documents || []);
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
        'Unable to load documents.'
      );
    } finally {
      setLoading(false);
    }
  }, [search, category, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDocuments(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [loadDocuments]);

  const handleFormChange = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const openUploadForm = () => {
    setForm(initialForm);
    setFile(null);
    setError('');
    setMessage('');
    setShowUpload(true);
  };

  // Upload document
  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError('Please select a document.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setError('File size cannot exceed 15 MB.');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setMessage('');

      const formData = new FormData();

      formData.append('file', file);
      formData.append('title', form.title.trim());
      formData.append('description', form.description.trim());
      formData.append('category', form.category);

      if (form.forestDivision.trim()) {
        formData.append('forestDivision', form.forestDivision.trim());
      }

      if (form.jfmc.trim()) {
        formData.append('jfmc', form.jfmc.trim());
      }

      if (form.participant.trim()) {
        formData.append('participant', form.participant.trim());
      }

      if (form.trainingBatch.trim()) {
        formData.append('trainingBatch', form.trainingBatch.trim());
      }

      formData.append(
        'isSharedWithParticipant',
        String(form.isSharedWithParticipant)
      );

      const response = await apiClient.post(
        '/documents',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setMessage(
        response.data?.message ||
        'Document uploaded successfully.'
      );

      setShowUpload(false);
      setForm(initialForm);
      setFile(null);

      await loadDocuments(1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Document upload failed.'
      );
    } finally {
      setUploading(false);
    }
  };

  // View or download using authenticated API
  const openDocumentFile = async (document, action) => {
    const id = document._id || document.id;

    try {
      setProcessingId(id);
      setError('');

      const response = await apiClient.get(
        `/documents/${id}/${action}`,
        {
          responseType: 'blob',
        }
      );

      const blob = new Blob(
        [response.data],
        {
          type: response.headers['content-type'] ||
            document.mimeType ||
            'application/octet-stream',
        }
      );

      const url = window.URL.createObjectURL(blob);

      if (action === 'view') {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        const link = document.createElement('a');
        link.href = url;
        link.download = document.originalName || document.title;
        document.body.appendChild(link);
        link.click();
        link.remove();
      }

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 60000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to open the document.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Verify or reject
  const handleVerification = async (document, nextStatus) => {
    const id = document._id || document.id;

    if (!canVerify) return;

    const remarks = window.prompt(
      `Enter verification remarks (optional):`,
      ''
    );

    if (remarks === null) return;

    const confirmed = window.confirm(
      `Are you sure you want to mark this document as ${nextStatus}?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(id);
      setError('');
      setMessage('');

      const response = await apiClient.patch(
        `/documents/${id}/verify`,
        {
          status: nextStatus,
          verificationRemarks: remarks,
        }
      );

      setMessage(
        response.data?.message ||
        `Document ${nextStatus.toLowerCase()} successfully.`
      );

      await loadDocuments(pagination.page);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update document status.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Share or unshare with participant
  const handleSharing = async (document) => {
    const id = document._id || document.id;
    const nextValue = !document.isSharedWithParticipant;

    if (!document.participant) {
      setError(
        'This document must be linked to a participant before sharing.'
      );
      return;
    }

    try {
      setProcessingId(id);
      setError('');

      const response = await apiClient.patch(
        `/documents/${id}/share`,
        {
          isSharedWithParticipant: nextValue,
        }
      );

      setMessage(
        response.data?.message ||
        'Sharing settings updated.'
      );

      await loadDocuments(pagination.page);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to update sharing settings.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusClass = (value) => {
    switch (value) {
      case 'Verified':
        return 'bg-success';
      case 'Rejected':
        return 'bg-danger';
      case 'Pending':
        return 'bg-warning text-dark';
      default:
        return 'bg-secondary';
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return '—';

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div>
      <PageHeader
        title="Document Library"
        subtitle="Upload, manage, verify and share project documents."
      />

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
          <div className="jfmc-card p-3">
            <div className="text-muted small">
              Total Documents
            </div>
            <h3 className="mb-0 mt-2">
              {pagination.total}
            </h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="jfmc-card p-3">
            <div className="text-muted small">
              Currently Displayed
            </div>
            <h3 className="mb-0 mt-2">
              {documents.length}
            </h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="jfmc-card p-3">
            <div className="text-muted small">
              Current Page
            </div>
            <h3 className="mb-0 mt-2">
              {pagination.page} / {pagination.totalPages}
            </h3>
          </div>
        </div>
      </div>

      {/* Document Table */}
      <div className="jfmc-card p-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <h5 className="mb-0">
            <FontAwesomeIcon
              icon={faFileLines}
              className="me-2 text-success"
            />
            Project Documents
          </h5>

          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-outline-success"
              onClick={() => loadDocuments(pagination.page)}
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
              onClick={openUploadForm}
            >
              <FontAwesomeIcon
                icon={faUpload}
                className="me-2"
              />
              Upload Document
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="row g-2 mb-3">
          <div className="col-md-4">
            <div className="input-group">
              <span className="input-group-text">
                <FontAwesomeIcon icon={faSearch} />
              </span>

              <input
                type="search"
                className="form-control"
                placeholder="Search documents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <select
              className="form-select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>Document</th>
                <th>Category</th>
                <th>Uploaded By</th>
                <th>Date</th>
                <th>Size</th>
                <th>Status</th>
                <th>Shared</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="text-center py-4">
                    Loading documents...
                  </td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center text-muted py-5"
                  >
                    <FontAwesomeIcon
                      icon={faFileLines}
                      size="2x"
                      className="d-block mb-2"
                    />
                    No documents found.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => {
                  const id = doc._id || doc.id;
                  const busy = processingId === id;

                  return (
                    <tr key={id}>
                      <td>
                        <div className="fw-semibold">
                          {doc.title}
                        </div>
                        <small className="text-muted">
                          {doc.originalName}
                        </small>
                      </td>

                      <td>{doc.category}</td>

                      <td>
                        {doc.uploadedBy?.fullName || '—'}
                      </td>

                      <td>
                        {doc.uploadedAt
                          ? new Date(doc.uploadedAt).toLocaleDateString()
                          : '—'}
                      </td>

                      <td>{formatSize(doc.sizeBytes)}</td>

                      <td>
                        <span
                          className={`badge ${getStatusClass(doc.status)}`}
                        >
                          {doc.status}
                        </span>
                      </td>

                      <td>
                        {doc.isSharedWithParticipant ? (
                          <span className="badge bg-success">
                            Shared
                          </span>
                        ) : (
                          <span className="badge bg-secondary">
                            Private
                          </span>
                        )}
                      </td>

                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            title="View"
                            disabled={busy}
                            onClick={() =>
                              openDocumentFile(doc, 'view')
                            }
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            title="Download"
                            disabled={busy}
                            onClick={() =>
                              openDocumentFile(doc, 'download')
                            }
                          >
                            <FontAwesomeIcon icon={faDownload} />
                          </button>

                          {canVerify && doc.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                title="Verify"
                                disabled={busy}
                                onClick={() =>
                                  handleVerification(doc, 'Verified')
                                }
                              >
                                <FontAwesomeIcon icon={faCheck} />
                              </button>

                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                title="Reject"
                                disabled={busy}
                                onClick={() =>
                                  handleVerification(doc, 'Rejected')
                                }
                              >
                                <FontAwesomeIcon icon={faTimes} />
                              </button>
                            </>
                          )}

                          {doc.participant && (
                            <button
                              type="button"
                              className={`btn btn-sm ${
                                doc.isSharedWithParticipant
                                  ? 'btn-warning'
                                  : 'btn-outline-secondary'
                              }`}
                              title={
                                doc.isSharedWithParticipant
                                  ? 'Remove participant access'
                                  : 'Share with participant'
                              }
                              disabled={busy}
                              onClick={() => handleSharing(doc)}
                            >
                              <FontAwesomeIcon icon={faShare} />
                            </button>
                          )}

                          {busy && (
                            <span className="small text-muted">
                              Processing...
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
            Total documents: {pagination.total}
          </small>

          <div className="d-flex gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-success"
              disabled={loading || pagination.page <= 1}
              onClick={() => loadDocuments(pagination.page - 1)}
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
              onClick={() => loadDocuments(pagination.page + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <form onSubmit={handleUpload}>
                <div className="modal-header">
                  <div>
                    <h5 className="modal-title">
                      <FontAwesomeIcon
                        icon={faCloudArrowUp}
                        className="me-2 text-success"
                      />
                      Upload Project Document
                    </h5>
                    <small className="text-muted">
                      Upload a document to the private project library.
                    </small>
                  </div>

                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowUpload(false)}
                    disabled={uploading}
                    aria-label="Close"
                  />
                </div>

                <div className="modal-body">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">
                        Document Title *
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="title"
                        value={form.title}
                        onChange={handleFormChange}
                        required
                        minLength="2"
                        maxLength="160"
                        placeholder="Enter document title"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        Category *
                      </label>
                      <select
                        className="form-select"
                        name="category"
                        value={form.category}
                        onChange={handleFormChange}
                        required
                      >
                        {CATEGORIES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label">
                        Description
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        name="description"
                        value={form.description}
                        onChange={handleFormChange}
                        maxLength="2000"
                        placeholder="Describe this document..."
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        Forest Division ID
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="forestDivision"
                        value={form.forestDivision}
                        onChange={handleFormChange}
                        placeholder="Optional MongoDB ID"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        JFMC ID
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="jfmc"
                        value={form.jfmc}
                        onChange={handleFormChange}
                        placeholder="Optional MongoDB ID"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        Participant ID
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="participant"
                        value={form.participant}
                        onChange={handleFormChange}
                        placeholder="Optional MongoDB ID"
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">
                        Training Batch ID
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        name="trainingBatch"
                        value={form.trainingBatch}
                        onChange={handleFormChange}
                        placeholder="Optional MongoDB ID"
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label">
                        Select File *
                      </label>

                      <input
                        type="file"
                        className="form-control"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.gif"
                        onChange={(e) =>
                          setFile(e.target.files?.[0] || null)
                        }
                        required
                      />

                      <small className="text-muted">
                        Allowed: PDF, DOC, DOCX, JPG, JPEG, PNG, WEBP and GIF.
                        Maximum size: 15 MB.
                      </small>

                      {file && (
                        <div className="mt-2 small text-success">
                          Selected: {file.name} ({formatSize(file.size)})
                        </div>
                      )}
                    </div>

                    <div className="col-12">
                      <div className="form-check">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          id="shareParticipant"
                          name="isSharedWithParticipant"
                          checked={form.isSharedWithParticipant}
                          onChange={handleFormChange}
                        />
                        <label
                          className="form-check-label"
                          htmlFor="shareParticipant"
                        >
                          Share this document with the linked participant
                        </label>
                      </div>

                      <small className="text-muted">
                        A valid Participant ID is required when sharing.
                      </small>
                    </div>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowUpload(false)}
                    disabled={uploading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="btn btn-success"
                    disabled={uploading}
                  >
                    <FontAwesomeIcon
                      icon={faUpload}
                      className="me-2"
                    />
                    {uploading ? 'Uploading...' : 'Upload Document'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
