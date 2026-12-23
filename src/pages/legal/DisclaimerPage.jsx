import React from 'react';
import { PageHeader } from '../../components/common/PageHeader';

export const DisclaimerPage = () => {
  return (
    <div className="container-fluid">
      <PageHeader title="Legal Disclaimer" subtitle="Prototype operational boundaries" />
      <div className="jfmc-card">
        <p className="text-muted">
          This software interface represents a frontend prototype demonstration for the JFMC Capacity Development Programme Monitoring System under NFMP Nagaland.
        </p>
      </div>
    </div>
  );
};
