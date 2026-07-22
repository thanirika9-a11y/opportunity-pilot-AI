import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { Megaphone, MessageSquare, Mail, Calendar, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'whatsapp', 'email'
  const { userProfile } = useAuth();

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const data = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(ann => ann.targetAudience === 'all' || ann.targetAudience === userProfile?.uid);
        setAnnouncements(data);
      } catch (error) {
        console.error("Error fetching announcements:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, [userProfile]);

  const filteredAnnouncements = announcements.filter(ann => {
    if (activeTab === 'all') return true;
    return ann.platform && ann.platform.includes(activeTab);
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <Megaphone className="w-6 h-6 mr-2 text-violet-600 animate-bounce" />
            Broadcast Messages
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Important announcements and notifications sent to you by the platform administrators.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'all'
              ? 'border-violet-600 text-violet-600'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          All Messages ({announcements.length})
        </button>
        <button
          onClick={() => setActiveTab('whatsapp')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors flex items-center ${
            activeTab === 'whatsapp'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          WhatsApp ({announcements.filter(a => a.platform && a.platform.includes('whatsapp')).length})
        </button>
        <button
          onClick={() => setActiveTab('email')}
          className={`px-6 py-3 text-sm font-semibold border-b-2 transition-colors flex items-center ${
            activeTab === 'email'
              ? 'border-blue-600 text-blue-600'
              : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
          }`}
        >
          <Mail className="w-4 h-4 mr-2" />
          Email ({announcements.filter(a => a.platform && a.platform.includes('email')).length})
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-slate-100 animate-pulse rounded-2xl"></div>
          ))}
        </div>
      ) : filteredAnnouncements.length > 0 ? (
        <div className="space-y-4">
          {filteredAnnouncements.map((ann) => (
            <div 
              key={ann.id} 
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow relative overflow-hidden group"
            >
              {/* Channel badge */}
              <div className="absolute right-6 top-6 flex items-center space-x-2">
                {ann.targetAudience === 'all' ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-700 uppercase">
                    Global Broadcast
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700 uppercase animate-pulse">
                    Personal Alert
                  </span>
                )}
                {ann.platform && ann.platform.includes('whatsapp') && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700 uppercase">
                    <MessageSquare className="w-3 h-3 mr-1" /> WhatsApp
                  </span>
                )}
                {ann.platform && ann.platform.includes('email') && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 uppercase">
                    <Mail className="w-3 h-3 mr-1" /> Email
                  </span>
                )}
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center text-violet-600 flex-shrink-0">
                  <Bell className="w-5 h-5" />
                </div>
                
                <div className="space-y-2 max-w-[80%]">
                  <h3 className="font-bold text-slate-900 text-lg leading-tight group-hover:text-violet-700 transition-colors">
                    {ann.title || "Platform Announcement"}
                  </h3>
                  
                  <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                    {ann.message}
                  </p>

                  <div className="flex items-center text-xs text-slate-400 gap-4 pt-2">
                    <span className="flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-1" />
                      {ann.createdAt ? new Date(ann.createdAt).toLocaleString() : 'Just now'}
                    </span>
                    <span className="bg-slate-100 px-2.5 py-0.5 rounded text-slate-500 text-[10px] font-semibold uppercase">
                      Channel: {ann.platform ? ann.platform.join(', ') : 'In-App'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900">No announcements yet</h3>
          <p className="text-slate-500 mt-1">Announcements sent by platform admins will appear here.</p>
        </div>
      )}

    </div>
  );
};

export default Announcements;
