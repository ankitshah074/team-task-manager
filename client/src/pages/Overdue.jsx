import { useState, useEffect } from 'react';
import api from '../api/axios';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { AlertCircle, Clock, CheckSquare } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Link } from 'react-router-dom';

const Overdue = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverdue = async () => {
      try {
        const projRes = await api.get('/projects');
        const projects = projRes.data;
        
        const projectDetailsPromises = projects.map(p => api.get(`/projects/${p.id}`));
        const projectDetailsRes = await Promise.all(projectDetailsPromises);
        
        let allOverdue = [];
        const now = new Date();
        
        projectDetailsRes.forEach(res => {
          const p = res.data;
          const overdueTasks = p.tasks.filter(t => {
            if (!t.dueDate || t.status === 'DONE') return false;
            return new Date(t.dueDate) < now;
          });
          overdueTasks.forEach(t => { t.projectName = p.name; });
          allOverdue = [...allOverdue, ...overdueTasks];
        });
        
        setTasks(allOverdue);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverdue();
  }, []);

  if (loading) return <LoadingSpinner message="Scanning for overdue tasks..." />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-12 pb-8">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-white flex items-center"><AlertCircle className="mr-3 text-red-500" /> Overdue Tasks</h1>
          <p className="text-slate-400 mt-2">Tasks past their due date across all your projects.</p>
        </div>

        {tasks.length === 0 ? (
          <EmptyState icon={<CheckSquare size={24} className="text-emerald-500" />} title="All caught up!" description="You have no overdue tasks." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.map(task => (
              <div key={task.id} className="bg-slate-900 p-5 rounded-2xl border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.05)] relative hover:border-red-500/50 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <Badge color="red">{task.priority}</Badge>
                  <Link to={`/projects/${task.projectId}`} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 truncate max-w-[150px]">{task.projectName}</Link>
                </div>
                <h4 className="font-bold text-white text-lg mb-4">{task.title}</h4>
                <div className="flex items-center text-xs text-slate-400 mb-4 font-bold">
                  <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 shadow-inner flex items-center justify-center mr-2 text-[10px]">
                    {task.assignee ? task.assignee.name.charAt(0) : '?'}
                  </div>
                  {task.assignee ? task.assignee.name : 'Unassigned'}
                </div>
                
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-800">
                  <div className="flex items-center space-x-1.5 px-2 py-1 rounded-md text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20">
                    <Clock size={12} />
                    <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                  </div>
                  <Badge color="slate">{task.status.replace('_', ' ')}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Overdue;
