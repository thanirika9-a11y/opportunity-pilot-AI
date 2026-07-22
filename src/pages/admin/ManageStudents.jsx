import React, { useState } from 'react';
import { Users, Search, Mail, Ban, ShieldCheck, MoreVertical } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

// Mock data
const mockStudents = [
  { id: 1, name: 'Alex Johnson', email: 'alex.j@college.edu', college: 'MIT', degree: 'B.S. Computer Science', status: 'active', joined: '2023-09-15' },
  { id: 2, name: 'Sarah Williams', email: 'sarah.w@college.edu', college: 'Stanford', degree: 'M.S. Data Science', status: 'active', joined: '2023-10-02' },
  { id: 3, name: 'Michael Chen', email: 'm.chen@college.edu', college: 'UC Berkeley', degree: 'B.A. Design', status: 'suspended', joined: '2024-01-12' },
];

const ManageStudents = () => {
  const [students, setStudents] = useState(mockStudents);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCollege, setSelectedCollege] = useState('all');

  const handleSendEmail = (email) => {
    window.location.href = `mailto:${email}?subject=${encodeURIComponent("Message from Pilot Admin")}`;
  };

  const handleToggleStatus = (id) => {
    setStudents(prev => prev.map(s => {
      if (s.id === id) {
        const newStatus = s.status === 'active' ? 'suspended' : 'active';
        alert(`Account for ${s.name} has been ${newStatus === 'active' ? 'reactivated' : 'suspended'}.`);
        return { ...s, status: newStatus };
      }
      return s;
    }));
  };

  const handleShowDetails = (student) => {
    alert(`[Student Profile Detail]\n\nName: ${student.name}\nEmail: ${student.email}\nCollege: ${student.college}\nDegree/Branch: ${student.degree}\nStatus: ${student.status.toUpperCase()}\nJoined Date: ${new Date(student.joined).toLocaleDateString()}`);
  };

  const filtered = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCollege = selectedCollege === 'all' || s.college.toLowerCase() === selectedCollege.toLowerCase();
    return matchesSearch && matchesCollege;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <Users className="w-6 h-6 mr-2 text-violet-600" />
            Manage Students
          </h1>
          <p className="text-slate-500 text-sm mt-1">View and manage registered student accounts across the platform.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row gap-4 justify-between">
          <Input 
            placeholder="Search by name or email..." 
            leftIcon={<Search className="w-5 h-5" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:max-w-md bg-white mb-0"
          />
          <div className="flex gap-2">
            <select 
              value={selectedCollege}
              onChange={(e) => setSelectedCollege(e.target.value)}
              className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm focus:ring-2 focus:ring-violet-500 outline-none"
            >
              <option value="all">All Colleges</option>
              <option value="mit">MIT</option>
              <option value="stanford">Stanford</option>
              <option value="uc berkeley">UC Berkeley</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-medium">Student Name</th>
                <th className="px-6 py-4 font-medium">Academic Info</th>
                <th className="px-6 py-4 font-medium">Joined Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(student => (
                <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-xs">
                        {student.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{student.name}</div>
                        <div className="text-xs text-slate-500">{student.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-slate-700">{student.college}</div>
                    <div className="text-xs text-slate-500">{student.degree}</div>
                  </td>
                  <td className="px-6 py-4">
                    {new Date(student.joined).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      student.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleSendEmail(student.email)}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" 
                        title="Send Email"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleToggleStatus(student.id)}
                        className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" 
                        title={student.status === 'active' ? 'Suspend Account' : 'Reactivate'}
                      >
                        {student.status === 'active' ? <Ban className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                      </button>
                      <button 
                        onClick={() => handleShowDetails(student)}
                        className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        title="View Full Profile"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="p-12 text-center text-slate-500">No students found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageStudents;
