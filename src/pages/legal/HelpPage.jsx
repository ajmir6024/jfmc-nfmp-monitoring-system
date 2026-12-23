import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const HelpPage = () => {
  return (
    <div className="container-fluid">
      <PageHeader title="Help Center & Documentation" subtitle="System usage guides" />
      <div className="jfmc-card">
        <h5>System Navigation</h5>
        <p className="text-muted">Use the left sidebar to access training batches, participant rosters, attendance logs, and monitoring evaluation reports.</p>
      </div>
    </div>
  );
};
