import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, getDocs, deleteDoc, doc, orderBy, updateDoc } from 'firebase/firestore';
import { Briefcase, Edit, Trash2, Plus, Search, MapPin, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

const ManageOpportunities = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchOpps = async () => {
      try {
        const q = query(collection(db, 'opportunities'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        setOpportunities(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Error fetching opportunities", error);
      } finally {
        setLoading(false);
      }
    };
    fetchOpps();
  }, []);

  const toggleVerification = async (oppId, currentStatus) => {
    const newStatus = currentStatus === 'verified' ? 'pending' : 'verified';
    try {
      await updateDoc(doc(db, 'opportunities', oppId), {
        verificationStatus: newStatus
      });
      setOpportunities(prev => prev.map(o => o.id === oppId ? { ...o, verificationStatus: newStatus } : o));
    } catch (error) {
      console.error("Error toggling verification status:", error);
      alert("Failed to update status: " + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this opportunity?")) {
      try {
        await deleteDoc(doc(db, 'opportunities', id));
        setOpportunities(prev => prev.filter(opp => opp.id !== id));
      } catch (error) {
        console.error("Error deleting", error);
      }
    }
  };

  const filtered = opportunities.filter(opp => 
    opp.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    opp.organization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <Briefcase className="w-6 h-6 mr-2 text-violet-600" />
            Manage Opportunities
          </h1>
          <p className="text-slate-500 text-sm mt-1">View, edit, or remove published opportunities.</p>
        </div>
        <Link to="/admin/opportunities/new">
          <Button leftIcon={<Plus className="w-4 h-4" />}>Add New</Button>
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50">
          <Input 
            placeholder="Search opportunities..." 
            leftIcon={<Search className="w-5 h-5" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md bg-white"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500">Loading opportunities...</div>
        ) : filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Opportunity</th>
                  <th className="px-6 py-4 font-medium">Category</th>
                  <th className="px-6 py-4 font-medium">Stats</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(opp => (
                  <tr key={opp.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{opp.title}</div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center">
                        <MapPin className="w-3 h-3 mr-1" /> {opp.organization} • {opp.location}
                      </div>
                    </td>
                    <td className="px-6 py-4 capitalize">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                        {opp.category}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-xs text-slate-500">
                        <div>Views: <span className="font-medium text-slate-700">{opp.viewCount || 0}</span></div>
                        <div>Apps: <span className="font-medium text-slate-700">{opp.applicationCount || 0}</span></div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => toggleVerification(opp.id, opp.verificationStatus || 'pending')}
                        title="Click to toggle verification status"
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer border transition-all ${
                          opp.verificationStatus === 'verified' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                            : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {opp.verificationStatus === 'verified' ? (
                          <CheckCircle className="w-3 h-3 mr-1 text-emerald-600" />
                        ) : (
                          <AlertCircle className="w-3 h-3 mr-1 text-amber-600" />
                        )}
                        {opp.verificationStatus || 'pending'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(opp.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500">
            No opportunities found.
          </div>
        )}
      </div>
      
    </div>
  );
};

export default ManageOpportunities;
