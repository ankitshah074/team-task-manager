import { Link } from 'react-router-dom';
import { LayoutGrid, ArrowRight, Calendar } from 'lucide-react';
import { Badge } from './Badge';

export const ProjectCard = ({ project, user }) => {
  const myRole = project.members?.find(m => m.userId === user.id)?.role || 'MEMBER';
  
  // Assign a color dynamically based on project ID for variety
  const colors = [
    { bg: 'bg-indigo-500/20', border: 'border-indigo-500/30', text: 'text-indigo-400', glow: 'from-indigo-500/10' },
    { bg: 'bg-purple-500/20', border: 'border-purple-500/30', text: 'text-purple-400', glow: 'from-purple-500/10' },
    { bg: 'bg-emerald-500/20', border: 'border-emerald-500/30', text: 'text-emerald-400', glow: 'from-emerald-500/10' },
    { bg: 'bg-rose-500/20', border: 'border-rose-500/30', text: 'text-rose-400', glow: 'from-rose-500/10' },
    { bg: 'bg-cyan-500/20', border: 'border-cyan-500/30', text: 'text-cyan-400', glow: 'from-cyan-500/10' },
    { bg: 'bg-amber-500/20', border: 'border-amber-500/30', text: 'text-amber-400', glow: 'from-amber-500/10' }
  ];
  const colorObj = colors[project.id % colors.length];

  return (
    <Link to={`/projects/${project.id}`} className="group block h-full">
      <div className="relative bg-slate-800/40 backdrop-blur-md rounded-[2rem] border border-slate-700/50 p-6 h-full flex flex-col hover:bg-slate-800/80 hover:border-slate-600/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10 overflow-hidden">
        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${colorObj.glow} to-transparent rounded-bl-full pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity`}></div>
        
        <div className="flex justify-between items-start mb-6 z-10">
          <div className={`w-12 h-12 ${colorObj.bg} rounded-2xl flex items-center justify-center ${colorObj.text} border ${colorObj.border} transition-all duration-300 shadow-sm`}>
            <LayoutGrid size={20} />
          </div>
          <Badge color={myRole === 'ADMIN' ? 'purple' : 'slate'}>{myRole}</Badge>
        </div>
        
        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-indigo-400 transition-colors line-clamp-1">
          {project.name}
        </h3>
        
        <p className="text-slate-400 mb-8 flex-grow line-clamp-2 text-sm leading-relaxed">
          {project.description || 'No description provided.'}
        </p>
        
        <div className="mt-auto pt-5 border-t border-slate-700/50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex -space-x-2">
              {project.members?.slice(0,3).map((m, i) => (
                 <div key={i} className="w-8 h-8 rounded-full bg-slate-900 border-2 border-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 z-10 shadow-sm">
                   {m.user?.name?.charAt(0) || '?'}
                 </div>
              ))}
              {project.members?.length > 3 && (
                <div className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-800 flex items-center justify-center text-[10px] font-bold text-white z-0">
                  +{project.members.length - 3}
                </div>
              )}
            </div>
            {project.createdAt && (
              <span className="text-[10px] font-bold text-slate-500 tracking-widest uppercase flex items-center">
                <Calendar size={10} className="mr-1" />
                {new Date(project.createdAt).toLocaleDateString(undefined, {month:'short', year:'numeric'})}
              </span>
            )}
          </div>
          
          <div className="w-9 h-9 rounded-xl bg-slate-900/50 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 border border-slate-700/50 group-hover:border-transparent text-slate-400">
            <ArrowRight size={16} className="transform group-hover:rotate-45 transition-transform duration-300" />
          </div>
        </div>
      </div>
    </Link>
  );
};
