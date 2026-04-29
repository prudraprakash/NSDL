import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/Login';
import { ForgotPassword } from '../pages/ForgotPassword';
import { VerifyOtp } from '../pages/VerifyOtp';
import { AdminLayout } from '../components/AdminLayout';
import { DashboardHome } from '../pages/DashboardHome';
import { CreateCbcUser } from '../pages/CreateCbcUser';
import { UserRequest } from '../pages/UserRequest';
import { AuditTrail } from '../pages/AuditTrail';
import { WalletAdjustment } from '../pages/WalletAdjustment';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('nsdl_token');
  return token ? <>{children}</> : <Navigate to="/login" />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        
        {/* Protected Dashboard Route */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<DashboardHome />} />
          <Route path="user-management/create" element={<CreateCbcUser />} />
          <Route path="user-management/request" element={<UserRequest />} />
          <Route path="audit-trail" element={<AuditTrail />} />
          <Route path="wallet-adjustment" element={<WalletAdjustment />} />
        </Route>
      </Routes>
    </Router>
  );
};
