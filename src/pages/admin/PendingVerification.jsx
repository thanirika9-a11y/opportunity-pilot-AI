import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { ShieldAlert, CheckCircle, XCircle, ExternalLink, AlertTriangle } from 'lucide-react';

const PendingVerification = () => {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'opportunities'));
        const allOpps = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const pendingOpps = allOpps.filter(opp => !opp.verificationStatus || opp.verificationStatus === 'pending');
        setPending(pendingOpps);
      } catch (error) {
        console.error("Error fetching pending", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPending();
  }, []);

  const handleAction = async (id, status) => {
    try {
      await updateDoc(doc(db, 'opportunities', id), {
        verificationStatus: status
      });
      setPending(prev => prev.filter(opp => opp.id !== id));
    } catch (error) {
      console.error("Error updating status", error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <ShieldAlert className="w-6 h-6 mr-2 text-amber-500" />
          Pending Verification
        </h1>
        <p className="text-slate-500 text-sm mt-1">Review opportunities flagged for manual verification by the AI.</p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">Loading...</div>
      ) : pending.length > 0 ? (
        <div className="space-y-4">
          {pending.map(opp => (
            <div key={opp.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col md:flex-row gap-6">
              <div className="flex-1 space-y-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-lg leading-tight">{opp.title}</h3>
                  <p className="text-slate-600 font-medium">{opp.organization}</p>
                </div>
                
                <div className="bg-amber-50 rounded-lg p-4 border border-amber-100 flex items-start">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-amber-800">AI Flag: Potential Scam</h4>
                    <ul className="mt-1 space-y-1">
                      <li className="text-xs text-amber-700">• Application URL uses a link shortener</li>
                      <li className="text-xs text-amber-700">• Stipend details are unusually vague</li>
                    </ul>
                  </div>
                </div>
                
                <div className="text-sm text-slate-600">
                  <a href={opp.applicationURL} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center">
                    Check URL <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </div>
              </div>

              <div className="md:w-48 flex flex-col justify-center space-y-3 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6">
                <button 
                  onClick={() => handleAction(opp.id, 'verified')}
                  className="w-full flex items-center justify-center px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg font-medium transition-colors"
                >
                  <CheckCircle className="w-4 h-4 mr-2" /> Approve
                </button>
                <button 
                  onClick={() => handleAction(opp.id, 'rejected')}
                  className="w-full flex items-center justify-center px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-lg font-medium transition-colors"
                >
                  <XCircle className="w-4 h-4 mr-2" /> Reject & Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <ShieldAlert className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">All caught up!</h3>
          <p className="text-slate-500 mt-1 mb-6">There are no opportunities pending manual verification.</p>
        </div>
      )}
    </div>
  );
};

export default PendingVerification;
