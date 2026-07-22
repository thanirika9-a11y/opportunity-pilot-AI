import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { Calendar as CalendarIcon, Clock, ArrowRight, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const DeadlineCalendar = () => {
  const { currentUser } = useAuth();
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDeadlines = async () => {
      if (!currentUser) return;
      try {
        // Fetch saved opportunities to get their deadlines
        const q = query(collection(db, 'savedOpportunities'), where('userId', '==', currentUser.uid));
        const snapshot = await getDocs(q);
        
        const opps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Filter out those without deadlines and sort by deadline ascending
        const upcoming = opps
          .filter(opp => opp.deadline)
          .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
          
        setDeadlines(upcoming);
      } catch (error) {
        console.error("Error fetching deadlines", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDeadlines();
  }, [currentUser]);

  const isUrgent = (deadlineString) => {
    const days = (new Date(deadlineString) - new Date()) / (1000 * 60 * 60 * 24);
    return days <= 3 && days >= 0;
  };

  const isOverdue = (deadlineString) => {
    return new Date(deadlineString) < new Date();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <CalendarIcon className="w-6 h-6 mr-2 text-violet-600" />
          Deadline Calendar
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Never miss an application deadline for your saved opportunities.
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map(i => <div key={i} className="h-24 bg-slate-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : deadlines.length > 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="space-y-4">
            {deadlines.map((opp) => (
              <div 
                key={opp.id} 
                className={`p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isOverdue(opp.deadline) 
                    ? 'bg-slate-50 border-slate-200 opacity-60' 
                    : isUrgent(opp.deadline)
                      ? 'bg-red-50 border-red-200'
                      : 'bg-white border-slate-200 hover:border-violet-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center flex-shrink-0 ${
                    isOverdue(opp.deadline) ? 'bg-slate-200 text-slate-500' :
                    isUrgent(opp.deadline) ? 'bg-red-100 text-red-600' : 'bg-violet-100 text-violet-600'
                  }`}>
                    <span className="text-xs font-bold uppercase">{new Date(opp.deadline).toLocaleString('default', { month: 'short' })}</span>
                    <span className="text-lg font-extrabold leading-none">{new Date(opp.deadline).getDate()}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg leading-tight">{opp.title}</h3>
                    <p className="text-sm text-slate-600 font-medium mb-1">{opp.organization}</p>
                    {isUrgent(opp.deadline) && !isOverdue(opp.deadline) && (
                      <span className="inline-flex items-center text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded">
                        <Clock className="w-3 h-3 mr-1" /> Closing Soon
                      </span>
                    )}
                    {isOverdue(opp.deadline) && (
                      <span className="inline-flex items-center text-xs font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded">
                        Expired
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Link 
                    to={`/student/opportunities/${opp.opportunityId}`} 
                    className="inline-flex items-center px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 transition-colors w-full justify-center sm:w-auto"
                  >
                    View Opportunity <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No upcoming deadlines</h3>
          <p className="text-slate-500 mt-1 mb-6">Save opportunities to track their deadlines here.</p>
          <Link to="/student/explore" className="inline-flex items-center justify-center h-11 px-6 font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors">
            Explore Opportunities
          </Link>
        </div>
      )}
      
      {/* Sync Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start">
          <AlertCircle className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-slate-900">Sync to Google Calendar</h4>
            <p className="text-sm text-slate-600 mt-1">Export your tracked deadlines to your personal calendar.</p>
          </div>
        </div>
        <button 
          onClick={() => alert("Google Calendar Sync is coming soon!")}
          className="px-4 py-2 bg-white text-blue-700 text-sm font-medium border border-blue-200 rounded-lg shadow-sm hover:bg-blue-50 transition-colors w-full sm:w-auto whitespace-nowrap">
          Connect Google Account
        </button>
      </div>

    </div>
  );
};

export default DeadlineCalendar;
