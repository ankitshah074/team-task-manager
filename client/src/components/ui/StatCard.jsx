export const StatCard = ({ title, value, icon, colorClass = "from-indigo-500/10 to-purple-500/10" }) => {
  return (
    <div className="relative group overflow-hidden bg-slate-900 border border-slate-800 p-4 rounded-xl hover:border-slate-600 transition-all duration-300 shadow-md">
      <div className={`absolute -inset-4 bg-gradient-to-br ${colorClass} blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
      <div className="relative z-10 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{title}</p>
          <p className="text-2xl font-black text-white tracking-tight">{value}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-800 text-slate-400 border border-slate-700 group-hover:scale-110 group-hover:text-indigo-400 group-hover:border-indigo-500/30 transition-all duration-300 shadow-sm">
          {icon}
        </div>
      </div>
    </div>
  );
};
