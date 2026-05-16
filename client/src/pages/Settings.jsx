import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, User, Mail, Info, ShieldCheck, Users } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32">
      <div className="max-w-3xl mx-auto px-6 lg:px-12 pt-12 pb-8">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-white flex items-center"><SettingsIcon className="mr-3 text-indigo-400" /> Settings</h1>
          <p className="text-slate-400 mt-2">Manage your profile and application preferences.</p>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center"><User className="mr-2 h-5 w-5 text-indigo-400" /> My Profile</h2>
            <div className="flex items-center space-x-6 mb-8">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-4xl font-black text-white shadow-lg border-4 border-slate-900">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-2xl font-black text-white">{user.name}</h3>
                <p className="text-slate-400 flex items-center mt-1"><Mail className="h-4 w-4 mr-2" /> {user.email}</p>
                {user.role && (
                  <span className={`inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-xs font-bold ${
                    user.role === 'ADMIN'
                      ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30'
                      : 'bg-slate-700/60 text-slate-300 border border-slate-600/50'
                  }`}>
                    {user.role === 'ADMIN'
                      ? <ShieldCheck className="h-3.5 w-3.5" />
                      : <Users className="h-3.5 w-3.5" />}
                    {user.role === 'ADMIN' ? 'Admin' : 'Member'}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center"><Info className="mr-2 h-5 w-5 text-indigo-400" /> App Information</h2>
            <div className="space-y-4 text-sm font-medium">
              <div className="flex justify-between py-3 border-b border-slate-800">
                <span className="text-slate-400">Application Name</span>
                <span className="text-white font-bold">TaskHub Full-Stack Team Task Manager</span>
              </div>
              <div className="flex justify-between py-3 border-b border-slate-800">
                <span className="text-slate-400">Version</span>
                <span className="text-white font-bold">1.0.0</span>
              </div>
              <div className="flex justify-between py-3 border-slate-800">
                <span className="text-slate-400">Developer</span>
                <span className="text-white font-bold">Ankit</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Settings;
