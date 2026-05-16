import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { LayoutGrid, Plus, Search, Filter, ArrowDownUp } from 'lucide-react';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { ProjectCard } from '../components/ui/ProjectCard';
import { EmptyState } from '../components/ui/EmptyState';

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filtering and Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL'); // ALL, ADMIN, MEMBER
  const [sortBy, setSortBy] = useState('LATEST'); // LATEST, OLDEST, NAME

  // Create Project
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.post('/projects', { name, description });
      setProjects([...projects, { ...res.data, members: [{ userId: user.id, role: 'ADMIN', user: {name: user.name} }] }]);
      setName('');
      setDescription('');
      setIsCreating(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Derived state for filtered/sorted projects
  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const myRole = p.members?.find(m => m.userId === user.id)?.role || 'MEMBER';
    const matchesRole = roleFilter === 'ALL' || myRole === roleFilter;

    return matchesSearch && matchesRole;
  }).sort((a, b) => {
    if (sortBy === 'LATEST') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'OLDEST') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'NAME') return a.name.localeCompare(b.name);
    return 0;
  });

  if (loading) return <LoadingSpinner message="Loading workspace..." />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans pb-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-12 pb-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-white mb-2">Projects</h1>
            <p className="text-slate-400 font-medium">View and manage all your team's workspaces.</p>
          </div>
          <button onClick={() => setIsCreating(true)} className="inline-flex items-center justify-center px-6 py-3 font-bold text-white transition-all bg-indigo-600 rounded-xl hover:bg-indigo-500 hover:shadow-lg hover:shadow-indigo-500/30 border border-indigo-500 shadow-sm">
            <Plus className="mr-2 h-5 w-5" /> New Project
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-5 rounded-2xl mb-8 flex items-center space-x-4">
            <div className="w-8 h-8 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center text-lg font-black">!</div>
            <p className="text-red-200 font-medium">{error}</p>
          </div>
        )}

        {isCreating && (
          <div className="bg-slate-900 rounded-[2rem] border border-slate-800 p-8 mb-12 shadow-xl animate-in fade-in slide-in-from-top-4">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center tracking-tight">
              <span className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center mr-4 border border-indigo-500/30">
                <Plus size={20} className="text-indigo-400" />
              </span>
              Create Project
            </h3>
            <form onSubmit={handleCreateProject} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">Project Name</label>
                <input type="text" required value={name} onChange={e => setName(e.target.value)} 
                  className="block w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium" placeholder="e.g. Website Redesign" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-400 mb-2 uppercase tracking-widest">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows="3"
                  className="block w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium" placeholder="Briefly describe the project goals..."></textarea>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={() => setIsCreating(false)} className="px-6 py-3 rounded-xl text-sm font-bold text-slate-400 hover:bg-slate-800 hover:text-white transition-all border border-transparent">Cancel</button>
                <button type="submit" disabled={isSubmitting} className="px-6 py-3 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-md">
                  {isSubmitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8 bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-500" />
            </div>
            <input
              type="text"
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-sm"
            />
          </div>
          
          <div className="flex gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Filter className="h-4 w-4 text-slate-500" />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="appearance-none block w-full pl-11 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-sm cursor-pointer"
              >
                <option value="ALL">All Roles</option>
                <option value="ADMIN">Admin</option>
                <option value="MEMBER">Member</option>
              </select>
            </div>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <ArrowDownUp className="h-4 w-4 text-slate-500" />
              </div>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none block w-full pl-11 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-sm cursor-pointer"
              >
                <option value="LATEST">Latest First</option>
                <option value="OLDEST">Oldest First</option>
                <option value="NAME">Name (A-Z)</option>
              </select>
            </div>
          </div>
        </div>
        
        {projects.length === 0 && !isCreating ? (
          <EmptyState 
            icon={<LayoutGrid size={32} className="text-slate-500" />} 
            title="No projects yet" 
            description="Create your first project to start tracking tasks and collaborating." 
            action={
              <button onClick={() => setIsCreating(true)} className="px-6 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-lg hover:shadow-indigo-500/25">
                Create Project
              </button>
            }
          />
        ) : filteredProjects.length === 0 ? (
          <div className="w-full py-16 rounded-[2rem] border border-slate-800 border-dashed bg-slate-900/30 flex flex-col items-center justify-center text-center">
             <h3 className="text-xl font-bold text-white mb-2">No matches found</h3>
             <p className="text-slate-500 max-w-sm">Try adjusting your search or filters to find what you're looking for.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProjects.map(project => (
              <ProjectCard key={project.id} project={project} user={user} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
