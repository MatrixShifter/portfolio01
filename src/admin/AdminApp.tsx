import React from 'react';
import { AdminAuthProvider, useAdminAuth } from '../contexts/AdminAuthContext';
import { AdminLogin } from './AdminLogin';
import { AdminDashboardShell } from './AdminDashboardShell';
import { LoadingIndicator } from '../components/states/Skeleton';

interface AdminAppProps {
  onExitAdmin: () => void;
}

const AdminGate: React.FC<AdminAppProps> = ({ onExitAdmin }) => {
  const { status } = useAdminAuth();

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b]">
        <LoadingIndicator label="Verifying administrator session" />
      </div>
    );
  }

  if (status !== 'authorized') {
    return <AdminLogin onExitAdmin={onExitAdmin} />;
  }

  return <AdminDashboardShell onExitAdmin={onExitAdmin} />;
};

export const AdminApp: React.FC<AdminAppProps> = ({ onExitAdmin }) => {
  return (
    <AdminAuthProvider>
      <AdminGate onExitAdmin={onExitAdmin} />
    </AdminAuthProvider>
  );
};

export default AdminApp;
