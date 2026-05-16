import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutGrid, BarChart2, Zap, Home, Menu, X, CheckSquare, Users, AlertCircle, Settings, Crown } from 'lucide-react';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  return (
    <>
      {/* Mobile Toggle Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="md:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 border border-slate-700 rounded-xl text-white shadow-lg"
        >
          <Menu size={24} />
        </button>
      )}

      {/* Sidebar Container */}
      <div className={`fixed inset-y-0 left-0 z-40 bg-slate-900/95 backdrop-blur-xl border-r border-slate-800 flex flex-col transition-all duration-300 shadow-2xl ${isOpen ? 'w-64 translate-x-0' : '-translate-x-full md:translate-x-0 md:w-20'}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-6">
          <Link to="/" className={`flex items-center group ${!isOpen && 'md:hidden'}`}>
            <div className="min-w-[40px] w-10 h-10 bg-indigo-500/20 border border-indigo-500/30 rounded-xl flex items-center justify-center mr-3 group-hover:bg-indigo-500/40 transition-all duration-500 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
              <Zap size={20} className="text-indigo-400 group-hover:text-indigo-300 transition-colors" />
            </div>
            {isOpen && <span className="text-2xl font-black text-white tracking-tighter">TaskHub</span>}
          </Link>

          {/* Desktop Logo when closed */}
          {!isOpen && (
             <Link to="/" className="hidden md:flex min-w-[40px] w-10 h-10 bg-indigo-500/20 border border-indigo-500/30 rounded-xl items-center justify-center group-hover:bg-indigo-500/40 transition-all duration-500 mx-auto">
               <Zap size={20} className="text-indigo-400 group-hover:text-indigo-300 transition-colors" />
             </Link>
          )}

          {/* Toggle Button */}
          <button onClick={() => setIsOpen(!isOpen)} className="text-slate-400 hover:text-white transition-colors hidden md:block">
            {isOpen ? <Menu size={20} /> : <Menu size={20} className="mx-auto" />}
          </button>
          <button onClick={() => setIsOpen(false)} className="md:hidden text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1 scrollbar-hide">
          {isOpen && <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mb-3">Main Menu</p>}
          <Link to="/" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${(location.pathname === '/' || location.pathname === '/home') ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'}`}>
            <Home size={20} className={`${isOpen ? 'mr-3' : 'mx-auto'}`} />
            {isOpen && <span className="font-bold tracking-wide text-sm">Home</span>}
            {!isOpen && <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">Home</div>}
          </Link>
          
          <Link to="/projects" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${location.pathname.startsWith('/projects') ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'}`}>
            <LayoutGrid size={20} className={`${isOpen ? 'mr-3' : 'mx-auto'}`} />
            {isOpen && <span className="font-bold tracking-wide text-sm">Projects</span>}
            {!isOpen && <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">Projects</div>}
          </Link>

          <Link to="/dashboard" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${location.pathname === '/dashboard' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'}`}>
            <BarChart2 size={20} className={`${isOpen ? 'mr-3' : 'mx-auto'}`} />
            {isOpen && <span className="font-bold tracking-wide text-sm">Dashboard</span>}
            {!isOpen && <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">Dashboard</div>}
          </Link>

          {isOpen && <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mt-6 mb-3">Workspace</p>}
          
          <Link to="/my-tasks" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${location.pathname === '/my-tasks' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'}`}>
            <CheckSquare size={20} className={`${isOpen ? 'mr-3' : 'mx-auto'}`} />
            {isOpen && <span className="font-bold tracking-wide text-sm">My Tasks</span>}
            {!isOpen && <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">My Tasks</div>}
          </Link>

          <Link to="/team" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${location.pathname === '/team' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'}`}>
            <Users size={20} className={`${isOpen ? 'mr-3' : 'mx-auto'} shrink-0`} />
            {isOpen && (
              <span className="font-bold tracking-wide text-sm flex-1">Team</span>
            )}
            {isOpen && user?.role === 'ADMIN' && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 text-[10px] font-black border border-indigo-500/20">
                <Crown size={9} /> Admin
              </span>
            )}
            {!isOpen && <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">Team</div>}
          </Link>

          <Link to="/overdue" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${location.pathname === '/overdue' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-red-400 border border-transparent'}`}>
            <AlertCircle size={20} className={`${isOpen ? 'mr-3' : 'mx-auto'} group-hover:text-red-400`} />
            {isOpen && <span className="font-bold tracking-wide text-sm">Overdue</span>}
            {!isOpen && <div className="absolute left-16 bg-red-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">Overdue</div>}
          </Link>

          {isOpen && <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 mt-6 mb-3">System</p>}

          <Link to="/settings" className={`flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${location.pathname === '/settings' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'}`}>
            <Settings size={20} className={`${isOpen ? 'mr-3' : 'mx-auto'}`} />
            {isOpen && <span className="font-bold tracking-wide text-sm">Settings</span>}
            {!isOpen && <div className="absolute left-16 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">Settings</div>}
          </Link>
        </div>

        {/* Footer Profile */}
        <div className={`p-4 border-t border-slate-800 bg-slate-950/50 ${!isOpen && 'flex justify-center'}`}>
          <div className={`flex items-center ${isOpen ? 'space-x-3 mb-4' : 'justify-center mb-4'}`}>
            <div className="min-w-[40px] w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-sm font-black shadow-lg">
              {user.name.charAt(0).toUpperCase()}
            </div>
          {isOpen && (
            <div className="overflow-hidden">
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-white truncate">{user.name}</p>
                {user?.role === 'ADMIN' && (
                  <span className="shrink-0 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/20 text-indigo-400 text-[9px] font-black">
                    <Crown size={8} /> Admin
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-bold tracking-wider truncate uppercase">{user.email}</p>
            </div>
          )}
          </div>
          
          <button 
            onClick={logout}
            className={`flex items-center justify-center rounded-xl bg-slate-800/50 border border-slate-700 text-slate-400 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-all duration-300 group ${isOpen ? 'w-full px-4 py-3 space-x-2' : 'w-10 h-10'}`}
            title="Sign out"
          >
            <LogOut size={16} className={`${!isOpen && 'mx-auto'}`} />
            {isOpen && <span className="font-bold tracking-wide text-xs uppercase">Sign out</span>}
            {!isOpen && <div className="absolute left-16 bg-red-500 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">Sign out</div>}
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
