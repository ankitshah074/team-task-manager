import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, CheckCircle2, ShieldCheck, UserCheck, CheckCircle } from 'lucide-react';

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  // Determine default tab based on URL path
  const isSignupRoute = location.pathname === '/signup';
  const [activeTab, setActiveTab] = useState(isSignupRoute ? 'signup' : 'login');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('ADMIN');

  // Sync tab state with URL without reloading
  useEffect(() => {
    setActiveTab(location.pathname === '/signup' ? 'signup' : 'login');
    // Clear errors and form data when switching tabs
    setError('');
    setPassword('');
  }, [location.pathname]);

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    navigate(tab === 'signup' ? '/signup' : '/login', { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (activeTab === 'login') {
        await login(email, password);
      } else {
        await signup(name, email, password, selectedRole);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (role) => {
    if (role === 'admin') {
      setEmail('admin@test.com');
      setPassword('password123');
    } else {
      setEmail('member@test.com');
      setPassword('password123');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row font-sans text-slate-200">
      {/* Left side - Form */}
      <div className="w-full md:w-1/2 lg:w-5/12 flex flex-col justify-center px-8 sm:px-16 lg:px-24 py-12">
        <div className="max-w-md w-full mx-auto">
          <div className="flex items-center space-x-3 mb-12">
            <div className="w-10 h-10 bg-indigo-500/20 border border-indigo-500/30 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/10">
              <Zap size={20} className="text-indigo-400" />
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">TaskHub</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-black text-white tracking-tight mb-2">
              {activeTab === 'login' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-slate-400 font-medium">
              {activeTab === 'login'
                ? 'Enter your credentials to access your workspace.'
                : 'Join TaskHub to start managing your projects today.'}
            </p>
          </div>

          {/* Custom Tabs */}
          <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-xl mb-8">
            <button
              onClick={() => handleTabSwitch('login')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${activeTab === 'login' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => handleTabSwitch('signup')}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all duration-300 ${activeTab === 'signup' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm font-bold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {activeTab === 'signup' && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:bg-slate-800 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                  placeholder="John Doe"
                />
              </div>
            )}

            <div className="animate-in fade-in duration-300">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:bg-slate-800 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                placeholder="name@company.com"
              />
            </div>

            <div className="animate-in fade-in duration-300">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl focus:bg-slate-800 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                placeholder="••••••••"
                minLength={activeTab === 'signup' ? "6" : undefined}
              />
            </div>

            {activeTab === 'signup' && (
              <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Choose your role</label>
                <div className="grid grid-cols-2 gap-3">
                  {/* Admin Card */}
                  <button
                    type="button"
                    onClick={() => setSelectedRole('ADMIN')}
                    className={`relative flex flex-col items-start p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                      selectedRole === 'ADMIN'
                        ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_16px_2px_rgba(99,102,241,0.25)]'
                        : 'border-slate-700 bg-slate-900 hover:border-slate-600 hover:bg-slate-800/60'
                    }`}
                  >
                    {selectedRole === 'ADMIN' && (
                      <CheckCircle size={16} className="absolute top-3 right-3 text-indigo-400" />
                    )}
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${
                      selectedRole === 'ADMIN' ? 'bg-indigo-500/20' : 'bg-slate-800'
                    }`}>
                      <ShieldCheck size={18} className={selectedRole === 'ADMIN' ? 'text-indigo-400' : 'text-slate-400'} />
                    </div>
                    <span className="text-sm font-bold text-white mb-1">Admin</span>
                    <span className="text-xs text-slate-400 leading-relaxed">Create projects, manage teams, and assign work.</span>
                  </button>

                  {/* Member Card */}
                  <button
                    type="button"
                    onClick={() => setSelectedRole('MEMBER')}
                    className={`relative flex flex-col items-start p-4 rounded-xl border-2 transition-all duration-200 text-left ${
                      selectedRole === 'MEMBER'
                        ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_16px_2px_rgba(99,102,241,0.25)]'
                        : 'border-slate-700 bg-slate-900 hover:border-slate-600 hover:bg-slate-800/60'
                    }`}
                  >
                    {selectedRole === 'MEMBER' && (
                      <CheckCircle size={16} className="absolute top-3 right-3 text-indigo-400" />
                    )}
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${
                      selectedRole === 'MEMBER' ? 'bg-indigo-500/20' : 'bg-slate-800'
                    }`}>
                      <UserCheck size={18} className={selectedRole === 'MEMBER' ? 'text-indigo-400' : 'text-slate-400'} />
                    </div>
                    <span className="text-sm font-bold text-white mb-1">Member</span>
                    <span className="text-xs text-slate-400 leading-relaxed">Join assigned projects and update your tasks.</span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'login' && (
              <div className="pt-2 animate-in fade-in duration-500">
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 text-center">Quick Demo Access</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleDemoFill('admin')}
                    className="flex items-center justify-center py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white transition-all text-xs font-bold"
                  >
                    <ShieldCheck size={14} className="mr-2 text-indigo-400" />
                    Admin Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoFill('member')}
                    className="flex items-center justify-center py-2.5 px-4 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white transition-all text-xs font-bold"
                  >
                    <UserCheck size={14} className="mr-2 text-indigo-400" />
                    Member Demo
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center px-4 py-3.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-500 focus:ring-4 focus:ring-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed group mt-8"
            >
              {loading
                ? (activeTab === 'login' ? 'Signing in...' : 'Creating account...')
                : (activeTab === 'login' ? 'Sign in to workspace' : 'Create account')}
              {!loading && <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>
        </div>
      </div>

      {/* Right side - Product Preview */}
      <div className="hidden md:flex md:w-1/2 lg:w-7/12 relative overflow-hidden bg-slate-900 border-l border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-slate-900"></div>
        <div className="absolute top-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/10 blur-[120px] mix-blend-screen pointer-events-none"></div>

        <div className="relative w-full h-full flex flex-col justify-center p-12 lg:p-20">
          <div className="max-w-xl">
            <h2 className="text-4xl lg:text-5xl font-black text-white tracking-tight mb-6 leading-tight">
              Manage projects.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Ship faster.</span>
            </h2>
            <ul className="space-y-4 mb-12">
              {['Seamless task collaboration', 'Real-time analytics dashboard', 'Role-based access control'].map((item, i) => (
                <li key={i} className="flex items-center text-slate-300 font-medium animate-in fade-in slide-in-from-left-4" style={{ animationDelay: `${i * 100}ms` }}>
                  <CheckCircle2 size={20} className="text-emerald-400 mr-3" /> {item}
                </li>
              ))}
            </ul>

            {/* Mock Dashboard Preview */}
            <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-500">
              <div className="flex items-center justify-between mb-6">
                <div className="flex space-x-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                </div>
                <div className="h-2 w-24 bg-slate-700 rounded-full"></div>
              </div>
              <div className="space-y-4">
                <div className="h-4 w-3/4 bg-slate-700 rounded-full"></div>
                <div className="h-4 w-1/2 bg-slate-700 rounded-full"></div>
                <div className="grid grid-cols-3 gap-4 pt-4">
                  <div className="h-16 bg-slate-700/50 rounded-xl"></div>
                  <div className="h-16 bg-slate-700/50 rounded-xl"></div>
                  <div className="h-16 bg-slate-700/50 rounded-xl"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
