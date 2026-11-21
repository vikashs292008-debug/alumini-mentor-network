import React, { useState, useEffect } from 'react';
import {
  Kanban,
  ListFilter,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Tag,
  Search,
  Filter,
  Trash2,
  Calendar,
  Sparkles,
  ChevronRight,
  MoreVertical,
  CheckSquare,
  Square,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { useToast } from '../../context/ToastContext';
import { StudentTask } from '../../types/database';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';

export const TaskManagerPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [, setStoreTick] = useState(0);

  // New task form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState<StudentTask['priority']>('medium');
  const [newCategory, setNewCategory] = useState<StudentTask['category']>('Placement');
  const [newDueDate, setNewDueDate] = useState('');
  const [newSubtasks, setNewSubtasks] = useState<string>('');

  useEffect(() => {
    return demoStore.subscribe(() => setStoreTick((t) => t + 1));
  }, []);

  const currentUserId = user?.id || '20000000-0000-0000-0000-000000000001';
  const allTasks = demoStore.getTasks(currentUserId);

  // Filter tasks
  const filteredTasks = allTasks.filter((t) => {
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      if (!t.title.toLowerCase().includes(q) && !(t.description || '').toLowerCase().includes(q)) {
        return false;
      }
    }
    if (selectedCategory !== 'all' && t.category !== selectedCategory) return false;
    if (selectedPriority !== 'all' && t.priority !== selectedPriority) return false;
    return true;
  });

  const columns: { id: StudentTask['status']; label: string; color: string }[] = [
    { id: 'todo', label: 'To Do', color: 'border-[#262626] dark:border-slate-700' },
    { id: 'in_progress', label: 'In Progress', color: 'border-indigo-500' },
    { id: 'review', label: 'Under Review', color: 'border-amber-500' },
    { id: 'completed', label: 'Completed', color: 'border-emerald-500' },
  ];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const subtaskItems = newSubtasks
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((title, i) => ({ id: 'st-' + i + '-' + Date.now(), title, completed: false }));

    demoStore.addTask({
      user_id: currentUserId,
      title: newTitle.trim(),
      description: newDesc.trim() || undefined,
      priority: newPriority,
      status: 'todo',
      category: newCategory,
      due_date: newDueDate || undefined,
      tags: [newCategory],
      subtasks: subtaskItems,
    });

    setShowAddModal(false);
    setNewTitle('');
    setNewDesc('');
    setNewSubtasks('');
    setNewDueDate('');
    toast.celebrate('Task added to your Kanban board! (+25 XP)');
  };

  const handleStatusChange = (taskId: string, newStatus: StudentTask['status']) => {
    demoStore.updateTask(taskId, { status: newStatus });
    toast.info(`Task moved to ${newStatus.replace('_', ' ')}`);
  };

  const handleDeleteTask = (taskId: string) => {
    demoStore.deleteTask(taskId);
    toast.info('Task removed.');
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    demoStore.toggleSubtask(taskId, subtaskId);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

        {/* Top Controls Header */}
        <div className="bg-[#0C0C0C] p-6 rounded-2xl border border-[#262626] shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                Kanban &amp; Task Suite
              </span>
              <span className="text-xs text-[#A1A1AA] font-mono">
                {allTasks.filter((t) => t.status === 'completed').length} of {allTasks.length} Completed
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              Career &amp; Academic Task Manager
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Manage placement preparation, semester assignments, and mentor milestones in one place.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#141414] p-1 rounded-xl border border-[#262626] flex items-center">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  viewMode === 'kanban'
                    ? 'bg-[#C7FF4A] text-[#050505] shadow-xs'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <Kanban className="w-4 h-4" />
                <span>Kanban</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-[#C7FF4A] text-[#050505] shadow-xs'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <ListFilter className="w-4 h-4" />
                <span>List</span>
              </button>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 rounded-xl bg-[#C7FF4A] hover:bg-[#b5f530] text-[#050505] font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors font-mono"
            >
              <Plus className="w-4 h-4" />
              <span>Add Task</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-[#0C0C0C] p-4 rounded-xl border border-[#262626] shadow-xl flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#A1A1AA]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tasks by title or keywords..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#141414] border border-[#262626] rounded-lg text-white focus:outline-none focus:border-[#C7FF4A]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-semibold bg-[#141414] border border-[#262626] rounded-lg px-3 py-2 text-white focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="Placement">💼 Placement</option>
              <option value="Academics">📚 Academics</option>
              <option value="Mentorship">🎓 Mentorship</option>
              <option value="Coding">💻 Coding</option>
              <option value="Personal">⭐ Personal</option>
            </select>

            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="text-xs font-semibold bg-[#141414] border border-[#262626] rounded-lg px-3 py-2 text-white focus:outline-none"
            >
              <option value="all">All Priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* ================= KANBAN BOARD VIEW ================= */}
        {viewMode === 'kanban' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
            {columns.map((col) => {
              const colTasks = filteredTasks.filter((t) => t.status === col.id);

              return (
                <div
                  key={col.id}
                  className="bg-[#0C0C0C] rounded-2xl p-4 border border-[#262626] space-y-3 min-h-[480px]"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#262626]">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        col.id === 'todo' ? 'bg-[#A1A1AA]' :
                        col.id === 'in_progress' ? 'bg-[#C7FF4A]' :
                        col.id === 'review' ? 'bg-amber-400' : 'bg-emerald-400'
                      }`} />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        {col.label}
                      </h3>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[#141414] border border-[#262626] text-[#C7FF4A]">
                      {colTasks.length}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {colTasks.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#71717A] border border-dashed border-[#262626] rounded-xl font-mono">
                        No tasks in {col.label}
                      </div>
                    ) : (
                      colTasks.map((task) => (
                        <div
                          key={task.id}
                          className="bg-[#141414] rounded-xl border border-[#262626] hover:border-[#C7FF4A]/50 p-4 shadow-sm hover:shadow-md transition-all space-y-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wide ${
                              task.priority === 'urgent' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                              task.priority === 'high' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                              task.priority === 'medium' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                              'bg-[#141414] text-[#A1A1AA]'
                            }`}>
                              {task.priority}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleDeleteTask(task.id)}
                              className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                              title="Delete task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <h4 className="text-xs font-bold text-white dark:text-white leading-snug">
                            {task.title}
                          </h4>

                          {task.description && (
                            <p className="text-[11px] text-[#A1A1AA] dark:text-[#71717A] line-clamp-2 leading-relaxed">
                              {task.description}
                            </p>
                          )}

                          {task.mentor_name && (
                            <div className="p-2 bg-[#141414] dark:bg-indigo-950/40 rounded-lg text-[10px] text-[#C7FF4A] dark:text-indigo-300 font-semibold flex items-center gap-1.5 border border-[#262626] dark:border-indigo-900/60">
                              <UserCheck className="w-3.5 h-3.5 shrink-0 text-[#C7FF4A]" />
                              <span className="truncate">Assigned by {task.mentor_name}</span>
                            </div>
                          )}

                          {/* Subtasks Checklist */}
                          {task.subtasks && task.subtasks.length > 0 && (
                            <div className="pt-2 border-t border-[#1C1C1C] dark:border-slate-800 space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] text-[#71717A]">
                                <span>Subtasks</span>
                                <span>
                                  {task.subtasks.filter((s) => s.completed).length} / {task.subtasks.length}
                                </span>
                              </div>
                              <div className="space-y-1">
                                {task.subtasks.map((st) => (
                                  <div
                                    key={st.id}
                                    onClick={() => handleToggleSubtask(task.id, st.id)}
                                    className="flex items-center gap-2 text-[11px] text-[#A1A1AA] dark:text-slate-300 cursor-pointer hover:text-[#C7FF4A]"
                                  >
                                    {st.completed ? (
                                      <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    ) : (
                                      <Square className="w-3.5 h-3.5 text-[#71717A] shrink-0" />
                                    )}
                                    <span className={st.completed ? 'line-through text-[#71717A]' : ''}>
                                      {st.title}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Status Move Dropdown */}
                          <div className="pt-2 border-t border-[#1C1C1C] dark:border-slate-800 flex items-center justify-between text-[11px]">
                            <span className="text-[#71717A]">
                              {task.due_date ? `Due ${task.due_date}` : task.category}
                            </span>

                            <select
                              value={task.status}
                              onChange={(e) => handleStatusChange(task.id, e.target.value as any)}
                              className="text-[10px] font-semibold bg-[#050505] dark:bg-slate-800 border border-[#262626] dark:border-slate-700 rounded-md px-1.5 py-0.5 text-[#D4D4D8] dark:text-slate-300"
                            >
                              <option value="todo">To Do</option>
                              <option value="in_progress">In Progress</option>
                              <option value="review">Review</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ================= LIST VIEW ================= */
          <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] shadow-xl divide-y divide-[#262626]">
            {filteredTasks.map((task) => (
              <div key={task.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[#141414] transition-colors">
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(task.id, task.status === 'completed' ? 'todo' : 'completed')}
                    className="mt-0.5 text-[#A1A1AA] hover:text-[#C7FF4A] transition-colors"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#C7FF4A] fill-[#C7FF4A]/20" />
                    ) : (
                      <Clock className="w-5 h-5" />
                    )}
                  </button>

                  <div>
                    <h4 className={`text-sm font-bold ${task.status === 'completed' ? 'line-through text-[#71717A]' : 'text-white'}`}>
                      {task.title}
                    </h4>
                    <p className="text-xs text-[#A1A1AA] font-mono mt-0.5">
                      {task.category} • Due: {task.due_date || 'No due date'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#141414] border border-[#262626] text-[#A1A1AA] uppercase">
                    {task.status.replace('_', ' ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task.id)}
                    className="text-[#71717A] hover:text-rose-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <Modal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Create New Career or Academic Task"
        >
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] dark:text-slate-300 mb-1">
                Task Title *
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Master Consistent Hashing & Redis Partitioning"
                className="w-full px-3 py-2 text-xs bg-[#0C0C0C] border border-[#262626] dark:border-slate-700 rounded-lg text-white dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] dark:text-slate-300 mb-1">
                Description / Objective
              </label>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Key concepts or deliverables for this task..."
                className="w-full px-3 py-2 text-xs bg-[#0C0C0C] border border-[#262626] dark:border-slate-700 rounded-lg text-white dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] dark:text-slate-300 mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#0C0C0C] border border-[#262626] dark:border-slate-700 rounded-lg text-white dark:text-slate-100 focus:outline-none"
                >
                  <option value="Placement">Placement</option>
                  <option value="Academics">Academics</option>
                  <option value="Mentorship">Mentorship</option>
                  <option value="Coding">Coding</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] dark:text-slate-300 mb-1">
                  Priority
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#0C0C0C] border border-[#262626] dark:border-slate-700 rounded-lg text-white dark:text-slate-100 focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] dark:text-slate-300 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-[#0C0C0C] border border-[#262626] dark:border-slate-700 rounded-lg text-white dark:text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] dark:text-slate-300 mb-1">
                Subtasks / Checklist (1 per line)
              </label>
              <textarea
                rows={3}
                value={newSubtasks}
                onChange={(e) => setNewSubtasks(e.target.value)}
                placeholder="Step 1: Read System Design chapter&#10;Step 2: Implement prototype in Go&#10;Step 3: Run benchmark tests"
                className="w-full px-3 py-2 text-xs bg-[#0C0C0C] border border-[#262626] dark:border-slate-700 rounded-lg text-white dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600 font-mono text-[11px]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Add to Kanban
              </Button>
            </div>
          </form>
        </Modal>
      )}

    </div>
  );
};
