import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const PrivacyPolicyPage = () => {
  return (
    <div className="container-fluid">
      <PageHeader title="Privacy Policy" subtitle="Information governance and participant data standards" />
      <div className="jfmc-card">
        <h5>1. Introduction</h5>
        <p className="text-muted">
          This Privacy Policy outlines the governance standards for information processed within the JFMC Capacity Development Programme Monitoring & Management System under the Nagaland Forest Management Project (NFMP).
        </p>

        <h5 className="mt-4">2. Information We Collect</h5>
        <p className="text-muted">
          The system processes institutional and operational data related to Joint Forest Management Committees (JFMCs), including member participation logs, training attendance, assessment scores, and field verification records.
        </p>

        <h5 className="mt-4">3. Data Usage & Protection</h5>
        <p className="text-muted">
          Collected information is strictly utilized for programme evaluation, capacity assessment, progress tracking, and official reporting to stakeholders including JICA and the Department of Environment, Forests & Climate Change, Government of Nagaland.
        </p>

        <div className="alert alert-light border mt-4 small text-muted">
          Note: This is a prototype system statement. Official policy documentation will be updated upon final deployment.
        </div>
      </div>
    </div>
  );
};
