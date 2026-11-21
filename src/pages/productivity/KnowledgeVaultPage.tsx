import React, { useState, useEffect } from 'react';
import {
  Folder,
  FolderPlus,
  FileText,
  Plus,
  Search,
  Pin,
  Star,
  Trash2,
  Share2,
  Copy,
  Download,
  Check,
  Tag,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { KnowledgeNote, NoteFolder } from '../../types/database';
import { Button } from '../../components/common/Button';
import { useToast } from '../../context/ToastContext';

export const KnowledgeVaultPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const currentUid = user?.id || '20000000-0000-0000-0000-000000000001';

  const [notes, setNotes] = useState<KnowledgeNote[]>([]);
  const [folders, setFolders] = useState<NoteFolder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<KnowledgeNote | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  // New folder modal
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const loadData = () => {
    const n = demoStore.getNotes(currentUid);
    const f = demoStore.getNoteFolders(currentUid);
    setNotes(n);
    setFolders(f);
    if (!activeNote && n.length > 0) {
      setActiveNote(n[0]);
    } else if (activeNote) {
      const refreshed = n.find((item) => item.id === activeNote.id);
      if (refreshed) setActiveNote(refreshed);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUid]);

  const handleCreateNewNote = () => {
    const newNote = demoStore.addNote({
      user_id: currentUid,
      folder_id: selectedFolderId || undefined,
      title: 'Untitled Note',
      content: 'Write your career notes, interview formulas, or mentor insights here...',
      tags: ['General'],
      is_pinned: false,
      is_favorite: false,
      shared_with_mentor: false,
    });
    loadData();
    setActiveNote(newNote);
    toast.success('New note created');
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const folder = demoStore.addNoteFolder(currentUid, newFolderName.trim());
    setShowFolderModal(false);
    setNewFolderName('');
    loadData();
    setSelectedFolderId(folder.id);
    toast.success(`Folder "${folder.name}" created`);
  };

  const handleSaveActiveNote = (updates: Partial<KnowledgeNote>) => {
    if (!activeNote) return;
    const updated = demoStore.updateNote(activeNote.id, updates);
    if (updated) {
      setActiveNote(updated);
      setNotes((prev) => prev.map((n) => (n.id === updated.id ? updated : n)));
    }
  };

  const handleDeleteActiveNote = () => {
    if (!activeNote) return;
    demoStore.deleteNote(activeNote.id);
    toast.success('Note deleted');
    const remaining = notes.filter((n) => n.id !== activeNote.id);
    setNotes(remaining);
    setActiveNote(remaining.length > 0 ? remaining[0] : null);
  };

  const handleCopyNoteContent = () => {
    if (!activeNote) return;
    navigator.clipboard.writeText(`${activeNote.title}\n\n${activeNote.content}`);
    setCopied(true);
    toast.success('Note copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadMarkdown = () => {
    if (!activeNote) return;
    const blob = new Blob([`# ${activeNote.title}\n\n${activeNote.content}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeNote.title.toLowerCase().replace(/\s+/g, '-')}.md`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Markdown file downloaded');
  };

  const filteredNotes = notes
    .filter((n) => {
      if (selectedFolderId && n.folder_id !== selectedFolderId) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        return (
          n.title.toLowerCase().includes(query) ||
          n.content.toLowerCase().includes(query) ||
          n.tags.some((t) => t.toLowerCase().includes(query))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (a.is_pinned && !b.is_pinned) return -1;
      if (!a.is_pinned && b.is_pinned) return 1;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8 selection:bg-[#C7FF4A] selection:text-[#050505]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header bar */}
        <div className="bg-[#0C0C0C] rounded-2xl p-6 sm:p-8 text-white border border-[#262626] shadow-2xl mb-8 relative overflow-hidden font-mono">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C7FF4A]/30 to-transparent" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
                  TECH VORTEX Knowledge Base
                </span>
                <span className="text-xs text-[#A1A1AA] font-mono">Atria Institute of Technology</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
                <BookOpen className="w-7 h-7 text-[#C7FF4A]" />
                Career &amp; Learning Vault
              </h1>
              <p className="mt-1 text-[#A1A1AA] text-sm max-w-xl font-sans">
                Notion-style markdown workspace. Securely document interview cheatsheets, system architecture patterns, and mentor advice.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleCreateNewNote}
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[#C7FF4A] text-[#050505] hover:bg-[#b5f530] font-bold text-xs font-mono shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-4 h-4" />
                New Note
              </button>
              <button
                onClick={() => setShowFolderModal(true)}
                className="p-3 rounded-xl border border-[#262626] bg-[#141414] hover:bg-[#1f1f1f] text-[#A1A1AA] hover:text-white transition-colors"
                title="Create Folder"
              >
                <FolderPlus className="w-5 h-5 text-[#C7FF4A]" />
              </button>
            </div>
          </div>
        </div>

        {/* Main 3-Column Notion Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 bg-[#0C0C0C] border border-[#262626] rounded-2xl shadow-2xl min-h-[700px] overflow-hidden">
          {/* Left Sidebar: Folders (3 cols) */}
          <div className="lg:col-span-3 border-r border-[#262626] p-4 flex flex-col justify-between bg-[#080808]">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#A1A1AA] font-mono mb-3">
                Workspaces &amp; Folders
              </div>
              <div className="space-y-1 font-mono text-xs">
                <button
                  onClick={() => setSelectedFolderId(null)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                    selectedFolderId === null
                      ? 'bg-[#141414] text-[#C7FF4A] border border-[#262626] font-bold shadow-xs'
                      : 'text-[#A1A1AA] hover:text-white hover:bg-[#141414]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Folder className="w-4 h-4 text-[#C7FF4A]" />
                    <span>All Notes</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#141414] border border-[#262626] text-[#A1A1AA]">
                    {notes.length}
                  </span>
                </button>

                {folders.map((f) => {
                  const count = notes.filter((n) => n.folder_id === f.id).length;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFolderId(f.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                        selectedFolderId === f.id
                          ? 'bg-[#141414] text-[#C7FF4A] border border-[#262626] font-bold shadow-xs'
                          : 'text-[#A1A1AA] hover:text-white hover:bg-[#141414]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Folder className="w-4 h-4 text-emerald-400" />
                        <span className="truncate">{f.name}</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#141414] border border-[#262626] text-[#A1A1AA]">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-[#262626] text-xs text-[#A1A1AA] flex items-center gap-2 font-mono">
              <Sparkles className="w-4 h-4 text-[#C7FF4A]" />
              <span>Encrypted in Supabase Vault</span>
            </div>
          </div>

          {/* Center Column: Notes List (3 cols) */}
          <div className="lg:col-span-3 border-r border-[#262626] p-4 flex flex-col bg-[#0A0A0A]">
            {/* Search box */}
            <div className="relative mb-3 font-mono">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search notes, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#262626] bg-[#141414] text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#C7FF4A]"
              />
            </div>

            {/* Notes Scroll */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono">
              {filteredNotes.length === 0 ? (
                <div className="text-center py-10 text-xs text-[#71717A]">
                  No notes match your filter.
                </div>
              ) : (
                filteredNotes.map((note) => {
                  const isSelected = activeNote?.id === note.id;
                  return (
                    <div
                      key={note.id}
                      onClick={() => setActiveNote(note)}
                      className={`p-3 rounded-xl cursor-pointer transition-all border ${
                        isSelected
                          ? 'bg-[#141414] border-[#C7FF4A]/50 shadow-md'
                          : 'border-[#262626]/40 hover:border-[#262626] hover:bg-[#141414]/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-1 mb-1">
                        <h4 className="text-sm font-semibold text-white truncate flex-1">
                          {note.title || 'Untitled Note'}
                        </h4>
                        {note.is_pinned && <Pin className="w-3.5 h-3.5 text-[#C7FF4A] flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-[#A1A1AA] line-clamp-2 font-sans">
                        {note.content}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2">
                        {note.tags.slice(0, 2).map((t) => (
                          <span
                            key={t}
                            className="text-[10px] px-1.5 py-0.5 rounded bg-[#1f1f1f] border border-[#262626] text-[#A1A1AA]"
                          >
                            #{t}
                          </span>
                        ))}
                        {note.shared_with_mentor && (
                          <span className="text-[10px] text-[#C7FF4A] font-bold">
                            Shared
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Full Editor & Document View (6 cols) */}
          <div className="lg:col-span-6 p-6 flex flex-col justify-between bg-[#0C0C0C]">
            {activeNote ? (
              <div className="flex flex-col h-full font-mono">
                {/* Note Action Toolbar */}
                <div className="flex items-center justify-between pb-4 border-b border-[#262626] mb-4 gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSaveActiveNote({ is_pinned: !activeNote.is_pinned })}
                      className={`p-2 rounded-lg transition-colors border ${
                        activeNote.is_pinned
                          ? 'bg-[#141414] text-[#C7FF4A] border-[#C7FF4A]/40'
                          : 'text-[#A1A1AA] border-[#262626] hover:bg-[#141414] hover:text-white'
                      }`}
                      title="Pin note"
                    >
                      <Pin className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() =>
                        handleSaveActiveNote({ shared_with_mentor: !activeNote.shared_with_mentor })
                      }
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                        activeNote.shared_with_mentor
                          ? 'bg-[#141414] text-[#C7FF4A] border-[#C7FF4A]/40'
                          : 'bg-[#141414] text-[#A1A1AA] border-[#262626] hover:text-white'
                      }`}
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{activeNote.shared_with_mentor ? 'Shared with Mentor' : 'Private'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={handleCopyNoteContent}
                      className="p-2 rounded-lg text-[#A1A1AA] border border-[#262626] hover:bg-[#141414] hover:text-white transition-colors"
                      title="Copy Note Text"
                    >
                      {copied ? <Check className="w-4 h-4 text-[#C7FF4A]" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={handleDownloadMarkdown}
                      className="p-2 rounded-lg text-[#A1A1AA] border border-[#262626] hover:bg-[#141414] hover:text-white transition-colors"
                      title="Download as Markdown"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleDeleteActiveNote}
                      className="p-2 rounded-lg text-[#A1A1AA] border border-[#262626] hover:text-red-400 hover:border-red-500/50 hover:bg-red-950/20 transition-colors"
                      title="Delete Note"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Title input */}
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => handleSaveActiveNote({ title: e.target.value })}
                  placeholder="Note Title"
                  className="text-2xl font-bold text-white bg-transparent border-none focus:outline-none mb-3 tracking-tight"
                />

                {/* Tags bar */}
                <div className="flex items-center gap-2 mb-4">
                  <Tag className="w-3.5 h-3.5 text-[#C7FF4A]" />
                  <input
                    type="text"
                    placeholder="Tags separated by commas (e.g. DSA, Atria, Google)"
                    value={activeNote.tags.join(', ')}
                    onChange={(e) =>
                      handleSaveActiveNote({
                        tags: e.target.value
                          .split(',')
                          .map((t) => t.trim())
                          .filter(Boolean),
                      })
                    }
                    className="text-xs text-[#A1A1AA] bg-transparent border-none focus:outline-none w-full"
                  />
                </div>

                {/* Content text area */}
                <textarea
                  value={activeNote.content}
                  onChange={(e) => handleSaveActiveNote({ content: e.target.value })}
                  placeholder="Write in markdown or plain text..."
                  className="flex-1 w-full bg-transparent border-none resize-none focus:outline-none text-sm text-[#F5F5F5] leading-relaxed font-mono"
                />

                <div className="pt-4 border-t border-[#262626] text-[11px] text-[#A1A1AA] flex items-center justify-between">
                  <span>Last updated {new Date(activeNote.updated_at).toLocaleTimeString()}</span>
                  <span className="text-[#C7FF4A]">Auto-saved to Vault</span>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-[#A1A1AA] font-mono">
                <FileText className="w-12 h-12 mb-3 text-[#262626]" />
                <p className="text-sm font-semibold text-white">No Note Selected</p>
                <p className="text-xs text-[#A1A1AA] mt-1 mb-4 max-w-xs font-sans">
                  Select a note from the list or create a brand new one.
                </p>
                <button
                  onClick={handleCreateNewNote}
                  className="px-4 py-2.5 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs"
                >
                  <Plus className="w-4 h-4 inline mr-1" />
                  Create Note
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal: New Folder */}
        {showFolderModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="bg-[#0C0C0C] border border-[#262626] rounded-2xl w-full max-w-sm shadow-2xl p-6 font-mono text-[#F5F5F5]">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#262626]">
                <h3 className="text-lg font-bold text-white tracking-tight">Create New Folder</h3>
                <button
                  type="button"
                  onClick={() => setShowFolderModal(false)}
                  className="text-[#A1A1AA] hover:text-white text-xs"
                >
                  ✕ Close
                </button>
              </div>
              <form onSubmit={handleCreateFolder} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#A1A1AA] mb-1">
                    Folder Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Placement Prep, DSA Formulas"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#262626] bg-[#141414] text-white text-sm focus:border-[#C7FF4A] focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowFolderModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#262626] text-[#A1A1AA] hover:text-white text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#C7FF4A] text-[#050505] font-bold text-xs hover:bg-[#b5f530] transition-all"
                  >
                    Create
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
