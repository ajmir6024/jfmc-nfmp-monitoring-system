
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from '../components/layout/AppLayout';

// Staff Authentication Pages
import { LoginPage } from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import DocumentsPage from '../pages/documents/DocumentsPage';

// Participant Authentication Pages
import ParticipantLoginPage from '../pages/participants/ParticipantLoginPage';
import ParticipantRegisterPage from '../pages/participants/ParticipantRegisterPage';
import ParticipantDashboard from '../pages/participants/ParticipantDashboard';

// Application Pages
import { DashboardPlaceholder } from '../pages/placeholder/DashboardPlaceholder';
import { GenericPlaceholder } from '../pages/placeholder/GenericPlaceholder';
import { NotFoundPage } from '../pages/error/NotFoundPage';

import OverviewPage from '../pages/programmes/OverviewPage';
import T1ProgramPage from '../pages/programmes/T1ProgramPage';
import ParticipantsPage from '../pages/participants/ParticipantsPage';

// Admin Pages
import AdminUsersPage from '../pages/admin/AdminUsersPage';

// Legal Pages
import { PrivacyPolicyPage } from '../pages/legal/PrivacyPolicyPage';
import { TermsOfUsePage } from '../pages/legal/TermsOfUsePage';
import { CookiePolicyPage } from '../pages/legal/CookiePolicyPage';
import { AccessibilityPage } from '../pages/legal/AccessibilityPage';
import { DisclaimerPage } from '../pages/legal/DisclaimerPage';
import { ContactPage } from '../pages/legal/ContactPage';
import { FAQPage } from '../pages/legal/FAQPage';
import { HelpPage } from '../pages/legal/HelpPage';

export const AppRoutes = () => {
  return (
    <Routes>

      {/* ======================================
          STAFF AUTHENTICATION ROUTES
      ====================================== */}

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route
        path="/register"
        element={<RegisterPage />}
      />

      <Route
        path="/forgot-password"
        element={<ForgotPasswordPage />}
      />


      {/* ======================================
          PUBLIC PARTICIPANT AUTHENTICATION
      ====================================== */}

      <Route
        path="/participant-login"
        element={<ParticipantLoginPage />}
      />

      <Route
        path="/participant-register"
        element={<ParticipantRegisterPage />}
      />


      {/* ======================================
          PARTICIPANT DASHBOARD
      ====================================== */}

      <Route
        path="/participant-dashboard"
        element={<ParticipantDashboard />}
      />


      {/* ======================================
          PUBLIC LEGAL AND SUPPORT PAGES
      ====================================== */}

      <Route
        path="/legal/privacy-policy"
        element={
          <AppLayout>
            <PrivacyPolicyPage />
          </AppLayout>
        }
      />

      <Route
        path="/legal/terms-of-use"
        element={
          <AppLayout>
            <TermsOfUsePage />
          </AppLayout>
        }
      />

      <Route
        path="/legal/cookie-policy"
        element={
          <AppLayout>
            <CookiePolicyPage />
          </AppLayout>
        }
      />

      <Route
        path="/legal/accessibility"
        element={
          <AppLayout>
            <AccessibilityPage />
          </AppLayout>
        }
      />

      <Route
        path="/legal/disclaimer"
        element={
          <AppLayout>
            <DisclaimerPage />
          </AppLayout>
        }
      />

      <Route
        path="/contact"
        element={
          <AppLayout>
            <ContactPage />
          </AppLayout>
        }
      />

      <Route
        path="/faqs"
        element={
          <AppLayout>
            <FAQPage />
          </AppLayout>
        }
      />

      <Route
        path="/help"
        element={
          <AppLayout>
            <HelpPage />
          </AppLayout>
        }
      />


      {/* ======================================
          PROTECTED STAFF APPLICATION ROUTES
      ====================================== */}

      <Route element={<ProtectedRoute />}>

        {/* Default Route */}
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            <AppLayout>
              <DashboardPlaceholder />
            </AppLayout>
          }
        />

        {/* Programme Pages */}
        <Route
          path="/programmes"
          element={
            <AppLayout>
              <OverviewPage />
            </AppLayout>
          }
        />

        <Route
          path="/programmes/t1"
          element={
            <AppLayout>
              <T1ProgramPage />
            </AppLayout>
          }
        />

        <Route
          path="/programmes/t2"
          element={
            <AppLayout>
              <GenericPlaceholder title="T2 Programme" />
            </AppLayout>
          }
        />

        <Route
          path="/programmes/t3"
          element={
            <AppLayout>
              <GenericPlaceholder title="T3 Programme" />
            </AppLayout>
          }
        />

        <Route
          path="/programmes/tot"
          element={
            <AppLayout>
              <GenericPlaceholder title="ToT Programme" />
            </AppLayout>
          }
        />


        {/* Training Pages */}
        <Route
          path="/training/calendar"
          element={
            <AppLayout>
              <GenericPlaceholder title="Training Calendar" />
            </AppLayout>
          }
        />

        <Route
          path="/training/batches"
          element={
            <AppLayout>
              <GenericPlaceholder title="Training Batches" />
            </AppLayout>
          }
        />


        {/* Participant Management - Staff */}
        <Route
          path="/participants"
          element={
            <AppLayout>
              <ParticipantsPage />
            </AppLayout>
          }
        />


        {/* Trainers and Assessments */}
        <Route
          path="/trainers"
          element={
            <AppLayout>
              <GenericPlaceholder title="Trainers" />
            </AppLayout>
          }
        />

        <Route
          path="/assessments"
          element={
            <AppLayout>
              <GenericPlaceholder title="Assessments" />
            </AppLayout>
          }
        />


        {/* JFMC Pages */}
        <Route
          path="/jfmcs"
          element={
            <AppLayout>
              <GenericPlaceholder title="JFMC Management" />
            </AppLayout>
          }
        />

        <Route
          path="/forest-divisions"
          element={
            <AppLayout>
              <GenericPlaceholder title="Forest Divisions" />
            </AppLayout>
          }
        />


        {/* Monitoring and Reports */}
        <Route
          path="/monitoring"
          element={
            <AppLayout>
              <GenericPlaceholder title="Monitoring Hub" />
            </AppLayout>
          }
        />

        <Route
          path="/reports"
          element={
            <AppLayout>
              <GenericPlaceholder title="Reports Engine" />
            </AppLayout>
          }
        />


        {/* Knowledge Base */}
        <Route
          path="/success-stories"
          element={
            <AppLayout>
              <GenericPlaceholder title="Success Stories" />
            </AppLayout>
          }
        />

        <Route
          path="/best-practices"
          element={
            <AppLayout>
              <GenericPlaceholder title="Best Practices" />
            </AppLayout>
          }
        />

        <Route
          path="/documents"
          element={
            <AppLayout>
              <DocumentsPage />
            </AppLayout>
          }
        />


        {/* Administration */}
        <Route
          path="/users"
          element={
            <AppLayout>
              <AdminUsersPage />
            </AppLayout>
          }
        />

        <Route
          path="/settings"
          element={
            <AppLayout>
              <GenericPlaceholder title="Settings" />
            </AppLayout>
          }
        />

      </Route>


      {/* ======================================
          404 PAGE
      ====================================== */}

      <Route
        path="*"
        element={<NotFoundPage />}
      />

    </Routes>
  );
};

export default AppRoutes;
