import React from 'react';

export const StatusBadge = ({ status }) => {
  let bg = "bg-secondary";
  let text = "white";

  switch (status?.toLowerCase()) {
    case 'completed':
    case 'satisfactory':
    case 'active':
    case 'approved':
      bg = "success";
      break;
    case 'ongoing':
    case 'scheduled':
    case 'pending':
      bg = "warning";
      text = "dark";
      break;
    case 'cancelled':
    case 'rejected':
    case 'action required':
      bg = "danger";
      break;
    case 'planned':
    case 'needs improvement':
      bg = "info";
      break;
    default:
      bg = "secondary";
  }

  return (
    <span className={`badge bg-${bg} text-${text} px-2 py-1 fw-normal`} style={{ fontSize: '0.75rem' }}>
      {status}
    </span>
  );
};
