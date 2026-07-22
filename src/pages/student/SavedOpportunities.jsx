import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { Bookmark, MapPin, Clock, ArrowRight, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const SavedOpportunities = () => {
  const { currentUser } = useAuth();
  const [savedOpps, setSavedOpps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      if (!currentUser) return;
      try {
        const q = query(collection(db, 'savedOpportunities'), where('userId', '==', currentUser.uid));
        const snapshot = await getDocs(q);
        
        // We only stored basic info in savedOpportunities collection.
        // For a full implementation, we might join with the 'opportunities' collection,
        // but let's use the cached data we stored during the save action.
        const opps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSavedOpps(opps);
      } catch (error) {
        console.error("Error fetching saved opportunities", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, [currentUser]);

  const removeSaved = async (id) => {
    try {
      await deleteDoc(doc(db, 'savedOpportunities', id));
      setSavedOpps(prev => prev.filter(opp => opp.id !== id));
    } catch (error) {
      console.error("Error removing saved opportunity:", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <Bookmark className="w-6 h-6 mr-2 text-violet-600" />
          Saved Opportunities
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Keep track of the internships, jobs, and hackathons you're interested in.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl"></div>)}
        </div>
      ) : savedOpps.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {savedOpps.map(opp => (
            <div key={opp.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col h-full hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-semibold text-slate-900 leading-tight">{opp.title}</h3>
                  <p className="text-sm text-slate-500">{opp.organization}</p>
                </div>
                <button 
                  onClick={() => removeSaved(opp.id)}
                  className="text-slate-400 hover:text-red-500 transition-colors p-1"
                  title="Remove"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs font-medium text-amber-600">
                  {opp.deadline && `Deadline: ${new Date(opp.deadline).toLocaleDateString()}`}
                </div>
                <Link to={`/student/opportunities/${opp.opportunityId}`} className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center">
                  View Details <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No saved opportunities</h3>
          <p className="text-slate-500 mt-1 mb-6">You haven't bookmarked anything yet.</p>
          <Link to="/student/explore" className="inline-flex items-center justify-center h-11 px-6 font-medium bg-violet-600 text-white rounded-lg hover:bg-violet-700 transition-colors">
            Explore Opportunities
          </Link>
        </div>
      )}
    </div>
  );
};

export default SavedOpportunities;
