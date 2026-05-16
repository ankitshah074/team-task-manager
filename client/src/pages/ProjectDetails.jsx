import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Loader2, Plus, UserPlus, Trash2, Edit2, BarChart2, LayoutGrid, Users, Clock, Search, Filter } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskData, setTaskData] = useState({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', assignedTo: '', dueDate: '' });
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filters
  const [searchTask, setSearchTask] = useState('');
  const [filterPriority, setFilterPriority] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      const res = await api.get(`/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      setError('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = project?.members?.find(m => m.userId === user.id)?.role === 'ADMIN';

  const handleAddMember = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/projects/${id}/members`, { email: newMemberEmail });
      setNewMemberEmail('');
      setShowAddMember(false);
      fetchProject();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await api.delete(`/projects/${id}/members/${userId}`);
      fetchProject();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to remove member');
    }
  };

  const handleSaveTask = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = { ...taskData, projectId: parseInt(id) };
      if (!payload.assignedTo) payload.assignedTo = null;
      else payload.assignedTo = parseInt(payload.assignedTo);
      
      if (!payload.dueDate) payload.dueDate = null;

      if (editingTaskId) {
        await api.patch(`/tasks/${editingTaskId}`, payload);
      } else {
        await api.post(`/tasks`, payload);
      }
      setShowTaskForm(false);
      setEditingTaskId(null);
      setTaskData({ title: '', description: '', priority: 'MEDIUM', status: 'TODO', assignedTo: '', dueDate: '' });
      fetchProject();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete task?')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      fetchProject();
    } catch (err) {
      alert('Failed to delete task');
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status: newStatus });
      fetchProject();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const taskId = parseInt(draggableId);
    const newStatus = destination.droppableId;

    const task = project.tasks.find(t => t.id === taskId);
    if (!task) return;

    const isAssignedToMe = task.assignedTo === user.id;
    const canEditStatus = isAdmin || isAssignedToMe;
    
    if (!canEditStatus) {
      alert("You don't have permission to move this task.");
      return;
    }

    setProject(prev => {
      const taskIndex = prev.tasks.findIndex(t => t.id === taskId);
      if (taskIndex === -1) return prev;
      
      const newTasks = [...prev.tasks];
      const [movedTask] = newTasks.splice(taskIndex, 1);
      movedTask.status = newStatus;
      
      const otherTasks = newTasks.filter(t => t.status !== newStatus);
      const targetColTasks = newTasks.filter(t => t.status === newStatus);
      targetColTasks.splice(destination.index, 0, movedTask);
      
      return { ...prev, tasks: [...otherTasks, ...targetColTasks] };
    });

    try {
      await api.patch(`/tasks/${taskId}`, { status: newStatus });
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
      fetchProject();
    }
  };

  const openEditTask = (task) => {
    setEditingTaskId(task.id);
    setTaskData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      assignedTo: task.assignedTo ? task.assignedTo.toString() : '',
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    });
    setShowTaskForm(true);
  };

  const isOverdue = (dueDate, status) => {
    if (!dueDate || status === 'DONE') return false;
    return new Date(dueDate) < new Date();
  };

  if (loading) return <LoadingSpinner message="Loading workspace..." />;
  if (error) return <div className="min-h-screen bg-slate-950 p-8"><div className="max-w-md mx-auto bg-red-500/10 text-red-400 p-5 rounded-2xl border border-red-500/20 shadow-lg font-bold">{error}</div></div>;

  const columns = ['TODO', 'IN_PROGRESS', 'DONE'];
  const columnTitles = { 'TODO': 'To Do', 'IN_PROGRESS': 'In Progress', 'DONE': 'Done' };

  const filteredTasks = project.tasks.filter(t => {
    const isAssignedToMe = t.assignedTo === user.id;
    if (!isAdmin && !isAssignedToMe) return false;

    const matchesSearch = t.title.toLowerCase().includes(searchTask.toLowerCase()) || 
                         (t.description && t.description.toLowerCase().includes(searchTask.toLowerCase()));
    const matchesPriority = filterPriority === 'ALL' || t.priority === filterPriority;
    const matchesStatus = filterStatus === 'ALL' || t.status === filterStatus;
    return matchesSearch && matchesPriority && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12 pt-12 pb-8">
        
        {/* Header */}
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] shadow-xl mb-12 flex flex-col md:flex-row md:items-start justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-[-50%] right-[-10%] w-[30vw] h-[30vw] rounded-full bg-indigo-500/5 blur-[80px] pointer-events-none"></div>
          <div className="relative z-10">
            <div className="flex items-center space-x-4 mb-4">
              <h1 className="text-4xl font-black text-white tracking-tight">{project.name}</h1>
              <Badge color={isAdmin ? 'purple' : 'slate'}>
                {isAdmin ? 'ADMIN' : 'MEMBER'}
              </Badge>
            </div>
            <p className="text-slate-400 max-w-3xl text-lg font-medium leading-relaxed">{project.description}</p>
          </div>
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 relative z-10">
            <Link to={`/projects/${id}/dashboard`} className="flex items-center justify-center space-x-2 bg-slate-800 text-white border border-slate-700 px-6 py-3 rounded-xl hover:bg-slate-700 transition-all font-bold shadow-md">
              <BarChart2 size={18} /> <span>Analytics</span>
            </Link>
            {isAdmin && (
              <button onClick={() => { setShowTaskForm(true); setEditingTaskId(null); }} className="flex items-center justify-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-500 transition-all font-bold shadow-lg hover:shadow-indigo-500/25 border border-indigo-500">
                <Plus size={18} /> <span>New Task</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          <div className="lg:col-span-3">
            
            {/* Task Form */}
            {showTaskForm && (
              <form onSubmit={handleSaveTask} className="bg-slate-900 p-8 rounded-[2rem] shadow-2xl border border-slate-800 mb-10 space-y-6 animate-in fade-in slide-in-from-top-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-2xl font-black text-white">{editingTaskId ? 'Edit Task' : 'Create New Task'}</h3>
                </div>
                <div><label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Title</label><input required type="text" value={taskData.title} onChange={e=>setTaskData({...taskData, title: e.target.value})} className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500 px-5 py-3 font-medium transition-all" placeholder="Task title..." /></div>
                <div><label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Description</label><textarea value={taskData.description} onChange={e=>setTaskData({...taskData, description: e.target.value})} className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500 px-5 py-3 font-medium transition-all" rows="2" placeholder="Task description..."></textarea></div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Due Date</label>
                    <input type="date" value={taskData.dueDate} onChange={e=>setTaskData({...taskData, dueDate: e.target.value})} className="w-full bg-slate-950 border border-slate-800 text-slate-300 rounded-xl focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500 px-5 py-3 font-bold transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Priority</label>
                    <select value={taskData.priority} onChange={e=>setTaskData({...taskData, priority: e.target.value})} className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500 px-5 py-3 font-bold transition-all cursor-pointer"><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Status</label>
                    <select value={taskData.status} onChange={e=>setTaskData({...taskData, status: e.target.value})} className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500 px-5 py-3 font-bold transition-all cursor-pointer"><option value="TODO">To Do</option><option value="IN_PROGRESS">In Progress</option><option value="DONE">Done</option></select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Assign To</label>
                    <select value={taskData.assignedTo} onChange={e=>setTaskData({...taskData, assignedTo: e.target.value})} className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl focus:bg-slate-900 focus:ring-2 focus:ring-indigo-500 px-5 py-3 font-bold transition-all cursor-pointer">
                      <option value="">Unassigned</option>
                      {project.members.map(m => <option key={m.userId} value={m.userId.toString()}>{m.user.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="flex space-x-4 pt-4 border-t border-slate-800 mt-6">
                  <button type="button" onClick={() => setShowTaskForm(false)} className="px-6 py-3 rounded-xl font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-all">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="px-6 py-3 border border-transparent rounded-xl shadow-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 flex items-center transition-all">
                    {isSubmitting && <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />} Save Task
                  </button>
                </div>
              </form>
            )}

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-8 bg-slate-900/50 p-4 rounded-2xl border border-slate-800">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="text"
                  placeholder="Search tasks..."
                  value={searchTask}
                  onChange={(e) => setSearchTask(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium text-sm"
                />
              </div>
              <div className="flex gap-4">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Filter className="h-4 w-4 text-slate-500" />
                  </div>
                  <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="appearance-none block w-full pl-11 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-sm cursor-pointer"
                  >
                    <option value="ALL">All Priorities</option>
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Filter className="h-4 w-4 text-slate-500" />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="appearance-none block w-full pl-11 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-bold text-sm cursor-pointer"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Kanban Board */}
            <DragDropContext onDragEnd={onDragEnd}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {columns.map(colStatus => (
                  <Droppable key={colStatus} droppableId={colStatus}>
                    {(provided, snapshot) => (
                      <div 
                        ref={provided.innerRef} 
                        {...provided.droppableProps}
                        className={`bg-slate-900/40 rounded-3xl p-5 border border-slate-800 min-h-[500px] transition-colors ${snapshot.isDraggingOver ? 'bg-slate-800/50 border-indigo-500/50' : ''}`}
                      >
                        <div className="flex items-center justify-between mb-6 px-2">
                          <h3 className="font-black text-white flex items-center tracking-tight">
                            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center mr-3 border border-indigo-500/30">
                              <LayoutGrid className="h-4 w-4 text-indigo-400" />
                            </div>
                            {columnTitles[colStatus]}
                          </h3>
                          <span className="bg-slate-800 border border-slate-700 text-slate-300 text-xs py-1.5 px-3 rounded-full font-bold">
                            {filteredTasks.filter(t => t.status === colStatus).length}
                          </span>
                        </div>
                        
                        <div className="space-y-4 min-h-[100px]">
                          {filteredTasks.filter(t => t.status === colStatus).length === 0 && (
                            <div className="text-center py-10 bg-slate-950/50 rounded-2xl border border-dashed border-slate-800">
                              <p className="text-sm font-bold text-slate-500">No tasks</p>
                            </div>
                          )}
                          {filteredTasks.filter(t => t.status === colStatus).map((task, index) => {
                            const isAssignedToMe = task.assignedTo === user.id;
                            const canEditStatus = isAdmin || isAssignedToMe;

                            const overdue = isOverdue(task.dueDate, task.status);

                            return (
                              <Draggable key={task.id} draggableId={task.id.toString()} index={index} isDragDisabled={!canEditStatus}>
                                {(provided, snapshot) => (
                                  <div 
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className={`bg-slate-900 p-6 rounded-2xl shadow-xl border ${overdue ? 'border-red-500/50 shadow-red-500/10' : 'border-slate-800'} ${snapshot.isDragging ? 'shadow-2xl shadow-indigo-500/20 border-indigo-500/50 z-50 scale-105' : 'hover:border-slate-600'} transition-all group relative`}
                                    style={provided.draggableProps.style}
                                  >
                                    <div className="flex justify-between items-start mb-4">
                                      <Badge color={task.priority === 'HIGH' ? 'red' : task.priority === 'MEDIUM' ? 'amber' : 'blue'}>{task.priority}</Badge>
                                      {isAdmin && (
                                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button onClick={() => openEditTask(task)} className="text-slate-500 hover:text-indigo-400 bg-slate-800 hover:bg-indigo-500/10 p-2 rounded-xl transition-all border border-transparent hover:border-indigo-500/30"><Edit2 size={14} /></button>
                                          <button onClick={() => handleDeleteTask(task.id)} className="text-slate-500 hover:text-red-400 bg-slate-800 hover:bg-red-500/10 p-2 rounded-xl transition-all border border-transparent hover:border-red-500/30"><Trash2 size={14} /></button>
                                        </div>
                                      )}
                                    </div>
                                    
                                    <h4 className="font-bold text-white text-lg mb-2 leading-tight">{task.title}</h4>
                                    {task.description && <p className="text-sm text-slate-400 mb-6 line-clamp-3 leading-relaxed">{task.description}</p>}
                                    
                                    <div className="pt-4 border-t border-slate-800/80 flex flex-col space-y-4">
                                      <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center text-slate-400 space-x-3 font-bold">
                                          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center font-black text-xs shadow-sm">
                                            {task.assignee ? task.assignee.name.charAt(0) : '?'}
                                          </div>
                                          <span>{task.assignee ? task.assignee.name.split(' ')[0] : 'Unassigned'}</span>
                                        </div>
                                        {task.dueDate && (
                                          <div className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg font-bold ${overdue ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}>
                                            <Clock size={12} />
                                            <span>{new Date(task.dueDate).toLocaleDateString(undefined, {month:'short', day:'numeric'})}</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            );
                          })}
                          {provided.placeholder}
                        </div>
                      </div>
                    )}
                  </Droppable>
                ))}
              </div>
            </DragDropContext>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-slate-900 rounded-[2rem] shadow-xl border border-slate-800 p-8 sticky top-24">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-black text-white flex items-center tracking-tight">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center mr-4">
                    <Users className="text-indigo-400" size={20} />
                  </div>
                  Team
                </h2>
                {isAdmin && (
                  <button onClick={() => setShowAddMember(!showAddMember)} className="text-indigo-400 hover:text-white hover:bg-indigo-500/20 p-2.5 rounded-xl transition-all border border-transparent hover:border-indigo-500/30">
                    <UserPlus size={20} />
                  </button>
                )}
              </div>

              {showAddMember && isAdmin && (
                <form onSubmit={handleAddMember} className="mb-8 animate-in fade-in slide-in-from-top-2 bg-slate-950 p-5 rounded-2xl border border-slate-800">
                  <div className="flex flex-col space-y-4">
                    <div>
                       <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Invite Email</label>
                       <input type="email" required placeholder="name@company.com" value={newMemberEmail} onChange={e=>setNewMemberEmail(e.target.value)} className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none placeholder-slate-600" />
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white px-4 py-3 rounded-xl text-sm font-bold tracking-wide hover:bg-indigo-500 shadow-lg shadow-indigo-500/25 transition-all">Send Invite</button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {project.members.map(m => (
                  <div key={m.userId} className="flex justify-between items-center p-3 hover:bg-slate-800 rounded-2xl transition-all group border border-transparent hover:border-slate-700">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-800 shadow-inner flex items-center justify-center text-indigo-400 font-black text-sm">
                        {m.user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{m.user.name}</p>
                        <p className="text-[10px] font-bold text-slate-500 tracking-widest uppercase mt-1">{m.role}</p>
                      </div>
                    </div>
                    {isAdmin && m.userId !== user.id && (
                      <button onClick={() => handleRemoveMember(m.userId)} className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-2.5 bg-slate-950 rounded-xl hover:bg-red-500/10 hover:border hover:border-red-500/20 border border-transparent">
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
