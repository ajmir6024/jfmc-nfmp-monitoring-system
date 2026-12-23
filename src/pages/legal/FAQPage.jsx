import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const FAQPage = () => {
  return (
    <div className="container-fluid">
      <PageHeader title="Frequently Asked Questions" subtitle="Common operational queries" />
      <div className="accordion" id="faqAccordion">
        <div className="accordion-item">
          <h2 className="accordion-header">
            <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#faq1">
              What is the total target for JFMCs under NFMP?
            </button>
          </h2>
          <div id="faq1" className="accordion-collapse collapse show" data-bs-parent="#faqAccordion">
            <div className="accordion-body text-muted small">
              The project targets capacity development across 185 JFMCs spanning 11 Forest Divisions in Nagaland.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
