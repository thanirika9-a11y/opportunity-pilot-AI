import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Briefcase, 
  PlusCircle,
  ShieldAlert, 
  Users, 
  FileText, 
  BarChart, 
  Send,
  Bell,
  Settings,
  LogOut,
  Menu
} from 'lucide-react';
import { authService } from '../../services/authService';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Opportunities', path: '/admin/opportunities', icon: Briefcase },
  { name: 'Add Opportunity', path: '/admin/opportunities/new', icon: PlusCircle },
  { name: 'Pending Verification', path: '/admin/verification', icon: ShieldAlert },
  { name: 'Students', path: '/admin/students', icon: Users },
  { name: 'Applications', path: '/admin/applications', icon: FileText },
  { name: 'Broadcast', path: '/admin/broadcast', icon: Send },
  { name: 'Analytics', path: '/admin/analytics', icon: BarChart },
];

const AdminLayout = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-tr from-violet-500 to-indigo-500 rounded-lg flex items-center justify-center font-bold">OP</div>
              <span className="text-xl font-bold tracking-tight">Pilot Admin</span>
            </div>
            <button className="lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>✕</button>
          </div>

          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center px-4 py-3 rounded-lg transition-colors text-sm font-medium ${
                    isActive ? 'bg-violet-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button onClick={handleLogout} className="flex items-center w-full px-4 py-3 text-sm font-medium text-slate-400 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 sm:px-6 z-10">
          <button className="lg:hidden text-slate-500 hover:text-slate-700" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex-1"></div>

          <div className="flex items-center space-x-4">
            <button className="text-slate-400 hover:text-slate-500 relative">
              <Bell className="w-6 h-6" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center space-x-2 border-l border-slate-200 pl-4">
              <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold text-sm">
                A
              </div>
              <span className="text-sm font-medium text-slate-700 hidden sm:block">Welcome, Admin</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-slate-50 p-4 sm:p-8">
          <Outlet />
        </div>
      </main>

    </div>
  );
};

export default AdminLayout;
