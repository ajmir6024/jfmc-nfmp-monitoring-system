import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="container-fluid px-4">
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <h6>JFMC CAPACITY DEVELOPMENT PROGRAMME</h6>
            <p className="small text-white-50">
              Monitoring & Management System under the Nagaland Forest Management Project (NFMP), supported by Japan International Cooperation Agency (JICA).
            </p>
          </div>
          <div className="col-lg-2 col-md-6">
            <h6>QUICK LINKS</h6>
            <ul className="footer-links">
              <li><Link to="/dashboard">Dashboard</Link></li>
              <li><Link to="/programmes">Programme Overview</Link></li>
              <li><Link to="/training/calendar">Training Calendar</Link></li>
              <li><Link to="/monitoring">Monitoring Hub</Link></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6>RESOURCES & LEGAL</h6>
            <ul className="footer-links">
              <li><Link to="/legal/privacy-policy">Privacy Policy</Link></li>
              <li><Link to="/legal/terms-of-use">Terms of Use</Link></li>
              <li><Link to="/legal/cookie-policy">Cookie Policy</Link></li>
              <li><Link to="/legal/accessibility">Accessibility Statement</Link></li>
              <li><Link to="/legal/disclaimer">Disclaimer</Link></li>
            </ul>
          </div>
          <div className="col-lg-3 col-md-6">
            <h6>SUPPORT & CONTACT</h6>
            <ul className="footer-links">
              <li><Link to="/contact">Contact Office</Link></li>
              <li><Link to="/help">Help Center</Link></li>
              <li><Link to="/faqs">Frequently Asked Questions</Link></li>
              <li className="mt-2 text-white-50 small">[Official Contact Details via PMU Kohima]</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom d-flex flex-column flex-md-row align-items-center justify-content-between text-white-50 small">
          <div>© 2026 JFMC Capacity Development Programme. All Rights Reserved.</div>
          <div className="mt-2 mt-md-0">Supported by JICA | Government of Nagaland</div>
        </div>
      </div>
    </footer>
  );
};
