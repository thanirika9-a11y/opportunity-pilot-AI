import React, { useState } from 'react';
import { FileText, Search, Filter, Eye, Download, CheckCircle, XCircle, Check, X } from 'lucide-react';
import { Input } from '../../components/common/Input';

const mockApps = [
  { id: 'APP001', student: 'Alex Johnson', opp: 'Frontend Engineering Intern', org: 'Google', date: '2026-07-20', status: 'In Review', score: 92 },
  { id: 'APP002', student: 'Sarah Williams', opp: 'Data Science Fellowship', org: 'OpenAI', date: '2026-07-19', status: 'Applied', score: 85 },
  { id: 'APP003', student: 'Michael Chen', opp: 'SIH 2026', org: 'Gov of India', date: '2026-07-18', status: 'Accepted', score: 98 },
];

const ViewApplications = () => {
  const [apps, setApps] = useState(mockApps);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedApp, setSelectedApp] = useState(null); // State for the active modal

  const handleExportCSV = () => {
    const headers = ['App ID', 'Student', 'Opportunity', 'Organization', 'Applied Date', 'AI Score', 'Status'];
    const rows = apps.map(app => [app.id, app.student, app.opp, app.org, app.date, app.score, app.status]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "platform_applications.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUpdateStatus = (id, newStatus) => {
    setApps(prev => prev.map(app => app.id === id ? { ...app, status: newStatus } : app));
    if (selectedApp && selectedApp.id === id) {
      setSelectedApp(prev => ({ ...prev, status: newStatus }));
    }
  };

  const handleCycleFilter = () => {
    const filters = ['All', 'Applied', 'In Review', 'Accepted', 'Rejected'];
    const nextIndex = (filters.indexOf(statusFilter) + 1) % filters.length;
    setStatusFilter(filters[nextIndex]);
  };

  const filteredApps = apps.filter(app => {
    const matchesSearch = app.student.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.opp.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center">
          <FileText className="w-6 h-6 mr-2 text-violet-600" />
          Platform Applications
        </h1>
        <p className="text-slate-500 text-sm mt-1">Monitor all student applications processed through the platform.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row gap-4 items-center">
          <Input 
            placeholder="Search by student, ID, or role..." 
            leftIcon={<Search className="w-5 h-5" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:max-w-md bg-white mb-0"
          />
          <button 
            onClick={handleCycleFilter}
            className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 flex items-center hover:bg-slate-50 transition-colors"
          >
            <Filter className="w-4 h-4 mr-2" /> Filter: {statusFilter}
          </button>
          <button 
            onClick={handleExportCSV}
            className="px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 flex items-center hover:bg-slate-50 ml-auto transition-colors"
          >
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-medium">App ID</th>
                <th className="px-6 py-4 font-medium">Student & Opportunity</th>
                <th className="px-6 py-4 font-medium">Applied Date</th>
                <th className="px-6 py-4 font-medium">AI Score</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredApps.map(app => (
                <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900">{app.id}</td>
                  <td className="px-6 py-4">
                    <div className="font-semibold text-slate-900">{app.student}</div>
                    <div className="text-xs text-slate-500">{app.opp} @ {app.org}</div>
                  </td>
                  <td className="px-6 py-4">{new Date(app.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200">
                      {app.score}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-semibold ${
                      app.status === 'Accepted' ? 'bg-emerald-100 text-emerald-700' :
                      app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                      app.status === 'In Review' ? 'bg-amber-100 text-amber-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                    <button 
                      onClick={() => setSelectedApp(app)}
                      className="text-violet-600 hover:text-violet-800 font-medium text-sm flex items-center px-2 py-1.5 rounded hover:bg-violet-50 transition-colors"
                    >
                      <Eye className="w-4 h-4 mr-1" /> View Resume
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(app.id, 'Accepted')}
                      title="Accept Application"
                      className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded transition-colors"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleUpdateStatus(app.id, 'Rejected')}
                      title="Reject Application"
                      className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredApps.length === 0 && (
          <div className="p-8 text-center text-slate-500 bg-white">
            No applications match your search or filter criteria.
          </div>
        )}
      </div>

      {/* Resume Viewer Modal */}
      {selectedApp && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-slate-950 p-6 text-white flex justify-between items-center relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-violet-600 opacity-20 rounded-full blur-2xl"></div>
              <div className="relative z-10">
                <h3 className="text-lg font-bold">Resume Profile</h3>
                <p className="text-xs text-slate-400 mt-1">Application ID: {selectedApp.id}</p>
              </div>
              <button 
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-white transition-colors relative z-10 text-xl font-bold p-1 hover:bg-white/10 rounded-lg leading-none"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h4 className="text-xl font-bold text-slate-900">{selectedApp.student}</h4>
                  <p className="text-sm text-slate-500">{selectedApp.student.toLowerCase().replace(' ', '')}@example.com</p>
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">AI Score</span>
                  <span className="text-2xl font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-xl mt-1">
                    {selectedApp.score}%
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Applied For</h5>
                  <p className="text-sm font-semibold text-slate-800">{selectedApp.opp}</p>
                  <p className="text-xs text-slate-500">{selectedApp.org} • Applied: {new Date(selectedApp.date).toLocaleDateString()}</p>
                </div>

                <hr className="border-slate-100" />

                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Education</h5>
                  <p className="text-sm font-medium text-slate-800">B.Tech Computer Science & Engineering</p>
                  <p className="text-xs text-slate-500">CGPA: 9.2/10.0</p>
                </div>

                <hr className="border-slate-100" />

                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Skills</h5>
                  <div className="flex flex-wrap gap-1.5">
                    {['React', 'Node.js', 'JavaScript', 'Firebase', 'CSS', 'TailwindCSS', 'Git'].map(s => (
                      <span key={s} className="px-2.5 py-1 bg-slate-100 text-slate-600 rounded text-xs font-medium">{s}</span>
                    ))}
                  </div>
                </div>

                <hr className="border-slate-100" />

                <div>
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Experience Highlights</h5>
                  <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
                    <li>Developed responsive front-end dashboard using React and TailwindCSS.</li>
                    <li>Won 1st place in regional buildathon for an AI project model.</li>
                    <li>Integrated real-time database functions using Firebase Auth & Firestore.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-between gap-4">
              <span className="text-xs text-slate-400 self-center">Current Status: <strong className="text-slate-700">{selectedApp.status}</strong></span>
              <div className="flex gap-2">
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, 'Rejected')}
                  className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors"
                >
                  Reject
                </button>
                <button
                  onClick={() => handleUpdateStatus(selectedApp.id, 'Accepted')}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                >
                  Accept Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewApplications;
