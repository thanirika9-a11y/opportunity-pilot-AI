import React from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Briefcase, 
  Bookmark, 
  CheckSquare, 
  Calendar, 
  MessageSquare, 
  FileText,
  Bell,
  Settings,
  LogOut,
  Menu,
  Sparkles,
  Megaphone
} from 'lucide-react';
import { authService } from '../../services/authService';
import { db } from '../../firebase/config';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
  { name: 'Explore', path: '/student/explore', icon: Briefcase },
  { name: 'Saved', path: '/student/saved', icon: Bookmark },
  { name: 'Applications', path: '/student/applications', icon: CheckSquare },
  { name: 'Calendar', path: '/student/calendar', icon: Calendar },
  { name: 'Resume AI', path: '/student/resume', icon: FileText },
  { name: 'Broadcasts', path: '/student/broadcasts', icon: Megaphone },
];

const StudentLayout = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState([]);

  React.useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.targetAudience === 'all' || data.targetAudience === userProfile?.uid) {
          notifs.push({ id: doc.id, ...data });
        }
      });
      setNotifications(notifs);
    }, (error) => {
      console.error("Error listening to notifications:", error);
    });

    return () => unsubscribe();
  }, []);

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
            <Link to="/student/dashboard" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-tr from-violet-500 to-indigo-500 rounded-lg flex items-center justify-center font-bold shadow-lg">OP</div>
              <span className="text-xl font-bold tracking-tight">Pilot AI</span>
            </Link>
            <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}>✕</button>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-4">Menu</div>
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) => 
                  `flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                    isActive ? 'bg-violet-600/10 text-violet-400 border border-violet-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.name}
              </NavLink>
            ))}

            <div className="mt-8">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-4">AI Tools</div>
              <NavLink
                to="/student/chat"
                className={({ isActive }) => 
                  `flex items-center px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                    isActive ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <MessageSquare className="w-5 h-5 mr-3" />
                AI Assistant
              </NavLink>
            </div>
          </nav>

          <div className="p-4 border-t border-slate-800 space-y-2">
            <Link to="/student/settings" className="flex items-center w-full px-4 py-3 text-sm font-medium text-slate-400 rounded-lg hover:bg-slate-800 hover:text-white transition-colors">
              <Settings className="w-5 h-5 mr-3" />
              Settings
            </Link>
            <button onClick={handleLogout} className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-400 rounded-lg hover:bg-red-500/10 transition-colors">
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-400 rounded-full mix-blend-multiply filter blur-3xl opacity-[0.03] pointer-events-none"></div>
        <div className="absolute top-40 left-20 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-[0.03] pointer-events-none"></div>

        {/* Topbar */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 h-16 flex items-center justify-between px-4 sm:px-8 z-10 sticky top-0">
          <div className="flex items-center">
            <button className="mr-4 lg:hidden text-slate-500 hover:text-slate-700 transition-colors" onClick={() => setIsMobileMenuOpen(true)}>
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold text-slate-800 hidden sm:block">
              {userProfile ? `Hello, ${userProfile.fullName.split(' ')[0]} 👋` : 'Loading...'}
            </h2>
          </div>
          
          <div className="flex items-center space-x-4 relative">
            {/* Notification Bell */}
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)} 
                className="text-slate-400 hover:text-violet-600 transition-colors relative p-2 rounded-full hover:bg-violet-50"
              >
                <Bell className="w-5 h-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                )}
              </button>

              {/* Notification Dropdown */}
              {isNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                    <span className="font-semibold text-sm text-slate-800">Notifications</span>
                    {notifications.length > 0 && (
                      <span className="text-[10px] bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-bold">
                        {notifications.length} New
                      </span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-slate-400">
                        No new notifications.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div key={notif.id} className="px-4 py-3 border-b border-slate-50 hover:bg-slate-50 transition-colors">
                          <p className="text-xs font-semibold text-slate-800">{notif.title}</p>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-3">{notif.message}</p>
                          <span className="text-[9px] text-slate-400 mt-2 block">
                            {notif.createdAt ? new Date(notif.createdAt).toLocaleDateString() : 'Just now'}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            
            <div className="h-8 w-px bg-slate-200 mx-2"></div>

            <div className="flex items-center space-x-3 cursor-pointer hover:bg-slate-50 p-1.5 rounded-lg transition-colors">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-100 to-indigo-100 border border-violet-200 flex items-center justify-center text-violet-700 font-bold shadow-sm">
                {userProfile ? userProfile.fullName.charAt(0) : 'U'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden relative z-0 p-4 sm:p-8">
          <Outlet />
        </div>
      </main>
      
      {/* Floating AI Assistant Button (Mobile only) */}
      <Link 
        to="/student/chat"
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white z-50 hover:shadow-xl hover:scale-105 transition-all"
      >
        <Sparkles className="w-6 h-6" />
      </Link>
    </div>
  );
};

export default StudentLayout;
