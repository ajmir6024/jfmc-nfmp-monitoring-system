import React from 'react';
import { NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGaugeHigh, faLayerGroup, faChalkboardUser, faCalendarDays, faUsers,
  faPeopleGroup, faUserCheck, faClipboardCheck, faMagnifyingGlassChart,
  faChartColumn, faFileLines, faBookOpen, faLightbulb, faGear, faUserGear,
  faBuildingColumns
} from '@fortawesome/free-solid-svg-icons';

export const Sidebar = ({ collapsed }) => {
  const menuSections = [
    {
      category: "MAIN",
      items: [
        { label: "Dashboard", path: "/dashboard", icon: faGaugeHigh }
      ]
    },
    {
      category: "PROGRAMME",
      items: [
        { label: "Overview", path: "/programmes", icon: faLayerGroup },
        { label: "T1 Programme", path: "/programmes/t1", icon: faLayerGroup },
        { label: "T2 Programme", path: "/programmes/t2", icon: faLayerGroup },
        { label: "T3 Programme", path: "/programmes/t3", icon: faLayerGroup },
        { label: "ToT Programme", path: "/programmes/tot", icon: faLayerGroup }
      ]
    },
    {
      category: "TRAINING",
      items: [
        { label: "Calendar", path: "/training/calendar", icon: faCalendarDays },
        { label: "Batches", path: "/training/batches", icon: faChalkboardUser },
        { label: "Participants", path: "/participants", icon: faUsers },
        { label: "Trainers", path: "/trainers", icon: faUserCheck },
        { label: "Assessments", path: "/assessments", icon: faClipboardCheck }
      ]
    },
    {
      category: "JFMC",
      items: [
        { label: "JFMC Management", path: "/jfmcs", icon: faPeopleGroup },
        { label: "Forest Divisions", path: "/forest-divisions", icon: faBuildingColumns }
      ]
    },
    {
      category: "MONITORING",
      items: [
        { label: "Monitoring Hub", path: "/monitoring", icon: faMagnifyingGlassChart }
      ]
    },
    {
      category: "REPORTS",
      items: [
        { label: "Reports Dashboard", path: "/reports", icon: faChartColumn }
      ]
    },
    {
      category: "KNOWLEDGE",
      items: [
        { label: "Success Stories", path: "/success-stories", icon: faBookOpen },
        { label: "Best Practices", path: "/best-practices", icon: faLightbulb },
        { label: "Documents Library", path: "/documents", icon: faFileLines }
      ]
    },
    {
      category: "ADMINISTRATION",
      items: [
        { label: "User Management", path: "/users", icon: faUserGear },
        { label: "System Settings", path: "/settings", icon: faGear }
      ]
    }
  ];

  return (
    <aside className="app-sidebar">
      <div className="sidebar-header">
        <div className="d-flex align-items-center gap-2">
          <div className="bg-white text-success px-2 py-1 rounded fw-bold">NFMP</div>
          {!collapsed && <span className="fw-bold text-white small">JFMC CAPACITY</span>}
        </div>
      </div>
      <div className="sidebar-menu">
        {menuSections.map((sec, idx) => (
          <div key={idx}>
            {!collapsed && <div className="sidebar-category">{sec.category}</div>}
            {sec.items.map((item, iIdx) => (
              <NavLink
                key={iIdx}
                to={item.path}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
              >
                <FontAwesomeIcon icon={item.icon} className="sidebar-icon" />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </div>
    </aside>
  );
};
