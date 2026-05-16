import { FolderKanban, CheckCircle2, ShieldCheck, BarChart3, Clock } from 'lucide-react';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="min-h-screen flex bg-slate-50 font-sans">
      {/* Left side - Auth Form */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:flex-none lg:w-1/2 xl:w-5/12 bg-white relative z-10 shadow-2xl">
        <div className="mx-auto w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center space-x-2 mb-10">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <FolderKanban size={24} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-slate-900 tracking-tight">TaskHub</span>
          </div>

          {/* Form Card */}
          <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight mb-2">{title}</h2>
            <p className="text-sm text-slate-500 mb-8">{subtitle}</p>
            
            {children}
            
            <div className="mt-8 pt-6 border-t border-slate-100 text-center">
              <p className="text-xs text-slate-400 flex items-center justify-center">
                <ShieldCheck size={14} className="mr-1" /> Secure access for project teams
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Hero Section */}
      <div className="hidden lg:flex flex-1 relative bg-slate-900 overflow-hidden items-center justify-center">
        {/* Modern Gradients */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900"></div>
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob"></div>
          <div className="absolute top-40 -left-40 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-40 right-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-40 animate-blob animation-delay-4000"></div>
        </div>

        <div className="relative z-10 w-full max-w-2xl px-12 text-white">
          <div className="mb-12">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200">
              Plan projects.<br/>Assign tasks.<br/>Track progress.
            </h2>
            <p className="text-lg text-indigo-200 max-w-lg leading-relaxed">
              A simple workspace for teams to collaborate with clear roles and real-time task visibility.
            </p>
          </div>

          {/* Mock Dashboard Preview */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl relative overflow-hidden transform hover:scale-[1.02] transition-transform duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-white/10 to-transparent rounded-bl-full pointer-events-none"></div>
            
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center shadow-inner">
                  <FolderKanban size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Website Redesign</h3>
                  <p className="text-xs text-indigo-200">4 Active Members</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-white/20 rounded-full text-xs font-medium border border-white/10 backdrop-blur-md">
                Admin View
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-indigo-200">Total Tasks</span>
                  <BarChart3 size={14} className="text-indigo-300" />
                </div>
                <span className="text-2xl font-bold">24</span>
              </div>
              <div className="bg-red-500/10 rounded-xl p-4 border border-red-500/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-red-200">Overdue</span>
                  <Clock size={14} className="text-red-300" />
                </div>
                <span className="text-2xl font-bold text-red-100">2</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span className="text-sm font-medium">Design Homepage</span>
                </div>
                <span className="text-xs px-2 py-1 bg-emerald-500/20 text-emerald-200 rounded-md">Done</span>
              </div>
              <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center justify-between relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-yellow-400"></div>
                <div className="flex items-center space-x-3 pl-2">
                  <div className="w-4 h-4 rounded-full border-2 border-yellow-400 border-t-transparent animate-spin"></div>
                  <span className="text-sm font-medium">Develop Auth Flow</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-indigo-400 flex items-center justify-center text-[10px] font-bold">JD</div>
                  <span className="text-xs px-2 py-1 bg-yellow-500/20 text-yellow-200 rounded-md">In Progress</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
