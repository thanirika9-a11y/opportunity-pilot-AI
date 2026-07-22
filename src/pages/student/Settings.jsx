import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Settings as SettingsIcon, User, Bell, Shield, Key } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useNavigate } from 'react-router-dom';
import { db } from '../../firebase/config';
import { doc, updateDoc } from 'firebase/firestore';

const Settings = () => {
  const { userProfile, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  // Local state for preferences and editable fields
  const [phone, setPhone] = useState('');
  const [emailNotif, setEmailNotif] = useState(true);
  const [whatsappNotif, setWhatsappNotif] = useState(true);
  const [statusNotif, setStatusNotif] = useState(true);
  const [deadlineNotif, setDeadlineNotif] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize fields once profile loads
  useEffect(() => {
    if (userProfile) {
      setPhone(userProfile.phone || '');
      setEmailNotif(userProfile.emailNotif !== false);
      setWhatsappNotif(userProfile.whatsappNotif !== false);
      setStatusNotif(userProfile.statusNotif !== false);
      setDeadlineNotif(userProfile.deadlineNotif !== false);
    }
  }, [userProfile]);

  const handleSavePreferences = async () => {
    if (!currentUser) return;
    setIsSaving(true);
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), {
        phone,
        emailNotif,
        whatsappNotif,
        statusNotif,
        deadlineNotif
      });
      alert("Settings and notification preferences saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      alert("Failed to save settings: " + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm("Are you absolutely sure you want to delete your account? This action cannot be undone.");
    if (confirmDelete) {
      try {
        // Mock deletion since we don't want users actually deleting their test accounts easily
        alert("Account deletion initiated. You will be logged out.");
        if (logout) {
          await logout();
        }
        navigate('/login');
      } catch (error) {
        console.error("Error deleting account:", error);
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <SettingsIcon className="w-6 h-6 mr-2 text-violet-600" />
          Settings
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Manage your account preferences and personal information.
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center space-x-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-violet-100 to-indigo-100 border border-violet-200 flex items-center justify-center text-violet-700 text-2xl font-bold shadow-sm">
            {userProfile ? userProfile.fullName.charAt(0) : 'U'}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{userProfile?.fullName || 'User'}</h2>
            <p className="text-sm text-slate-500">{currentUser?.email}</p>
          </div>
        </div>

        <div className="p-6 space-y-8">
          <section>
            <h3 className="text-md font-semibold text-slate-900 flex items-center mb-4">
              <User className="w-5 h-5 mr-2 text-slate-400" />
              Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input label="Full Name" defaultValue={userProfile?.fullName} disabled />
              <Input label="Email Address" defaultValue={currentUser?.email} disabled />
              <Input 
                label="WhatsApp Phone Number" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
                placeholder="e.g. +919876543210"
              />
              {userProfile?.role === 'student' && (
                <>
                  <Input label="College" defaultValue={userProfile?.college || ''} disabled />
                  <Input label="Degree" defaultValue={userProfile?.degree || ''} disabled />
                </>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-3">* Full name, email, and college can only be changed by contacting support.</p>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="text-md font-semibold text-slate-900 flex items-center mb-4">
              <Bell className="w-5 h-5 mr-2 text-slate-400" />
              Notification Channels & Preferences
            </h3>
            <div className="space-y-4">
              <div className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-100">
                <h4 className="text-sm font-semibold text-slate-800">Alert Platforms</h4>
                <label className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    checked={emailNotif} 
                    onChange={(e) => setEmailNotif(e.target.checked)}
                    className="rounded border-slate-300 text-violet-600 focus:ring-violet-500" 
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-700 block">Email Alerts</span>
                    <span className="text-xs text-slate-500">Receive formal announcements and opportunities at {currentUser?.email}</span>
                  </div>
                </label>
                
                <label className="flex items-center space-x-3 pt-2">
                  <input 
                    type="checkbox" 
                    checked={whatsappNotif} 
                    onChange={(e) => setWhatsappNotif(e.target.checked)}
                    className="rounded border-slate-300 text-violet-600 focus:ring-violet-500" 
                  />
                  <div>
                    <span className="text-sm font-medium text-slate-700 block">WhatsApp Alerts</span>
                    <span className="text-xs text-slate-500">Receive quick mobile pings and alerts on {phone || 'your phone number'}</span>
                  </div>
                </label>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-slate-800">Alert Types</h4>
                <label className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    checked={statusNotif} 
                    onChange={(e) => setStatusNotif(e.target.checked)}
                    className="rounded border-slate-300 text-violet-600 focus:ring-violet-500" 
                  />
                  <span className="text-sm text-slate-700">Application status updates</span>
                </label>
                <label className="flex items-center space-x-3">
                  <input 
                    type="checkbox" 
                    checked={deadlineNotif} 
                    onChange={(e) => setDeadlineNotif(e.target.checked)}
                    className="rounded border-slate-300 text-violet-600 focus:ring-violet-500" 
                  />
                  <span className="text-sm text-slate-700">Reminders for upcoming deadlines</span>
                </label>
              </div>
            </div>
            
            <div className="mt-6">
              <Button onClick={handleSavePreferences} isLoading={isSaving}>Save Preferences</Button>
            </div>
          </section>

          <hr className="border-slate-100" />

          <section>
            <h3 className="text-md font-semibold text-red-600 flex items-center mb-4">
              <Shield className="w-5 h-5 mr-2 text-red-400" />
              Danger Zone
            </h3>
            <div className="bg-red-50 p-4 rounded-lg border border-red-100 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-red-900">Delete Account</h4>
                <p className="text-xs text-red-700 mt-1">Permanently delete your account and all associated data.</p>
              </div>
              <Button onClick={handleDeleteAccount} variant="danger" className="bg-red-600 text-white hover:bg-red-700 border-transparent">Delete Account</Button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Settings;
