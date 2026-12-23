import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const TermsOfUsePage = () => {
  return (
    <div className="container-fluid">
      <PageHeader title="Terms of Use" subtitle="Operational guidelines for system access" />
      <div className="jfmc-card">
        <h5>System Access & Authorized Use</h5>
        <p className="text-muted">
          Access to this application is restricted to authorized personnel of the Nagaland Forest Management Project, Master Trainers, Monitoring Officers, and designated administrative users.
        </p>
      </div>
    </div>
  );
};
