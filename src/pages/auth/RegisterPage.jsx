
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUserPlus,
  faUser,
  faEnvelope,
  faPhone,
  faLock,
  faBriefcase,
  faTree,
  faMapLocationDot,
  faCircleCheck,
  faCircleExclamation,
  faArrowLeft,
} from '@fortawesome/free-solid-svg-icons';

import { authService } from '../../services/authService';

const INITIAL_FORM_STATE = {
  fullName: '',
  email: '',
  mobile: '',
  designation: '',
  forestDivision: '',
  district: '',
  password: '',
  confirmPassword: '',
};

const PASSWORD_COMPLEXITY_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^()_\-+=]).+$/;

const MOBILE_REGEX = /^[6-9]\d{9}$/;

const RegisterPage = () => {
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }

    if (serverError) {
      setServerError('');
    }
  };

  const validateForm = () => {
    const errors = {};

    const trimmedName = formData.fullName.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMobile = formData.mobile.trim();
    const trimmedDesignation = formData.designation.trim();
    const trimmedDivision = formData.forestDivision.trim();
    const trimmedDistrict = formData.district.trim();

    if (!trimmedName) {
      errors.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2 || trimmedName.length > 100) {
      errors.fullName = 'Full name must be between 2 and 100 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Official email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid official email address.';
    }

    if (trimmedMobile && !MOBILE_REGEX.test(trimmedMobile)) {
      errors.mobile = 'Please enter a valid 10-digit mobile number.';
    }

    if (trimmedDesignation.length > 100) {
      errors.designation = 'Designation cannot exceed 100 characters.';
    }

    if (trimmedDivision.length > 100) {
      errors.forestDivision = 'Forest Division cannot exceed 100 characters.';
    }

    if (trimmedDistrict.length > 100) {
      errors.district = 'District cannot exceed 100 characters.';
    }

    if (!formData.password) {
      errors.password = 'Password is required.';
    } else if (
      formData.password.length < 8 ||
      formData.password.length > 128
    ) {
      errors.password = 'Password must be between 8 and 128 characters long.';
    } else if (!PASSWORD_COMPLEXITY_REGEX.test(formData.password)) {
      errors.password =
        'Password must include uppercase, lowercase, number and special character.';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Password and Confirm Password do not match.';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setFieldErrors({});

    const clientErrors = validateForm();

    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    const payload = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
    };

    if (formData.mobile.trim()) {
      payload.mobile = formData.mobile.trim();
    }

    if (formData.designation.trim()) {
      payload.designation = formData.designation.trim();
    }

    if (formData.forestDivision.trim()) {
      payload.forestDivision = formData.forestDivision.trim();
    }

    if (formData.district.trim()) {
      payload.district = formData.district.trim();
    }

    setSubmitting(true);

    try {
      const response = await authService.register(payload);

      if (response && response.success) {
        setRegistrationSuccess({
          message:
            response.message ||
            'Registration submitted successfully. Your account is pending approval by the Project Director.',
        });

        setFormData({ ...INITIAL_FORM_STATE });
      } else {
        setServerError(
          response?.message ||
            'Unable to complete registration. Please review your details.'
        );
      }
    } catch (err) {
      setServerError(
        err?.message ||
          'Registration failed. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center py-4 px-3"
      style={{ backgroundColor: 'var(--dark-green, #0B3D2E)' }}
    >
      <div
        className="jfmc-card p-4 p-md-5 shadow-lg w-100"
        style={{
          maxWidth: '720px',
          backgroundColor: 'var(--white, #FFFFFF)',
          borderColor: 'var(--border-color, #DDE7DF)',
        }}
      >
        <div className="text-center mb-4">
          <span
            className="badge mb-2 px-3 py-2 fw-bold"
            style={{
              backgroundColor: 'var(--light-green, #F3F7F4)',
              color: 'var(--primary-green, #14532D)',
              border: '1px solid var(--border-color, #DDE7DF)',
            }}
          >
            NFMP NAGALAND
          </span>

          <h1
            className="h4 fw-bold mb-1"
            style={{ color: 'var(--dark-green, #0B3D2E)' }}
          >
            Account Registration
          </h1>

          <p
            className="small mb-0"
            style={{ color: 'var(--text-muted, #6B7280)' }}
          >
            JFMC Capacity Development Programme Monitoring &amp; Management
            System
          </p>
        </div>

        {registrationSuccess ? (
          <div
            className="p-4 rounded border text-center"
            style={{
              backgroundColor: 'var(--light-green, #F3F7F4)',
              borderColor: 'var(--border-color, #DDE7DF)',
              color: 'var(--text-dark, #1F2937)',
            }}
            role="status"
            aria-live="polite"
          >
            <FontAwesomeIcon
              icon={faCircleCheck}
              size="3x"
              className="mb-3"
              style={{ color: 'var(--primary-green, #14532D)' }}
            />

            <h2
              className="h5 fw-bold mb-2"
              style={{ color: 'var(--primary-green, #14532D)' }}
            >
              Registration Submitted
            </h2>

            <p className="mb-2 fw-medium">
              {registrationSuccess.message}
            </p>

            <p
              className="small mb-4"
              style={{ color: 'var(--text-muted, #6B7280)' }}
            >
              Your account is currently awaiting review and approval by the
              Project Director. Sign-in access will be enabled once an
              administrator approves your account and assigns your role.
            </p>

            <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
              <Link to="/login" className="btn btn-primary-green">
                <FontAwesomeIcon icon={faArrowLeft} className="me-2" />
                Return to Login
              </Link>

              <button
                type="button"
                className="btn btn-outline-green"
                onClick={() => setRegistrationSuccess(null)}
              >
                Register Another Account
              </button>
            </div>
          </div>
        ) : (
          <>
            {serverError && (
              <div
                className="alert alert-danger d-flex align-items-start gap-2 small py-2 px-3 mb-3"
                role="alert"
              >
                <FontAwesomeIcon
                  icon={faCircleExclamation}
                  className="mt-1 flex-shrink-0"
                />
                <div>{serverError}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Personal Information */}
              <div className="mb-4">
                <h2
                  className="h6 fw-bold pb-2 mb-3 border-bottom"
                  style={{
                    color: 'var(--primary-green, #14532D)',
                    borderColor: 'var(--border-color, #DDE7DF)',
                  }}
                >
                  Personal Information
                </h2>

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label htmlFor="fullName" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faUser} className="me-1 text-muted" />
                      Full Name <span className="text-danger">*</span>
                    </label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      maxLength={100}
                      className={`form-control ${fieldErrors.fullName ? 'is-invalid' : ''}`}
                      placeholder="Enter full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      disabled={submitting}
                      required
                    />

                    {fieldErrors.fullName && (
                      <div className="invalid-feedback">
                        {fieldErrors.fullName}
                      </div>
                    )}
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="email" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faEnvelope} className="me-1 text-muted" />
                      Official Email <span className="text-danger">*</span>
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                      placeholder="name@domain.gov.in"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={submitting}
                      required
                    />

                    {fieldErrors.email && (
                      <div className="invalid-feedback">
                        {fieldErrors.email}
                      </div>
                    )}
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="mobile" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faPhone} className="me-1 text-muted" />
                      Mobile Number <span className="text-muted fw-normal">(Optional)</span>
                    </label>

                    <input
                      id="mobile"
                      name="mobile"
                      type="tel"
                      maxLength={10}
                      className={`form-control ${fieldErrors.mobile ? 'is-invalid' : ''}`}
                      placeholder="10-digit mobile number"
                      value={formData.mobile}
                      onChange={handleChange}
                      disabled={submitting}
                    />

                    {fieldErrors.mobile && (
                      <div className="invalid-feedback">
                        {fieldErrors.mobile}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Official Information */}
              <div className="mb-4">
                <h2
                  className="h6 fw-bold pb-2 mb-3 border-bottom"
                  style={{
                    color: 'var(--primary-green, #14532D)',
                    borderColor: 'var(--border-color, #DDE7DF)',
                  }}
                >
                  Official Information
                </h2>

                <div className="row g-3">
                  <div className="col-12 col-md-4">
                    <label htmlFor="designation" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faBriefcase} className="me-1 text-muted" />
                      Designation <span className="text-muted fw-normal">(Optional)</span>
                    </label>

                    <input
                      id="designation"
                      name="designation"
                      type="text"
                      maxLength={100}
                      className={`form-control ${fieldErrors.designation ? 'is-invalid' : ''}`}
                      placeholder="e.g. District Officer"
                      value={formData.designation}
                      onChange={handleChange}
                      disabled={submitting}
                    />

                    {fieldErrors.designation && (
                      <div className="invalid-feedback">
                        {fieldErrors.designation}
                      </div>
                    )}
                  </div>

                  <div className="col-12 col-md-4">
                    <label htmlFor="forestDivision" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faTree} className="me-1 text-muted" />
                      Forest Division <span className="text-muted fw-normal">(Optional)</span>
                    </label>

                    <input
                      id="forestDivision"
                      name="forestDivision"
                      type="text"
                      maxLength={100}
                      className={`form-control ${fieldErrors.forestDivision ? 'is-invalid' : ''}`}
                      placeholder="Forest Division name"
                      value={formData.forestDivision}
                      onChange={handleChange}
                      disabled={submitting}
                    />

                    {fieldErrors.forestDivision && (
                      <div className="invalid-feedback">
                        {fieldErrors.forestDivision}
                      </div>
                    )}
                  </div>

                  <div className="col-12 col-md-4">
                    <label htmlFor="district" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faMapLocationDot} className="me-1 text-muted" />
                      District <span className="text-muted fw-normal">(Optional)</span>
                    </label>

                    <input
                      id="district"
                      name="district"
                      type="text"
                      maxLength={100}
                      className={`form-control ${fieldErrors.district ? 'is-invalid' : ''}`}
                      placeholder="District name"
                      value={formData.district}
                      onChange={handleChange}
                      disabled={submitting}
                    />

                    {fieldErrors.district && (
                      <div className="invalid-feedback">
                        {fieldErrors.district}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Account Security */}
              <div className="mb-3">
                <h2
                  className="h6 fw-bold pb-2 mb-3 border-bottom"
                  style={{
                    color: 'var(--primary-green, #14532D)',
                    borderColor: 'var(--border-color, #DDE7DF)',
                  }}
                >
                  Account Security
                </h2>

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label htmlFor="password" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faLock} className="me-1 text-muted" />
                      Password <span className="text-danger">*</span>
                    </label>

                    <input
                      id="password"
                      name="password"
                      type="password"
                      maxLength={128}
                      className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                      placeholder="Enter password"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={submitting}
                      required
                    />

                    <div className="form-text" style={{ fontSize: '0.75rem' }}>
                      8–128 characters with uppercase, lowercase, number and
                      special character (@$!%*?&#^()_-+=).
                    </div>

                    {fieldErrors.password && (
                      <div className="invalid-feedback">
                        {fieldErrors.password}
                      </div>
                    )}
                  </div>

                  <div className="col-12 col-md-6">
                    <label htmlFor="confirmPassword" className="form-label small fw-semibold">
                      <FontAwesomeIcon icon={faLock} className="me-1 text-muted" />
                      Confirm Password <span className="text-danger">*</span>
                    </label>

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      maxLength={128}
                      className={`form-control ${fieldErrors.confirmPassword ? 'is-invalid' : ''}`}
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      disabled={submitting}
                      required
                    />

                    {fieldErrors.confirmPassword && (
                      <div className="invalid-feedback">
                        {fieldErrors.confirmPassword}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div
                className="mt-3 p-2 rounded small"
                style={{
                  backgroundColor: 'var(--light-green, #F3F7F4)',
                  color: 'var(--text-muted, #6B7280)',
                }}
              >
                New accounts are submitted in pending status and require Project
                Director approval and role assignment before accessing the system.
              </div>

              <button
                type="submit"
                className="btn btn-primary-green w-100 mt-4"
                disabled={submitting}
              >
                <FontAwesomeIcon icon={faUserPlus} className="me-2" />
                {submitting ? 'Submitting Registration...' : 'Create Account'}
              </button>
            </form>

            <div className="mt-4 pt-3 border-top text-center small">
              <span className="text-muted">
                Already have an approved account?{' '}
              </span>

              <Link
                to="/login"
                className="fw-semibold"
                style={{ color: 'var(--primary-green, #14532D)' }}
              >
                Sign in here
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default RegisterPage;
