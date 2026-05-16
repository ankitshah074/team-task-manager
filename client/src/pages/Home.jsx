import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { LayoutGrid, ShieldCheck, UserCheck, Plus, BarChart2, CheckCircle2 } from 'lucide-react';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { StatCard } from '../components/ui/StatCard';
import { ProjectCard } from '../components/ui/ProjectCard';
import { EmptyState } from '../components/ui/EmptyState';

const Home = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
    } catch (err) {
      setError('Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  const adminProjects = projects.filter(p => p.members?.some(m => m.userId === user.id && m.role === 'ADMIN')).length;
  const recentProjects = projects.slice(0, 4);

  // Compute real task progress across all visible projects
  const allTasks = projects.flatMap(p => p.tasks || []);
  const completedTasks = allTasks.filter(t => t.status === 'DONE').length;
  const inProgressTasks = allTasks.filter(t => t.status === 'IN_PROGRESS').length;
  const todoTasks = allTasks.filter(t => t.status === 'TODO').length;
  const totalTasks = allTasks.length;

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32">
      <div className="relative z-10 max-w-[1400px] mx-auto px-4 lg:px-12 pt-8 pb-8">
        
        {/* Welcome Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-2 relative">
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
              Welcome back, {user.name.split(' ')[0]}
            </h1>
            <p className="text-slate-400 text-sm max-w-xl font-medium">
              Here is what's happening across your active projects and teams.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => navigate('/projects')} className="inline-flex items-center justify-center px-5 py-2.5 font-bold text-white transition-all bg-indigo-600 rounded-xl hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 border border-indigo-500 text-sm">
              <Plus className="mr-2 h-4 w-4" /> New Project
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <StatCard title="Total Projects" value={projects.length} icon={<LayoutGrid size={18} />} />
          <StatCard title="Admin Access" value={adminProjects} icon={<ShieldCheck size={18} />} />
          <StatCard title="Member Access" value={projects.length - adminProjects} icon={<UserCheck size={18} />} />
          <StatCard title="Completed Tasks" value={completedTasks} icon={<CheckCircle2 size={18} />} />
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl mb-8 flex items-center space-x-3 text-sm">
            <div className="w-6 h-6 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center font-black">!</div>
            <p className="text-red-200 font-bold">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold tracking-tight text-white">Recent Projects</h2>
              <Link to="/projects" className="text-xs font-bold text-indigo-400 hover:text-indigo-300">View all</Link>
            </div>
            
            {projects.length === 0 ? (
              <EmptyState 
                icon={<LayoutGrid size={24} className="text-slate-500" />} 
                title="No active projects" 
                description="Get started by creating your first project." 
                action={
                  <button onClick={() => navigate('/projects')} className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md">
                    Create Project
                  </button>
                }
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recentProjects.map(project => (
                  <ProjectCard key={project.id} project={project} user={user} />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
               <h2 className="text-xl font-bold tracking-tight text-white">Global Task Progress</h2>
               <Link to="/dashboard" className="text-xs font-bold text-indigo-400 hover:text-indigo-300">Analytics</Link>
            </div>
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-center">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                   <div className="w-8 h-8 bg-indigo-500/10 border border-indigo-500/20 rounded-lg flex items-center justify-center">
                     <BarChart2 size={16} className="text-indigo-400" />
                   </div>
                   <h3 className="text-sm font-bold text-white">Overall Status</h3>
                </div>
                <span className="text-xs font-black text-white">{totalTasks > 0 ? Math.round((completedTasks/totalTasks)*100) : 0}%</span>
              </div>
              
              {totalTasks === 0 ? (
                <div className="text-center py-8 text-xs font-bold text-slate-500 border border-dashed border-slate-800 rounded-xl">No tasks created yet</div>
              ) : (
                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-2">
                      <span className="text-emerald-400">Completed</span>
                      <span className="text-white">{completedTasks}</span>
                    </div>
                    <div className="w-full bg-emerald-500/10 rounded-full h-2">
                      <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${(completedTasks/totalTasks)*100}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-2">
                      <span className="text-amber-400">In Progress</span>
                      <span className="text-white">{inProgressTasks}</span>
                    </div>
                    <div className="w-full bg-amber-500/10 rounded-full h-2">
                      <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${(inProgressTasks/totalTasks)*100}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold mb-2">
                      <span className="text-slate-400">To Do</span>
                      <span className="text-white">{todoTasks}</span>
                    </div>
                    <div className="w-full bg-slate-500/10 rounded-full h-2">
                      <div className="bg-slate-500 h-2 rounded-full" style={{ width: `${(todoTasks/totalTasks)*100}%` }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
