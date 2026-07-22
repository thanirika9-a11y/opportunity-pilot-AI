import React from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, TrendingUp, Users, Target } from 'lucide-react';

const mockActivity = [
  { name: 'Mon', logins: 400, applications: 240 },
  { name: 'Tue', logins: 300, applications: 139 },
  { name: 'Wed', logins: 200, applications: 980 },
  { name: 'Thu', logins: 278, applications: 390 },
  { name: 'Fri', logins: 189, applications: 480 },
  { name: 'Sat', logins: 239, applications: 380 },
  { name: 'Sun', logins: 349, applications: 430 },
];

const mockCategoryData = [
  { name: 'Internships', value: 400 },
  { name: 'Jobs', value: 300 },
  { name: 'Hackathons', value: 300 },
  { name: 'Research', value: 200 },
];

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'];

const DetailedAnalytics = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <BarChart3 className="w-6 h-6 mr-2 text-violet-600" />
          Platform Analytics
        </h1>
        <p className="text-slate-500 text-sm mt-1">Deep dive into user engagement, application trends, and platform growth.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-slate-500">Weekly Active Users</h3>
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600"><Users className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">4,289</div>
          <div className="text-xs font-medium text-emerald-600 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1" /> +14.5% vs last week
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-slate-500">Avg. AI Match Score</h3>
            <div className="w-10 h-10 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600"><Target className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-slate-900 mb-1">82%</div>
          <div className="text-xs font-medium text-emerald-600 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1" /> +2.1% improvement
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Engagement Trend */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-bold text-slate-900 mb-6">User Engagement (7 Days)</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockActivity} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="logins" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} name="User Logins" />
                <Line type="monotone" dataKey="applications" stroke="#10b981" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} name="Applications Sent" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Distribution */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-bold text-slate-900 mb-6">Opportunities by Category</h3>
          <div className="h-72 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={mockCategoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {mockCategoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Legend */}
            <div className="absolute top-1/2 right-4 transform -translate-y-1/2 space-y-3">
              {mockCategoryData.map((entry, index) => (
                <div key={entry.name} className="flex items-center">
                  <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-sm font-medium text-slate-600">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DetailedAnalytics;
