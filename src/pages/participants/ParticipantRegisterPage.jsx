
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5000/api/v1';

const initialForm = {
  fullName: '',
  mobile: '',
  email: '',
  password: '',
  gender: '',
  age: '',
  designation: '',
  district: '',
  address: '',
};

const ParticipantRegisterPage = () => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (
      form.age &&
      (!Number.isInteger(Number(form.age)) ||
        Number(form.age) < 18 ||
        Number(form.age) > 100)
    ) {
      setError('Age must be between 18 and 100.');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        fullName: form.fullName.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
        gender: form.gender,
      };

      if (form.email.trim()) payload.email = form.email.trim();
      if (form.age) payload.age = Number(form.age);
      if (form.designation.trim()) {
        payload.designation = form.designation.trim();
      }
      if (form.district.trim()) {
        payload.district = form.district.trim();
      }
      if (form.address.trim()) {
        payload.address = form.address.trim();
      }

      const response = await axios.post(
        `${API}/participants/public-register`,
        payload
      );

      setSuccess(
        response.data?.message ||
        'Registration submitted. Please wait for approval.'
      );

      setForm(initialForm);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center py-4 px-3"
      style={{ backgroundColor: 'var(--dark-green, #0B3D2E)' }}
    >
      <div
        className="jfmc-card p-4 p-md-5 shadow-lg w-100"
        style={{ maxWidth: 700 }}
      >
        <div className="text-center mb-4">
          <span className="badge bg-success px-3 py-2 mb-3">
            NFMP NAGALAND
          </span>

          <h3 className="fw-bold" style={{ color: 'var(--dark-green)' }}>
            Participant Registration
          </h3>

          <p className="text-muted small">
            JFMC Capacity Development Programme
          </p>
        </div>

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            <h5 className="fw-bold">Registration Submitted!</h5>
            <p className="mb-2">{success}</p>
            <p className="mb-0 small">
              Your account is pending approval. You can log in after
              Project Director or Administrator approval.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Full Name *</label>
              <input
                name="fullName"
                className="form-control"
                value={form.fullName}
                onChange={handleChange}
                minLength={2}
                maxLength={120}
                required
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Mobile Number *</label>
              <input
                name="mobile"
                type="tel"
                className="form-control"
                value={form.mobile}
                onChange={handleChange}
                pattern="[6-9][0-9]{9}"
                maxLength={10}
                required
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Email</label>
              <input
                name="email"
                type="email"
                className="form-control"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Gender *</label>
              <select
                name="gender"
                className="form-select"
                value={form.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Age</label>
              <input
                name="age"
                type="number"
                min="18"
                max="100"
                className="form-control"
                value={form.age}
                onChange={handleChange}
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label fw-semibold">Designation</label>
              <input
                name="designation"
                className="form-control"
                value={form.designation}
                onChange={handleChange}
              />
            </div>

            <div className="col-12 mb-3">
              <label className="form-label fw-semibold">District</label>
              <input
                name="district"
                className="form-control"
                value={form.district}
                onChange={handleChange}
              />
            </div>

            <div className="col-12 mb-3">
              <label className="form-label fw-semibold">Address</label>
              <textarea
                name="address"
                className="form-control"
                rows="2"
                value={form.address}
                onChange={handleChange}
              />
            </div>

            <div className="col-12 mb-3">
              <label className="form-label fw-semibold">Password *</label>
              <input
                name="password"
                type="password"
                className="form-control"
                minLength={8}
                maxLength={128}
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
              <small className="text-muted">
                Minimum 8 characters.
              </small>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary-green w-100 py-2"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Registration'}
          </button>
        </form>

        <div className="text-center mt-4">
          <p className="small text-muted">
            Already registered?
          </p>
          <Link to="/participant-login" className="text-success fw-semibold">
            Participant Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ParticipantRegisterPage;
