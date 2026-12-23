import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export const ForgotPasswordPage = () => {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: 'var(--dark-green)' }}>
      <div className="jfmc-card p-4 shadow-lg" style={{ maxWidth: '400px', width: '100%' }}>
        <h5 className="fw-bold mb-2">Reset Password</h5>
        <p className="text-muted small">Enter your email address to receive password reset instructions.</p>
        
        {submitted ? (
          <div className="alert alert-success small">Prototype password reset link dispatched to your email.</div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
            <div className="mb-3">
              <input type="email" className="form-control" placeholder="name@domain.gov.in" required />
            </div>
            <button type="submit" className="btn btn-primary-green w-100">Send Link</button>
          </form>
        )}
        <div className="mt-3 text-center">
          <Link to="/login" className="small text-success">Back to Login</Link>
        </div>
      </div>
    </div>
  );
};
