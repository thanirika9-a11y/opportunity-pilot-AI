import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

const ProtectedRoute = ({ allowedRoles }) => {
  const { currentUser, userProfile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  // Not logged in
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Profile not loaded yet (but user is authenticated)
  if (!userProfile) {
    // If they are authenticated but have no profile in Firestore yet,
    // they are likely in the middle of signup/onboarding.
    // Let them access the onboarding page, otherwise redirect to onboarding.
    if (location.pathname === '/student/onboarding') {
      return <Outlet />;
    }
    return <Navigate to="/student/onboarding" replace />;
  }

  // Check role & redirect instead of throwing an ugly error
  if (userProfile && allowedRoles && !allowedRoles.includes(userProfile.role)) {
    if (userProfile.role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else {
      // If it's a student (or they completed onboarding, otherwise send to onboarding)
      if (userProfile.profileCompletion === 100) {
        return <Navigate to="/student/dashboard" replace />;
      } else {
        return <Navigate to="/student/onboarding" replace />;
      }
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
