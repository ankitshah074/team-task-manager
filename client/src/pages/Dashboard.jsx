import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { BarChart2, CheckCircle, Clock, AlertCircle, Users, LayoutGrid, Target } from 'lucide-react';
import { StatCard } from '../components/ui/StatCard';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';

const Dashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(id || '');
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProjectId) {
      fetchDashboardStats(selectedProjectId);
    } else {
      setStats(null);
      setTasks([]);
      setLoading(false);
    }
  }, [selectedProjectId]);

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
      if (!selectedProjectId && res.data.length > 0) {
        setSelectedProjectId(res.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const fetchDashboardStats = async (projectId) => {
    setLoading(true);
    try {
      const [statsRes, tasksRes] = await Promise.all([
        api.get(`/dashboard/project/${projectId}`),
        api.get(`/tasks/project/${projectId}`)
      ]);
      setStats(statsRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const overdueTasksList = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE');

  // Compute Priority stats manually since API might not provide it natively in stats
  const priorityStats = {
    HIGH: tasks.filter(t => t.priority === 'HIGH').length,
    MEDIUM: tasks.filter(t => t.priority === 'MEDIUM').length,
    LOW: tasks.filter(t => t.priority === 'LOW').length
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 py-10 pb-32">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-indigo-500/20 border border-indigo-500/30 rounded-xl flex items-center justify-center shadow-md">
              <BarChart2 className="text-indigo-400" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white tracking-tight">Analytics Dashboard</h1>
              <p className="text-slate-400 font-medium text-sm">Track performance metrics and overall health.</p>
            </div>
          </div>
          <div className="relative">
            <select 
              value={selectedProjectId} 
              onChange={e => {
                setSelectedProjectId(e.target.value);
                navigate(e.target.value ? `/projects/${e.target.value}/dashboard` : `/dashboard`);
              }}
              className="appearance-none block w-full md:w-72 px-4 py-3 text-xs font-bold border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-xl bg-slate-900 text-white cursor-pointer shadow-md tracking-wide uppercase"
            >
              <option value="" className="bg-slate-900">Select a project context...</option>
              {projects.map(p => (
                <option key={p.id} value={p.id} className="bg-slate-900">{p.name}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner message="Gathering analytics data..." />
        ) : !selectedProjectId || projects.length === 0 ? (
          <EmptyState 
             icon={<BarChart2 size={32} className="text-slate-500" />}
             title="No project selected"
             description="Select a project from the dropdown above to view its real-time analytics dashboard."
          />
        ) : stats ? (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Tasks" value={stats.totalTasks} icon={<LayoutGrid size={18} />} colorClass="from-blue-500/10 to-indigo-500/10" />
              <StatCard title="Completed" value={stats.tasksByStatus.DONE || 0} icon={<CheckCircle size={18} />} colorClass="from-emerald-500/10 to-teal-500/10" />
              <StatCard title="In Progress" value={stats.tasksByStatus.IN_PROGRESS || 0} icon={<Clock size={18} />} colorClass="from-amber-500/10 to-orange-500/10" />
              <StatCard title="Overdue" value={stats.overdueTasks} icon={<AlertCircle size={18} />} colorClass="from-rose-500/10 to-red-500/10" />
            </div>

            {/* Progress Section */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-md">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-bold tracking-widest uppercase text-slate-400">Project Completion</h3>
                <span className="text-2xl font-black text-white">{stats.totalTasks > 0 ? Math.round(((stats.tasksByStatus.DONE || 0) / stats.totalTasks) * 100) : 0}%</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-3 overflow-hidden shadow-inner p-0.5 border border-slate-800">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-1.5 mt-0.5 rounded-full transition-all duration-1000 shadow-sm mx-0.5" style={{ width: `${stats.totalTasks > 0 ? ((stats.tasksByStatus.DONE || 0) / stats.totalTasks) * 100 : 0}%` }}></div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Task Status */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-md flex flex-col">
                <h3 className="text-sm font-bold text-white mb-6 flex items-center uppercase tracking-widest">
                  <BarChart2 className="text-indigo-400 mr-3" size={16} /> 
                  Status Distribution
                </h3>
                {stats.totalTasks === 0 ? (
                  <div className="flex-1 flex items-center justify-center py-8">
                    <p className="text-slate-500 text-xs font-bold">No tasks available.</p>
                  </div>
                ) : (
                  <div className="space-y-5 flex-1 flex flex-col justify-center">
                    {[
                      { label: 'Completed', count: stats.tasksByStatus.DONE || 0, color: 'bg-emerald-500', barBg: 'bg-emerald-500/10' },
                      { label: 'In Progress', count: stats.tasksByStatus.IN_PROGRESS || 0, color: 'bg-amber-500', barBg: 'bg-amber-500/10' },
                      { label: 'To Do', count: stats.tasksByStatus.TODO || 0, color: 'bg-slate-500', barBg: 'bg-slate-500/10' }
                    ].map(status => (
                      <div key={status.label}>
                        <div className="flex justify-between text-xs font-bold mb-2">
                          <span className="text-slate-300">{status.label}</span>
                          <span className="text-white">{status.count} <span className="text-slate-500 font-medium ml-1">({Math.round((status.count / stats.totalTasks) * 100)}%)</span></span>
                        </div>
                        <div className={`w-full ${status.barBg} rounded-full h-2 overflow-hidden shadow-inner`}>
                          <div className={`${status.color} h-2 rounded-full transition-all duration-1000`} style={{ width: `${(status.count / stats.totalTasks) * 100}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Priority Breakdown */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-md flex flex-col">
                <h3 className="text-sm font-bold text-white mb-6 flex items-center uppercase tracking-widest">
                  <Target className="text-rose-400 mr-3" size={16} /> 
                  Priority Breakdown
                </h3>
                {stats.totalTasks === 0 ? (
                  <div className="flex-1 flex items-center justify-center py-8">
                    <p className="text-slate-500 text-xs font-bold">No tasks available.</p>
                  </div>
                ) : (
                  <div className="space-y-5 flex-1 flex flex-col justify-center">
                    {[
                      { label: 'High Priority', count: priorityStats.HIGH, color: 'bg-rose-500', barBg: 'bg-rose-500/10' },
                      { label: 'Medium Priority', count: priorityStats.MEDIUM, color: 'bg-indigo-500', barBg: 'bg-indigo-500/10' },
                      { label: 'Low Priority', count: priorityStats.LOW, color: 'bg-blue-500', barBg: 'bg-blue-500/10' }
                    ].map(pri => (
                      <div key={pri.label}>
                        <div className="flex justify-between text-xs font-bold mb-2">
                          <span className="text-slate-300">{pri.label}</span>
                          <span className="text-white">{pri.count} <span className="text-slate-500 font-medium ml-1">({Math.round((pri.count / stats.totalTasks) * 100)}%)</span></span>
                        </div>
                        <div className={`w-full ${pri.barBg} rounded-full h-2 overflow-hidden shadow-inner`}>
                          <div className={`${pri.color} h-2 rounded-full transition-all duration-1000`} style={{ width: `${(pri.count / stats.totalTasks) * 100}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Workload */}
              <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-md">
                <h3 className="text-sm font-bold text-white mb-6 flex items-center uppercase tracking-widest">
                  <Users className="text-indigo-400 mr-3" size={16} /> 
                  Tasks per User
                </h3>
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/50">
                  <table className="min-w-full divide-y divide-slate-800">
                    <thead className="bg-slate-900">
                      <tr>
                        <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Member</th>
                        <th className="px-4 py-3 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assigned</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {stats.tasksPerUser.length === 0 ? (
                        <tr><td colSpan="2" className="px-4 py-8 text-center text-xs font-bold text-slate-500">No assignments.</td></tr>
                      ) : (
                        stats.tasksPerUser.map((userStats, index) => (
                          <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                            <td className="px-4 py-3 whitespace-nowrap text-xs font-bold text-white flex items-center">
                              <div className="w-6 h-6 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center text-[10px] font-black mr-3 border border-slate-700">
                                {userStats.name.charAt(0)}
                              </div>
                              {userStats.name}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-indigo-300 text-right font-black">
                              {userStats.count}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Overdue Tasks List */}
            <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-md">
              <h3 className="text-sm font-bold text-white mb-6 flex items-center uppercase tracking-widest">
                <AlertCircle className="text-red-400 mr-3" size={16} /> 
                Overdue Tasks
              </h3>
              {overdueTasksList.length === 0 ? (
                <div className="text-center py-10 bg-slate-950/30 rounded-xl border border-dashed border-slate-800">
                  <CheckCircle className="mx-auto h-8 w-8 text-emerald-500/30 mb-3" />
                  <p className="text-slate-400 font-bold text-sm">Awesome! There are no overdue tasks.</p>
                </div>
              ) : (
                <div className="overflow-hidden border border-slate-800 rounded-xl bg-slate-950/50">
                  <table className="min-w-full divide-y divide-slate-800">
                    <thead className="bg-slate-900/80">
                      <tr>
                        <th className="px-5 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Task Title</th>
                        <th className="px-5 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Priority</th>
                        <th className="px-5 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Due Date</th>
                        <th className="px-5 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-widest">Assignee</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                      {overdueTasksList.map(task => (
                        <tr key={task.id} className="hover:bg-red-500/5 transition-colors">
                          <td className="px-5 py-4 text-xs font-bold text-white max-w-[200px] truncate">{task.title}</td>
                          <td className="px-5 py-4 whitespace-nowrap"><Badge color={task.priority === 'HIGH' ? 'red' : task.priority === 'MEDIUM' ? 'yellow' : 'blue'}>{task.priority}</Badge></td>
                          <td className="px-5 py-4 whitespace-nowrap text-xs text-red-400 font-bold">{new Date(task.dueDate).toLocaleDateString()}</td>
                          <td className="px-5 py-4 whitespace-nowrap text-xs font-medium text-slate-400">{task.assignee ? task.assignee.name : 'Unassigned'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
export default Dashboard;
