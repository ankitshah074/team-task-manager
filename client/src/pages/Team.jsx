import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';
import {
  Users, Search, ShieldCheck, UserCheck, UserPlus, Trash2,
  ChevronDown, Crown, X, AlertCircle, CheckCircle, Loader2,
  FolderKanban, ArrowUpDown
} from 'lucide-react';

/* ─── Invite Modal ─────────────────────────────────────────────── */
const InviteModal = ({ project, onClose, onInvited }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInvite = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    setLoading(true);
    try {
      await api.post(`/projects/${project.id}/members`, { email });
      setSuccess(`${email} added successfully!`);
      setEmail('');
      onInvited();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-black text-white">Invite Member</h2>
            <p className="text-xs text-slate-400 mt-0.5">Add someone to <span className="text-indigo-400 font-bold">{project.name}</span></p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="member@example.com"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
              <AlertCircle size={14} /> {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-bold">
              <CheckCircle size={14} /> {success}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 text-sm font-bold transition-all">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
              {loading ? 'Adding...' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ─── Member Card ──────────────────────────────────────────────── */
const MemberCard = ({ member, isCurrentUser, isViewerAdmin, projectId, onRoleChange, onRemove }) => {
  const [roleLoading, setRoleLoading] = useState(false);
  const [removeLoading, setRemoveLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRoleToggle = async () => {
    const newRole = member.role === 'ADMIN' ? 'MEMBER' : 'ADMIN';
    setRoleLoading(true); setError('');
    try {
      await api.patch(`/projects/${projectId}/members/${member.userId}`, { role: newRole });
      onRoleChange(member.userId, newRole);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to change role');
      setTimeout(() => setError(''), 3000);
    } finally {
      setRoleLoading(false);
    }
  };

  const handleRemove = async () => {
    setRemoveLoading(true); setError('');
    try {
      await api.delete(`/projects/${projectId}/members/${member.userId}`);
      onRemove(member.userId);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to remove member');
      setTimeout(() => setError(''), 3000);
    } finally {
      setRemoveLoading(false);
    }
  };

  const isAdmin = member.role === 'ADMIN';

  return (
    <div className={`bg-slate-900 border rounded-2xl p-5 transition-all duration-200 ${
      isAdmin ? 'border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.07)]' : 'border-slate-800'
    }`}>
      <div className="flex items-start gap-4">
        {/* Avatar */}
        <div className={`relative min-w-[48px] w-12 h-12 rounded-full flex items-center justify-center text-lg font-black shadow-inner ${
          isAdmin
            ? 'bg-indigo-500/20 text-indigo-300'
            : 'bg-slate-800 text-slate-300'
        }`}>
          {member.user.name.charAt(0).toUpperCase()}
          {isAdmin && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center border-2 border-slate-900">
              <Crown size={9} className="text-white" />
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-bold text-white truncate">{member.user.name}</h4>
            {isCurrentUser && (
              <span className="text-[10px] font-bold text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">You</span>
            )}
          </div>
          <p className="text-xs text-slate-400 truncate mt-0.5">{member.user.email}</p>

          <div className="flex items-center gap-2 mt-3">
            <Badge color={isAdmin ? 'indigo' : 'slate'}>
              {isAdmin ? <><ShieldCheck size={10} className="mr-1 inline" />Admin</> : <><UserCheck size={10} className="mr-1 inline" />Member</>}
            </Badge>
          </div>

          {error && (
            <p className="text-[11px] text-red-400 mt-2 font-bold flex items-center gap-1">
              <AlertCircle size={11} /> {error}
            </p>
          )}
        </div>

        {/* Actions — only for project admins, not on self */}
        {isViewerAdmin && !isCurrentUser && (
          <div className="flex items-center gap-2 shrink-0">
            {/* Promote / Demote */}
            <button
              onClick={handleRoleToggle}
              disabled={roleLoading}
              title={isAdmin ? 'Demote to Member' : 'Promote to Admin'}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border disabled:opacity-50 ${
                isAdmin
                  ? 'border-slate-700 text-slate-400 hover:text-amber-400 hover:border-amber-500/40 hover:bg-amber-500/10'
                  : 'border-slate-700 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/40 hover:bg-indigo-500/10'
              }`}
            >
              {roleLoading
                ? <Loader2 size={13} className="animate-spin" />
                : <ArrowUpDown size={13} />}
              <span className="hidden sm:inline">{isAdmin ? 'Demote' : 'Promote'}</span>
            </button>

            {/* Remove */}
            <button
              onClick={handleRemove}
              disabled={removeLoading}
              title="Remove from project"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-700 text-slate-400 hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10 transition-all disabled:opacity-50"
            >
              {removeLoading
                ? <Loader2 size={13} className="animate-spin" />
                : <Trash2 size={13} />}
              <span className="hidden sm:inline">Remove</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ─── Main Team Page ───────────────────────────────────────────── */
const Team = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const fetchProjects = useCallback(async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data);
      if (res.data.length > 0 && !selectedProjectId) {
        setSelectedProjectId(res.data[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedProjectId]);

  useEffect(() => { fetchProjects(); }, []);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  // Is current user an admin of the selected project?
  const viewerMembership = selectedProject?.members?.find(m => m.userId === user?.id);
  const isViewerAdmin = viewerMembership?.role === 'ADMIN';

  const filteredMembers = (selectedProject?.members || []).filter(m => {
    const q = search.toLowerCase();
    return m.user.name.toLowerCase().includes(q) || m.user.email.toLowerCase().includes(q);
  });

  const adminCount = (selectedProject?.members || []).filter(m => m.role === 'ADMIN').length;
  const memberCount = (selectedProject?.members || []).filter(m => m.role === 'MEMBER').length;

  // Optimistic UI helpers
  const handleRoleChange = (userId, newRole) => {
    setProjects(prev => prev.map(p =>
      p.id === selectedProjectId
        ? { ...p, members: p.members.map(m => m.userId === userId ? { ...m, role: newRole } : m) }
        : p
    ));
  };

  const handleRemove = (userId) => {
    setProjects(prev => prev.map(p =>
      p.id === selectedProjectId
        ? { ...p, members: p.members.filter(m => m.userId !== userId) }
        : p
    ));
  };

  if (loading) return <LoadingSpinner message="Loading team..." />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-32">
      <div className="max-w-5xl mx-auto px-6 lg:px-12 pt-12 pb-8">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <Users className="text-indigo-400" /> Team
            </h1>
            <p className="text-slate-400 mt-1.5 text-sm">
              Manage members and roles per project.
            </p>
          </div>

          {isViewerAdmin && selectedProject && (
            <button
              onClick={() => setShowInviteModal(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-indigo-500/20"
            >
              <UserPlus size={16} /> Invite Member
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <EmptyState icon={<Users size={24} />} title="No projects yet" description="Create a project first to start managing your team." />
        ) : (
          <>
            {/* ── Project Selector ── */}
            <div className="mb-8">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                Select Project
              </label>
              <div className="relative w-full sm:w-80">
                <button
                  onClick={() => setDropdownOpen(o => !o)}
                  className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white font-bold text-sm hover:border-indigo-500/50 transition-all"
                >
                  <span className="flex items-center gap-2 truncate">
                    <FolderKanban size={16} className="text-indigo-400 shrink-0" />
                    {selectedProject?.name || 'Choose a project'}
                  </span>
                  <ChevronDown size={16} className={`text-slate-400 transition-transform shrink-0 ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute top-full mt-2 w-full bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-30 overflow-hidden">
                    {projects.map(p => (
                      <button
                        key={p.id}
                        onClick={() => { setSelectedProjectId(p.id); setSearch(''); setDropdownOpen(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-left transition-all ${
                          p.id === selectedProjectId
                            ? 'bg-indigo-600/20 text-indigo-300'
                            : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <FolderKanban size={14} className="text-indigo-400 shrink-0" />
                        <span className="truncate">{p.name}</span>
                        <span className="ml-auto text-[10px] text-slate-500 shrink-0">{p.members.length} members</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── Stats Row ── */}
            {selectedProject && (
              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { label: 'Total', value: selectedProject.members.length, color: 'text-white' },
                  { label: 'Admins', value: adminCount, color: 'text-indigo-400' },
                  { label: 'Members', value: memberCount, color: 'text-slate-300' },
                ].map(s => (
                  <div key={s.label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center">
                    <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* ── Admin Notice for non-admin viewers ── */}
            {selectedProject && !isViewerAdmin && (
              <div className="flex items-center gap-2 mb-6 px-4 py-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-xs font-bold">
                <AlertCircle size={14} className="shrink-0" />
                You are a Member of this project. Only project Admins can manage the team.
              </div>
            )}

            {/* ── Search ── */}
            {selectedProject && (
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none placeholder-slate-600"
                />
              </div>
            )}

            {/* ── Members List ── */}
            {selectedProject && (
              filteredMembers.length === 0 ? (
                <EmptyState icon={<Users size={24} />} title="No members found" description="Try adjusting your search." />
              ) : (
                <div className="space-y-3">
                  {/* Admins first, then members */}
                  {[...filteredMembers]
                    .sort((a, b) => (a.role === 'ADMIN' ? -1 : 1))
                    .map(member => (
                      <MemberCard
                        key={member.userId}
                        member={member}
                        isCurrentUser={member.userId === user?.id}
                        isViewerAdmin={isViewerAdmin}
                        projectId={selectedProjectId}
                        onRoleChange={handleRoleChange}
                        onRemove={handleRemove}
                      />
                    ))}
                </div>
              )
            )}
          </>
        )}
      </div>

      {/* ── Invite Modal ── */}
      {showInviteModal && selectedProject && (
        <InviteModal
          project={selectedProject}
          onClose={() => setShowInviteModal(false)}
          onInvited={fetchProjects}
        />
      )}
    </div>
  );
};

export default Team;
