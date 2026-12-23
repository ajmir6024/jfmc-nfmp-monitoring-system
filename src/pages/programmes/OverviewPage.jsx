import React from 'react';

const OverviewPage = () => {
  const coverageStats = [
    {
      label: 'JFMCs',
      value: '185',
      caption: 'Target committees',
      icon: 'fa-solid fa-people-group',
    },
    {
      label: 'Forest Divisions',
      value: '11',
      caption: 'Statewide coverage',
      icon: 'fa-solid fa-tree',
    },
    {
      label: 'Training Events',
      value: '205',
      caption: 'Planned batches (T1–T3)',
      icon: 'fa-solid fa-chalkboard-user',
    },
    {
      label: 'Target Participants',
      value: '5,850',
      caption: 'Planned trainees',
      icon: 'fa-solid fa-users',
    },
  ];

  const trainingComponents = [
    { component: 'T1', batches: 25 },
    { component: 'T2', batches: 60 },
    { component: 'T3', batches: 120 },
  ];

  const objectives = [
    'Strengthen JFMC institutional governance.',
    'Improve financial management and transparency.',
    'Support micro-plan implementation.',
    'Promote convergence with line departments.',
    'Improve community participation in forest management.',
  ];

  const implementationPhases = [
    'Inception and planning',
    'Curriculum development',
    'Training of Trainers',
    'Field-level training',
    'Monitoring and quality assurance',
    'Project evaluation and reporting',
  ];

  const expectedOutcomes = [
    'Stronger JFMC institutions.',
    'Improved financial transparency.',
    'Better micro-plan implementation.',
    'Increased community participation.',
    'Improved community-based forest governance.',
  ];

  return (
    <div className="container-fluid py-4">
      <style>{`
        .jfmc-overview-card {
          background-color: #ffffff;
          border: 1px solid #e2ece6;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(20, 83, 45, 0.05);
          transition: transform 0.18s ease, box-shadow 0.18s ease;
        }
        .jfmc-stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(20, 83, 45, 0.09);
        }
        .jfmc-banner {
          background: linear-gradient(135deg, #14532d 0%, #1e6b3d 100%);
          color: #ffffff;
          border-radius: 14px;
          box-shadow: 0 6px 18px rgba(20, 83, 45, 0.14);
        }
        .jfmc-icon-badge {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background-color: #eaf5ee;
          color: #14532d;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .jfmc-section-title {
          color: #14532d;
          font-weight: 700;
          font-size: 1rem;
        }
        .jfmc-table thead th {
          background-color: #14532d;
          color: #ffffff;
          font-weight: 600;
          border-color: #14532d;
        }
        .jfmc-tot-callout {
          background-color: #f4faf6;
          border: 1px solid #cce5d5;
          border-left: 4px solid #14532d;
          border-radius: 10px;
          color: #1f2d24;
        }
      `}</style>

      {/* A. Page Header */}
      <div className="jfmc-banner p-4 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <div className="d-flex align-items-center gap-2 mb-1">
            <i className="fa-solid fa-leaf"></i>
            <h4 className="fw-bold mb-0">Programme Overview</h4>
          </div>
          <p className="mb-0 text-white-50 small">
            JFMC Capacity Development Programme under Nagaland Forest Management Project (NFMP).
          </p>
        </div>
        <span className="badge bg-white text-success fw-semibold px-3 py-2 rounded-pill align-self-start align-self-md-center">
          Programme Targets
        </span>
      </div>

      {/* B. Programme Introduction */}
      <div className="jfmc-overview-card p-4 mb-4">
        <div className="d-flex align-items-center gap-2 mb-2">
          <i className="fa-solid fa-seedling text-success"></i>
          <h6 className="jfmc-section-title mb-0">Programme Introduction</h6>
        </div>
        <p className="mb-0 text-secondary">
          The JFMC Capacity Development Programme under NFMP strengthens Joint Forest Management
          Committees through structured capacity development, practical training, institutional
          strengthening, and ongoing mentoring so local institutions can manage forest resources
          effectively and transparently[cite: 1].
        </p>
      </div>

      {/* C. Programme Coverage */}
      <div className="mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-3">
          <h6 className="jfmc-section-title mb-0">Programme Coverage</h6>
          <span className="small text-muted">Planned programme targets (not completed achievements)</span>
        </div>
        <div className="row g-3">
          {coverageStats.map((item) => (
            <div className="col-12 col-sm-6 col-xl-3" key={item.label}>
              <div className="jfmc-overview-card jfmc-stat-card p-3 h-100 d-flex align-items-center justify-content-between">
                <div>
                  <div className="text-muted small fw-semibold mb-1">{item.label}</div>
                  <div className="fs-3 fw-bold lh-1 mb-1" style={{ color: '#14532d' }}>
                    {item.value}
                  </div>
                  <div className="small text-secondary">{item.caption}</div>
                </div>
                <div className="jfmc-icon-badge">
                  <i className={`${item.icon} fs-6`}></i>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* D. Training Components & E. Programme Objectives */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-6">
          <div className="jfmc-overview-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center gap-2 mb-3">
                <i className="fa-solid fa-layer-group text-success"></i>
                <h6 className="jfmc-section-title mb-0">Training Components</h6>
              </div>

              <div className="table-responsive mb-3">
                <table className="table table-bordered align-middle mb-0 jfmc-table">
                  <thead>
                    <tr>
                      <th>Component</th>
                      <th className="text-end">Training Batches</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trainingComponents.map((row) => (
                      <tr key={row.component}>
                        <td className="fw-semibold">{row.component}</td>
                        <td className="text-end">{row.batches}</td>
                      </tr>
                    ))}
                    <tr className="fw-bold" style={{ backgroundColor: '#eaf5ee', color: '#14532d' }}>
                      <td>Total</td>
                      <td className="text-end">205</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="jfmc-tot-callout p-3 small">
              <strong style={{ color: '#14532d' }}>Training of Trainers (ToT):</strong> Includes a
              five-day Training of Trainers programme for approximately <strong>40–50 Master Trainers</strong>[cite: 1].
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="jfmc-overview-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className="fa-solid fa-bullseye text-success"></i>
              <h6 className="jfmc-section-title mb-0">Programme Objectives</h6>
            </div>
            <ul className="list-unstyled mb-0 vstack gap-2">
              {objectives.map((item) => (
                <li key={item} className="d-flex align-items-start gap-2 text-dark">
                  <i className="fa-solid fa-check text-success mt-1 small"></i>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* F. Implementation Phases & G. Expected Outcomes */}
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="jfmc-overview-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className="fa-solid fa-list-ol text-success"></i>
              <h6 className="jfmc-section-title mb-0">Implementation Phases</h6>
            </div>
            <ol className="list-group list-group-numbered list-group-flush">
              {implementationPhases.map((phase) => (
                <li key={phase} className="list-group-item px-0 py-2 border-0 text-dark">
                  {phase}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="jfmc-overview-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <i className="fa-solid fa-award text-success"></i>
              <h6 className="jfmc-section-title mb-0">Expected Outcomes</h6>
            </div>
            <ul className="list-unstyled mb-0 vstack gap-2">
              {expectedOutcomes.map((outcome) => (
                <li key={outcome} className="d-flex align-items-start gap-2 text-dark">
                  <i className="fa-solid fa-circle-dot text-success mt-1 small"></i>
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OverviewPage;