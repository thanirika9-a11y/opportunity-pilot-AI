import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { CheckSquare, ArrowRight, ExternalLink, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

const Applications = () => {
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      if (!currentUser) return;
      try {
        const q = query(collection(db, 'applications'), where('userId', '==', currentUser.uid));
        const snapshot = await getDocs(q);
        
        const apps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Sort by appliedAt date, newest first (since we don't have an index yet, sorting client-side)
        apps.sort((a, b) => {
          if (a.appliedAt && b.appliedAt) {
            return b.appliedAt.toMillis() - a.appliedAt.toMillis();
          }
          return 0;
        });

        setApplications(apps);
      } catch (error) {
        console.error("Error fetching applications", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, [currentUser]);

  const getStatusColor = (status) => {
    switch(status.toLowerCase()) {
      case 'applied': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'in review': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'accepted': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const handleUpdateStatus = async (appId) => {
    const newStatus = window.prompt("Enter new status (Applied, In Review, Accepted, Rejected):");
    if (newStatus) {
      try {
        const { doc, updateDoc } = await import('firebase/firestore');
        await updateDoc(doc(db, 'applications', appId), { status: newStatus });
        setApplications(prev => prev.map(app => app.id === appId ? { ...app, status: newStatus } : app));
      } catch (error) {
        console.error("Error updating status:", error);
        alert("Failed to update status");
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <CheckSquare className="w-6 h-6 mr-2 text-violet-600" />
          My Applications
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Track the status of all opportunities you've applied for.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : applications.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {applications.map((app) => (
              <li key={app.id} className="p-6 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <h3 className="font-semibold text-slate-900 text-lg leading-tight">{app.title}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 font-medium mb-2">{app.organization}</p>
                  <div className="flex items-center text-xs text-slate-500 font-medium">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    Applied on: {app.appliedAt ? new Date(app.appliedAt.toDate()).toLocaleDateString() : 'Unknown date'}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 mt-4 sm:mt-0">
                  <Link 
                    to={`/student/opportunities/${app.opportunityId}`} 
                    className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors"
                  >
                    View Details
                  </Link>
                  <button 
                    onClick={() => handleUpdateStatus(app.id)}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-violet-700 bg-violet-100 hover:bg-violet-200 transition-colors">
                    Update Status
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <CheckSquare className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No applications yet</h3>
          <p className="text-slate-500 mt-1 mb-6">You haven't applied to any opportunities through our platform.</p>
          <Link to="/student/explore" className="inline-flex items-center justify-center h-11 px-6 font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors">
            Start Exploring
          </Link>
        </div>
      )}
    </div>
  );
};

export default Applications;
