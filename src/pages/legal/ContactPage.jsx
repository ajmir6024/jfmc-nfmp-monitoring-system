import React, { useState } from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const ContactPage = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="container-fluid">
      <PageHeader title="Contact Support & Office" subtitle="Get in touch with the Project Management Unit" />
      <div className="row g-4">
        <div className="col-md-5">
          <div className="jfmc-card">
            <h5>PMU Office Information</h5>
            <p className="text-muted small">[Official Address Placeholder]</p>
            <p className="text-muted small">Department of Environment, Forests & Climate Change</p>
            <p className="text-muted small">Nagaland</p>
            <hr />
            <p className="small mb-1"><strong>Email:</strong> [Official Email]</p>
            <p className="small"><strong>Phone:</strong> [Official Phone]</p>
          </div>
        </div>
        <div className="col-md-7">
          <div className="jfmc-card">
            <h5>Send a Message</h5>
            {submitted ? (
              <div className="alert alert-success">Thank you! Your inquiry prototype message has been received.</div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Your Name</label>
                  <input type="text" className="form-control" required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email Address</label>
                  <input type="email" className="form-control" required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Subject</label>
                  <input type="text" className="form-control" required />
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Message</label>
                  <textarea className="form-control" rows="4" required></textarea>
                </div>
                <button type="submit" className="btn btn-primary-green">Submit Inquiry</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
