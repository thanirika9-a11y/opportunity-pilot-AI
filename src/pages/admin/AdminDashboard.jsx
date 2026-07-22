import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  CheckCircle, 
  AlertTriangle,
  ArrowUpRight,
  Send,
  ShieldAlert,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { db } from '../../firebase/config';
import { useNavigate } from 'react-router-dom';

const data = [
  { name: 'Jan', applications: 400 },
  { name: 'Feb', applications: 300 },
  { name: 'Mar', applications: 550 },
  { name: 'Apr', applications: 800 },
  { name: 'May', applications: 1200 },
];

const StatCard = ({ title, value, icon: Icon, trend, colorClass, onClick }) => (
  <div 
    onClick={onClick}
    className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 flex items-start cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all"
  >
    <div className={`p-3 rounded-lg ${colorClass} mr-4`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
      {trend && (
        <p className="text-xs text-green-600 flex items-center mt-2 font-medium">
          <ArrowUpRight className="w-3 h-3 mr-1" />
          {trend} from last month
        </p>
      )}
    </div>
  </div>
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeOpps: 0,
    totalApps: 0,
    pendingVerif: 0
  });
  const [recentBroadcasts, setRecentBroadcasts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { collection, getDocs, query, where, limit, orderBy } = await import('firebase/firestore');
        
        // 1. Total Students
        const studentsSnapshot = await getDocs(query(collection(db, 'users'), where('role', '==', 'student')));
        const studentsCount = studentsSnapshot.size;

        // 2. Opportunities (Active & Pending)
        const oppsSnapshot = await getDocs(collection(db, 'opportunities'));
        const allOpps = oppsSnapshot.docs.map(d => d.data());
        const activeCount = allOpps.filter(opp => opp.verificationStatus === 'verified').length;
        const pendingCount = allOpps.filter(opp => !opp.verificationStatus || opp.verificationStatus === 'pending').length;

        // 3. Total Applications
        const appsSnapshot = await getDocs(collection(db, 'applications'));
        const appsCount = appsSnapshot.size;

        // 4. Recent Broadcasts
        const broadcastsQuery = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(2));
        const broadcastsSnapshot = await getDocs(broadcastsQuery);
        const broadcastsList = broadcastsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        setStats({
          totalStudents: studentsCount,
          activeOpps: activeCount,
          totalApps: appsCount,
          pendingVerif: pendingCount
        });
        setRecentBroadcasts(broadcastsList);
      } catch (error) {
        console.error("Error fetching admin dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm">Here's what's happening on OpportunityPilot today.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={loading ? '...' : stats.totalStudents} 
          icon={Users} 
          trend="+12%" 
          colorClass="bg-blue-50 text-blue-600"
          onClick={() => navigate('/admin/students')}
        />
        <StatCard 
          title="Active Opportunities" 
          value={loading ? '...' : stats.activeOpps} 
          icon={Briefcase} 
          trend="+5%" 
          colorClass="bg-violet-50 text-violet-600"
          onClick={() => navigate('/admin/opportunities')}
        />
        <StatCard 
          title="Total Applications" 
          value={loading ? '...' : stats.totalApps} 
          icon={CheckCircle} 
          trend="+24%" 
          colorClass="bg-emerald-50 text-emerald-600"
          onClick={() => navigate('/admin/applications')}
        />
        <StatCard 
          title="Pending Verification" 
          value={loading ? '...' : stats.pendingVerif} 
          icon={AlertTriangle} 
          colorClass="bg-amber-50 text-amber-600"
          onClick={() => navigate('/admin/verification')}
        />
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Applications Overview</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="applications" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions / Recent Activity */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/admin/opportunities/new')}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50 transition-colors text-sm font-medium text-slate-700"
              >
                <span className="flex items-center"><Briefcase className="w-4 h-4 mr-2 text-violet-500"/> Add New Opportunity</span>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>
              <button 
                onClick={() => navigate('/admin/broadcast')}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50 transition-colors text-sm font-medium text-slate-700"
              >
                <span className="flex items-center"><Send className="w-4 h-4 mr-2 text-blue-500"/> Broadcast Message</span>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>
              <button 
                onClick={() => navigate('/admin/verification')}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-amber-300 hover:bg-amber-50 transition-colors text-sm font-medium text-slate-700"
              >
                <span className="flex items-center"><ShieldAlert className="w-4 h-4 mr-2 text-amber-500"/> Review Pending</span>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Broadcasts</h3>
            <div className="space-y-4">
              {loading ? (
                <div className="text-xs text-slate-400">Loading broadcasts...</div>
              ) : recentBroadcasts.length > 0 ? (
                recentBroadcasts.map((br) => (
                  <div key={br.id} className="border-l-2 border-violet-500 pl-4 py-1">
                    <p className="text-sm font-medium text-slate-900 line-clamp-1">{br.title}</p>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{br.message}</p>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      {br.createdAt ? new Date(br.createdAt).toLocaleDateString() : 'Just now'}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-400">No broadcasts sent yet.</div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
