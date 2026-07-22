import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { db } from '../../firebase/config';
import { doc, getDoc, setDoc, deleteDoc, collection, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { 
  Building, MapPin, Clock, Calendar, CheckCircle, AlertTriangle, 
  Sparkles, ExternalLink, Bookmark, Share2, ArrowLeft, Loader2
} from 'lucide-react';
import { Button } from '../../components/common/Button';

const OpportunityDetails = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const docRef = doc(db, 'opportunities', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setOpportunity({ id: docSnap.id, ...docSnap.data() });
          
          // Check if saved
          if (currentUser) {
            const savedRef = doc(db, 'savedOpportunities', `${currentUser.uid}_${id}`);
            const savedSnap = await getDoc(savedRef);
            setIsSaved(savedSnap.exists());
          }
        } else {
          // Handle 404
          navigate('/student/explore');
        }
      } catch (error) {
        console.error("Error fetching details", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, currentUser, navigate]);

  const toggleSave = async () => {
    if (!currentUser || !opportunity) return;
    setIsSaving(true);
    const savedId = `${currentUser.uid}_${id}`;
    const savedRef = doc(db, 'savedOpportunities', savedId);

    try {
      if (isSaved) {
        await deleteDoc(savedRef);
        setIsSaved(false);
      } else {
        await setDoc(savedRef, {
          userId: currentUser.uid,
          opportunityId: id,
          savedAt: serverTimestamp(),
          title: opportunity.title,
          organization: opportunity.organization,
          deadline: opportunity.deadline
        });
        setIsSaved(true);
      }
    } catch (error) {
      console.error("Error toggling save:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const markApplied = async () => {
    // Open application URL in new tab, then save as applied
    window.open(opportunity.applicationURL || '#', '_blank');
    
    if (currentUser) {
      const appId = `${currentUser.uid}_${id}`;
      await setDoc(doc(db, 'applications', appId), {
        userId: currentUser.uid,
        opportunityId: id,
        status: 'Applied',
        appliedAt: serverTimestamp(),
        title: opportunity.title,
        organization: opportunity.organization
      });
      navigate('/student/applications');
    }
  };

  if (loading) {
    return <div className="flex h-[80vh] items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-violet-600" /></div>;
  }

  if (!opportunity) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <Link to="/student/explore" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Explore
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Details Column */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-20 h-20 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Building className="w-10 h-10 text-slate-400" />
              </div>
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 leading-tight mb-1">{opportunity.title}</h1>
                    <p className="text-lg text-slate-600 font-medium">{opportunity.organization}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant={isSaved ? "outline" : "secondary"} size="icon" onClick={toggleSave} isLoading={isSaving}>
                      <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-violet-600 text-violet-600' : ''}`} />
                    </Button>
                    <Button variant="secondary" size="icon">
                      <Share2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mt-6">
                  <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700">
                    <MapPin className="w-4 h-4 mr-1.5 text-slate-500" />
                    {opportunity.location || 'Remote'}
                  </span>
                  <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700">
                    <Clock className="w-4 h-4 mr-1.5 text-slate-500" />
                    {opportunity.workMode || 'Full-time'}
                  </span>
                  <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-slate-100 text-slate-700">
                    <Calendar className="w-4 h-4 mr-1.5 text-slate-500" />
                    Deadline: {new Date(opportunity.deadline).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Description Content */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8 space-y-8">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-4">About this Opportunity</h2>
              <div className="prose prose-slate max-w-none text-sm whitespace-pre-line">
                {opportunity.description}
              </div>
            </div>
            
            {/* Added for structural completeness */}
            <div className="pt-6 border-t border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Stipend / Salary</h2>
              <p className="text-slate-700 font-medium text-lg">{opportunity.stipendOrSalary || 'Unpaid'}</p>
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          
          {/* Action Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-24">
            <h3 className="font-bold text-slate-900 mb-4">Ready to apply?</h3>
            <div className="space-y-3">
              <Button className="w-full" onClick={markApplied} rightIcon={<ExternalLink className="w-4 h-4" />}>
                Apply Now
              </Button>
              <Button className="w-full" variant={isSaved ? "outline" : "secondary"} onClick={toggleSave} isLoading={isSaving}>
                {isSaved ? 'Saved to Bookmarks' : 'Save for Later'}
              </Button>
            </div>
            
            {opportunity.verificationStatus === 'verified' ? (
              <div className="mt-6 flex items-start text-xs text-emerald-600 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                <CheckCircle className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>This opportunity is verified by OpportunityPilot AI.</span>
              </div>
            ) : (
              <div className="mt-6 flex items-start text-xs text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                <AlertTriangle className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>This opportunity has not been verified yet. Proceed with caution.</span>
              </div>
            )}
          </div>

          {/* AI Match Insights */}
          <div className="bg-slate-900 rounded-2xl shadow-lg border border-slate-800 p-6 text-white relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-32 h-32 bg-violet-600 rounded-full mix-blend-screen filter blur-3xl opacity-50"></div>
            
            <h3 className="font-bold text-white mb-6 flex items-center relative z-10">
              <Sparkles className="w-5 h-5 mr-2 text-violet-400" />
              AI Match Insights
            </h3>
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-center">
                <div className="w-16 h-16 rounded-full border-[3px] border-emerald-400 flex items-center justify-center text-xl font-bold text-white shadow-[0_0_15px_rgba(52,211,153,0.3)] mr-4">
                  92%
                </div>
                <div>
                  <h4 className="font-semibold text-white">Highly Recommended</h4>
                  <p className="text-xs text-slate-300 mt-1">Based on your profile</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Strengths</p>
                <ul className="space-y-1.5">
                  <li className="flex items-start text-sm text-slate-200">
                    <CheckCircle className="w-4 h-4 mr-2 text-emerald-400 flex-shrink-0 mt-0.5" />
                    Matches your skill in React
                  </li>
                  <li className="flex items-start text-sm text-slate-200">
                    <CheckCircle className="w-4 h-4 mr-2 text-emerald-400 flex-shrink-0 mt-0.5" />
                    Aligns with your location preference
                  </li>
                </ul>
              </div>
              
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Missing Skills</p>
                <ul className="space-y-1.5">
                  <li className="flex items-start text-sm text-slate-200">
                    <div className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5 flex items-center justify-center"><div className="w-1.5 h-1.5 bg-amber-400 rounded-full"></div></div>
                    Docker (Recommended)
                  </li>
                </ul>
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default OpportunityDetails;
