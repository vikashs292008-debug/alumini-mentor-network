import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Calendar,
  Plus,
  Building2,
  CheckCircle2,
  Award,
  Code,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { demoStore } from '../services/demoStore';
import { PlacementDrive } from '../types/database';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';

export const PlacementDrivesPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const [, setTick] = useState(0);
  const [statusFilter, setStatusFilter] = useState<'All' | PlacementDrive['status']>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [company, setCompany] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [ctcLpa, setCtcLpa] = useState('');
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [driveDate, setDriveDate] = useState('');
  const [workMode, setWorkMode] = useState<PlacementDrive['work_mode']>('On-Campus');
  const [status, setStatus] = useState<PlacementDrive['status']>('Registrations Open');
  const [notes, setNotes] = useState('');

  useEffect(() => demoStore.subscribe(() => setTick((t) => t + 1)), []);

  const drives = demoStore.getPlacementDrives();
  const filtered =
    statusFilter === 'All' ? drives : drives.filter((d) => d.status === statusFilter);

  const handleAddDrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !company.trim() || !roleTitle.trim()) return;
    demoStore.addPlacementDrive({
      company: company.trim(),
      role: roleTitle.trim(),
      ctc_lpa: ctcLpa.trim() || 'Competitive',
      min_cgpa: Number(minCgpa) || 0,
      drive_date: driveDate || new Date().toISOString().slice(0, 10),
      work_mode: workMode,
      status,
      eligible_branches: ['CSE', 'ISE', 'AI & ML', 'ECE'],
      notes: notes.trim() || undefined,
      created_by: user.id,
    });
    toast.celebrate(`Added placement drive for ${company.trim()}!`);
    setIsModalOpen(false);
    setCompany('');
    setRoleTitle('');
    setCtcLpa('');
    setNotes('');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C7FF4A]/70 to-transparent" />
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C7FF4A]/10 border border-[#C7FF4A]/30 text-[10px] font-mono font-bold text-[#C7FF4A]">
              <Briefcase className="w-3.5 h-3.5" />
              <span>ATRIA PLACEMENT CELL &amp; DRIVE TRACKER</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Campus Placement Drives
            </h1>
            <p className="text-xs text-[#A1A1AA]">
              Track live recruitment drives, eligibility cutoffs, and jump straight into Mock Interview prep or Alumni Referrals.
            </p>
          </div>
          <Button
            size="sm"
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsModalOpen(true)}
          >
            Add Placement Drive
          </Button>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Registrations Open', 'Upcoming', 'Completed'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#C7FF4A] text-[#050505]'
                  : 'bg-[#0C0C0C] border border-[#262626] text-[#A1A1AA] hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Drives List */}
        {filtered.length === 0 ? (
          <div className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-12 text-center space-y-3">
            <Building2 className="w-10 h-10 text-[#C7FF4A] mx-auto" />
            <h3 className="text-base font-bold text-white">0 Placement Drives Scheduled</h3>
            <p className="text-xs text-[#A1A1AA] max-w-md mx-auto">
              Add an upcoming campus hiring drive or off-campus hiring sprint so students can register and prepare.
            </p>
            <Button size="sm" variant="primary" onClick={() => setIsModalOpen(true)}>
              Schedule First Drive
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((drive) => {
              const isRegistered = user ? drive.registered_user_ids.includes(user.id) : false;
              return (
                <div
                  key={drive.id}
                  className="bg-[#0C0C0C] rounded-2xl border border-[#262626] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-white">{drive.company}</span>
                      <span className="px-2 py-0.5 rounded-md bg-[#141414] border border-[#262626] text-[10px] font-mono text-[#C7FF4A]">
                        {drive.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[10px] font-mono text-[#C4B5FD]">
                        {drive.work_mode}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#22D3EE]">{drive.role}</h3>
                    <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#A1A1AA]">
                      <span>Package: <strong className="text-white">{drive.ctc_lpa}</strong></span>
                      <span>Min CGPA: <strong className="text-white">{drive.min_cgpa}</strong></span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#C7FF4A]" />
                        {drive.drive_date}
                      </span>
                      <span>{drive.registered_user_ids.length} registered</span>
                    </div>
                    {drive.notes && <p className="text-xs text-[#71717A]">{drive.notes}</p>}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => user && demoStore.toggleRegisterDrive(drive.id, user.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                        isRegistered
                          ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                          : 'bg-[#C7FF4A] hover:bg-[#b8f53a] text-[#050505]'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isRegistered ? 'Registered' : 'Apply / Track'}</span>
                    </button>
                    <Link
                      to="/interview-prep"
                      className="px-3 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#22D3EE] text-xs font-semibold text-[#22D3EE] flex items-center gap-1"
                    >
                      <Code className="w-3.5 h-3.5" />
                      <span>Prep</span>
                    </Link>
                    <Link
                      to="/referrals"
                      className="px-3 py-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#8B5CF6] text-xs font-semibold text-[#C4B5FD] flex items-center gap-1"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Referral</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Schedule Campus Placement Drive"
          description="Publish company role details and eligibility criteria"
        >
          <form onSubmit={handleAddDrive} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Company *</label>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., Razorpay"
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Role *</label>
                <input
                  type="text"
                  required
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="e.g., SDE Intern / SDE-1"
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">CTC / Stipend</label>
                <input
                  type="text"
                  value={ctcLpa}
                  onChange={(e) => setCtcLpa(e.target.value)}
                  placeholder="e.g., 18 LPA"
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Min CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={10}
                  value={minCgpa}
                  onChange={(e) => setMinCgpa(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Drive Date</label>
                <input
                  type="date"
                  value={driveDate}
                  onChange={(e) => setDriveDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Mode</label>
                <select
                  value={workMode}
                  onChange={(e) => setWorkMode(e.target.value as PlacementDrive['work_mode'])}
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                >
                  <option value="On-Campus">On-Campus</option>
                  <option value="Virtual">Virtual</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PlacementDrive['status'])}
                  className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
                >
                  <option value="Registrations Open">Registrations Open</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#D4D4D8] mb-1">Drive Instructions</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Online OA pattern, resume requirements, venue..."
                className="w-full px-3 py-2 text-xs bg-[#050505] border border-[#262626] rounded-lg text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Publish Drive
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
};
