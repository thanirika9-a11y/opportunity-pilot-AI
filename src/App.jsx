import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/layout/ProtectedRoute';

import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import Onboarding from './pages/student/Onboarding';

import AdminLayout from './components/layout/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AddOpportunity from './pages/admin/AddOpportunity';
import ManageOpportunities from './pages/admin/ManageOpportunities';
import PendingVerification from './pages/admin/PendingVerification';
import ManageStudents from './pages/admin/ManageStudents';
import ViewApplications from './pages/admin/ViewApplications';
import BroadcastSystem from './pages/admin/BroadcastSystem';
import DetailedAnalytics from './pages/admin/DetailedAnalytics';

import StudentLayout from './components/layout/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import Explore from './pages/student/Explore';
import OpportunityDetails from './pages/student/OpportunityDetails';
import ChatAssistant from './pages/student/ChatAssistant';
import ResumeAnalyzer from './pages/student/ResumeAnalyzer';
import SavedOpportunities from './pages/student/SavedOpportunities';
import Applications from './pages/student/Applications';
import Landing from './pages/public/Landing';
import DeadlineCalendar from './pages/student/DeadlineCalendar';
import Settings from './pages/student/Settings';
import Announcements from './pages/student/Announcements';

// Placeholder Pages
const Unauthorized = () => <div className="p-8">Unauthorized Access</div>;
const NotFound = () => <div className="p-8">404 - Not Found</div>;

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Student Routes */}
        <Route element={<ProtectedRoute allowedRoles={['student']} />}>
          <Route path="/student/onboarding" element={<Onboarding />} />
          <Route element={<StudentLayout />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/explore" element={<Explore />} />
            <Route path="/student/opportunities/:id" element={<OpportunityDetails />} />
            <Route path="/student/saved" element={<SavedOpportunities />} />
            <Route path="/student/applications" element={<Applications />} />
            <Route path="/student/calendar" element={<DeadlineCalendar />} />
            <Route path="/student/resume" element={<ResumeAnalyzer />} />
            <Route path="/student/chat" element={<ChatAssistant />} />
            <Route path="/student/broadcasts" element={<Announcements />} />
            <Route path="/student/settings" element={<Settings />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/opportunities" element={<ManageOpportunities />} />
            <Route path="/admin/opportunities/new" element={<AddOpportunity />} />
            <Route path="/admin/verification" element={<PendingVerification />} />
            <Route path="/admin/students" element={<ManageStudents />} />
            <Route path="/admin/applications" element={<ViewApplications />} />
            <Route path="/admin/broadcast" element={<BroadcastSystem />} />
            <Route path="/admin/analytics" element={<DetailedAnalytics />} />
          </Route>
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

export default App;
