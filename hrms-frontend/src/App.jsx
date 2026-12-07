import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import HrmsLayout from './layouts/HrmsLayout';
import Login from './pages/Login';
import HRModule from './pages/HRModule';
import EmployeePortal from './pages/EmployeePortal';
import { isHrUser } from './auth';

const hasToken = () => !!localStorage.getItem('token');

// HR dashboard: HR roles only. Signed-in employees are sent to their self service.
const RequireHr = ({ children }) =>
  !hasToken() ? <Navigate to="/login" replace /> : isHrUser() ? children : <Navigate to="/ess" replace />;

// Self service: any signed-in employee.
const RequireEmployee = ({ children }) =>
  hasToken() ? children : <Navigate to="/ess/login" replace />;

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login mode="hr" />} />
        <Route path="/ess/login" element={<Login mode="ess" />} />
        <Route element={<HrmsLayout />}>
          <Route index element={<RequireHr><HRModule /></RequireHr>} />
          <Route path="/ess" element={<RequireEmployee><EmployeePortal /></RequireEmployee>} />
          {/* Old EDI paths, so bookmarks keep working */}
          <Route path="/hr-module" element={<Navigate to="/" replace />} />
          <Route path="/employee-portal" element={<Navigate to="/ess" replace />} />
          {/* Payroll settings live in the HR Dashboard sidebar (Settings) */}
          <Route path="/payroll-settings" element={<Navigate to="/" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
