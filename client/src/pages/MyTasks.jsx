import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { CheckSquare, Clock } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { Link } from 'react-router-dom';

const MyTasks = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchTasks = async () => {
    try {
      const projRes = await api.get('/projects');
      const projects = projRes.data;
      
      const projectDetailsPromises = projects.map(p => api.get(`/projects/${p.id}`));
      const projectDetailsRes = await Promise.all(projectDetailsPromises);
      
      let allTasks = [];
      projectDetailsRes.forEach(res => {
        const p = res.data;
        const userTasks = p.tasks.filter(t => t.assignedTo === user.id);
        userTasks.forEach(t => { t.projectName = p.name; });
        allTasks = [...allTasks, ...userTasks];
      });
      
      setTasks(allTasks);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleStatusChange = async (taskId, newStatus) => {
    setUpdatingId(taskId);
    try {
      await api.patch(`/tasks/${taskId}`, { status: newStatus });
      await fetchTasks();
    } catch (err) {
      alert('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'DONE') return false;
    return new Date(dueDate) < new Date();
  };

  const filteredTasks = tasks.filter(t => filter === 'ALL' ? true : t.status === filter);

  if (loading) return <LoadingSpinner message="Loading your tasks..." />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-12 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center"><CheckSquare className="mr-3 text-indigo-400" /> My Tasks</h1>
            <p className="text-slate-400 mt-2">All tasks assigned to you across all projects.</p>
          </div>
          <div className="flex gap-2 bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            {['ALL', 'TODO', 'IN_PROGRESS', 'DONE'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filter === f ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}>
                {f.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {filteredTasks.length === 0 ? (
          <EmptyState icon={<CheckSquare size={24} />} title="No tasks found" description="You have no tasks matching this filter." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTasks.map(task => {
              const overdue = isOverdue(task.dueDate, task.status);
              return (
                <div key={task.id} className={`bg-slate-900 p-5 rounded-2xl border ${overdue ? 'border-red-500/50 shadow-red-500/10' : 'border-slate-800'} relative`}>
                  <div className="flex justify-between items-start mb-3">
                    <Badge color={task.priority === 'HIGH' ? 'red' : task.priority === 'MEDIUM' ? 'amber' : 'blue'}>{task.priority}</Badge>
                    <Link to={`/projects/${task.projectId}`} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 truncate max-w-[150px]">{task.projectName}</Link>
                  </div>
                  <h4 className="font-bold text-white text-lg mb-4">{task.title}</h4>
                  
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-800">
                    {task.dueDate ? (
                      <div className={`flex items-center space-x-1.5 px-2 py-1 rounded text-xs font-bold ${overdue ? 'bg-red-500/10 text-red-400' : 'text-slate-400'}`}>
                        <Clock size={12} />
                        <span>{new Date(task.dueDate).toLocaleDateString()}</span>
                      </div>
                    ) : <div />}
                    
                    <select 
                      disabled={updatingId === task.id}
                      value={task.status} 
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      className="text-xs rounded-xl py-1.5 px-3 bg-slate-800 text-white border border-slate-700 cursor-pointer focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
export default MyTasks;
