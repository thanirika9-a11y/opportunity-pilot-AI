import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase/config';
import { collection, query, limit, getDocs, orderBy } from 'firebase/firestore';
import { 
  Sparkles, 
  MapPin, 
  Clock, 
  Building, 
  ArrowRight,
  TrendingUp,
  Bookmark
} from 'lucide-react';
import { Button } from '../../components/common/Button';

// Mock data for AI Match Insights card
const aiMatchInsights = {
  score: 92,
  title: "Great Match!",
  description: "Your skills in React and Firebase align perfectly with these opportunities.",
};

const OpportunityCard = ({ opportunity, isMatch = false }) => {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow relative overflow-hidden group">
      {/* Decorative gradient blob on hover */}
      <div className="absolute -right-8 -top-8 w-24 h-24 bg-gradient-to-br from-violet-100 to-indigo-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity blur-xl"></div>
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center overflow-hidden">
            <Building className="w-6 h-6 text-slate-400" />
            {/* If logoUrl exists, use img instead */}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 leading-tight group-hover:text-violet-700 transition-colors">
              {opportunity.title}
            </h3>
            <p className="text-sm text-slate-500">{opportunity.organization}</p>
          </div>
        </div>
        <button className="text-slate-400 hover:text-violet-600 transition-colors">
          <Bookmark className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4 relative z-10">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
          <MapPin className="w-3 h-3 mr-1" />
          {opportunity.location || opportunity.workMode}
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600">
          <Clock className="w-3 h-3 mr-1" />
          {opportunity.category}
        </span>
      </div>

      <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100 relative z-10">
        {isMatch ? (
          <div className="flex items-center">
            <Sparkles className="w-4 h-4 text-emerald-500 mr-1.5" />
            <span className="text-xs font-semibold text-emerald-600">95% Match</span>
          </div>
        ) : (
          <div className="text-xs font-medium text-amber-600">
            Deadline: {new Date(opportunity.deadline).toLocaleDateString()}
          </div>
        )}
        
        <Link to={`/student/opportunities/${opportunity.id}`} className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center">
          View <ArrowRight className="w-4 h-4 ml-1" />
        </Link>
      </div>
    </div>
  );
};

const StudentDashboard = () => {
  const { userProfile } = useAuth();
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'), limit(3));
        const snapshot = await getDocs(q);
        const opps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setRecommended(opps);
      } catch (error) {
        console.error("Error fetching opportunities", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOpportunities();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">
              Let's grab the best opportunities, {userProfile?.fullName.split(' ')[0]}!
            </h1>
            <p className="text-violet-100 max-w-xl text-sm sm:text-base">
              Your AI agent has scanned 1,200+ new listings today and found {recommended.length} matches tailored perfectly to your skills.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center">
              <div className="text-2xl font-bold text-white mb-1">92%</div>
              <div className="text-xs text-violet-200 font-medium uppercase tracking-wider">Profile Match</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content: Recommended Opportunities */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 flex items-center">
              <Sparkles className="w-5 h-5 text-violet-600 mr-2" />
              Recommended for You
            </h2>
            <Link to="/student/explore" className="text-sm font-medium text-violet-600 hover:text-violet-700 flex items-center">
              See all <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2].map(i => <div key={i} className="h-48 bg-slate-100 animate-pulse rounded-2xl"></div>)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {recommended.length > 0 ? (
                recommended.map((opp) => (
                  <OpportunityCard key={opp.id} opportunity={opp} isMatch={true} />
                ))
              ) : (
                <div className="col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center text-slate-500">
                  No recommendations yet. Update your skills or check back later!
                </div>
              )}
            </div>
          )}

          <div className="pt-6">
             <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 text-indigo-600 mr-2" />
              Closing Soon
            </h2>
            {/* Same components, maybe different styling. Reusing card for now. */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 opacity-90">
               {recommended.map((opp) => (
                  <OpportunityCard key={opp.id + '_closing'} opportunity={opp} />
               ))}
            </div>
          </div>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          
          {/* AI Match Insights Widget */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-50 rounded-full blur-xl pointer-events-none"></div>
            
            <h3 className="font-bold text-slate-900 mb-4 relative z-10">AI Match Insights</h3>
            
            <div className="flex items-center mb-6 relative z-10">
              <div className="w-16 h-16 rounded-full border-4 border-emerald-500 flex items-center justify-center text-xl font-bold text-slate-900 shadow-sm mr-4">
                {aiMatchInsights.score}%
              </div>
              <div>
                <h4 className="font-semibold text-slate-900">{aiMatchInsights.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{aiMatchInsights.description}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 mb-4">
              <Button 
                variant="outline" 
                onClick={async () => {
                  const { doc, updateDoc } = await import('firebase/firestore');
                  const { db } = await import('../../firebase/config');
                  try {
                    await updateDoc(doc(db, 'users', userProfile.uid), { role: 'admin' });
                    window.location.reload();
                  } catch (e) {
                    alert('Error promoting: ' + e.message);
                  }
                }}
                className="text-xs bg-violet-100 text-violet-700 hover:bg-violet-200 border-none"
              >
                👑 Make Me Admin
              </Button>
              <Button variant="outline" onClick={() => authService.logout()}>
                Sign Out
              </Button>
            </div>

            <Button className="w-full" variant="outline" size="sm">
              Improve Profile Score
            </Button>
          </div>

          {/* Quick Stats Widget */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Your Activity</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Saved Opportunities</span>
                <span className="font-bold text-slate-900">12</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Applications Sent</span>
                <span className="font-bold text-slate-900">4</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium text-slate-600">Upcoming Deadlines</span>
                <span className="font-bold text-amber-600">2</span>
              </div>
            </div>
          </div>
          
          {/* Chatbot CTA */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-lg p-6 text-white text-center">
            <Sparkles className="w-8 h-8 mx-auto text-violet-400 mb-3" />
            <h3 className="font-bold mb-2">Need help finding the right path?</h3>
            <p className="text-sm text-slate-400 mb-4">Ask our AI assistant to filter opportunities and review your resume.</p>
            <Link to="/student/chat" className="inline-flex items-center justify-center px-4 py-2 bg-white text-slate-900 rounded-lg text-sm font-bold hover:bg-slate-100 transition-colors w-full">
              Chat with AI Assistant
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
