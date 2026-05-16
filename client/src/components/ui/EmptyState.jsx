export const EmptyState = ({ icon, title, description, action }) => {
  return (
    <div className="w-full py-20 px-6 rounded-3xl border border-slate-800 border-dashed bg-slate-900/30 flex flex-col items-center justify-center text-center">
       <div className="w-20 h-20 rounded-2xl bg-slate-800/50 border border-slate-700/50 flex items-center justify-center mb-6 shadow-inner">
         {icon}
       </div>
       <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
       <p className="text-slate-400 max-w-sm mb-8 text-sm leading-relaxed">{description}</p>
       {action && <div>{action}</div>}
    </div>
  );
};
