import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Users,
  UserPlus,
  CheckCircle2,
  Building2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { AuroraBackground, Tilt3DCard } from '../components/ui/MotionPrimitives';
import { demoStore } from '../services/demoStore';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface GalaxyNode {
  id: string;
  name: string;
  role: 'student' | 'mentor' | 'admin';
  headline: string;
  company?: string;
  avatar?: string;
  x: number;
  y: number;
  radius: number;
}

export const ConnectionGalaxyPage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();
  const state = demoStore.getState();

  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'mentor'>('all');
  const [selectedNode, setSelectedNode] = useState<GalaxyNode | null>(null);
  const [zoom, setZoom] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const nodes: GalaxyNode[] = React.useMemo(() => {
    const profiles = state.profiles.filter((p) => roleFilter === 'all' || p.role === roleFilter);
    const centerX = 420;
    const centerY = 260;

    return profiles.map((p, idx) => {
      const mp = state.mentorProfiles.find((m) => m.profile_id === p.id);
      const isMe = p.id === user?.id;
      const angle = (idx / Math.max(1, profiles.length)) * Math.PI * 2;
      const ringRadius = isMe ? 0 : p.role === 'mentor' ? 175 : 105 + (idx % 2) * 35;

      return {
        id: p.id,
        name: p.full_name,
        role: p.role,
        headline: p.headline || p.department,
        company: mp?.current_company,
        avatar: p.avatar_path,
        x: isMe ? centerX : centerX + Math.cos(angle) * ringRadius,
        y: isMe ? centerY : centerY + Math.sin(angle) * ringRadius,
        radius: isMe ? 22 : p.role === 'mentor' ? 16 : 13,
      };
    });
  }, [state.profiles, state.mentorProfiles, roleFilter, user?.id]);

  useEffect(() => {
    if (!selectedNode && nodes.length > 0) {
      setSelectedNode(nodes[0]);
    }
  }, [nodes, selectedNode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = canvas.offsetWidth || 840);
    const h = (canvas.height = canvas.offsetHeight || 520);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-420, -260);

    // Subtle orbital rings
    [110, 175, 240].forEach((r) => {
      ctx.beginPath();
      ctx.arc(420, 260, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.14)';
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Draw relationship edges
    nodes.forEach((n, idx) => {
      const target = nodes[(idx + 1) % nodes.length];
      if (target && n.id !== target.id) {
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(target.x, target.y);
        ctx.strokeStyle =
          n.id === selectedNode?.id || target.id === selectedNode?.id
            ? 'rgba(34, 211, 238, 0.7)'
            : 'rgba(139, 92, 246, 0.22)';
        ctx.lineWidth = n.id === selectedNode?.id ? 2 : 1;
        ctx.stroke();
      }

      // Connect each node to hub center
      if (nodes[0] && n.id !== nodes[0].id) {
        ctx.beginPath();
        ctx.moveTo(nodes[0].x, nodes[0].y);
        ctx.lineTo(n.x, n.y);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // Draw nodes
    nodes.forEach((n) => {
      const isSel = selectedNode?.id === n.id;
      const color =
        n.role === 'mentor' ? '#22D3EE' : n.role === 'admin' ? '#C7FF4A' : '#8B5CF6';

      // Outer glow
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius + (isSel ? 8 : 4), 0, Math.PI * 2);
      ctx.fillStyle = isSel ? 'rgba(199, 255, 74, 0.25)' : 'rgba(139, 92, 246, 0.15)';
      ctx.fill();

      // Core circle
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#0C0C0C';
      ctx.fill();
      ctx.lineWidth = isSel ? 3 : 2;
      ctx.strokeStyle = isSel ? '#C7FF4A' : color;
      ctx.stroke();

      // Initials
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const initials = n.name
        .split(' ')
        .map((s) => s[0])
        .join('')
        .slice(0, 2);
      ctx.fillText(initials, n.x, n.y);

      // Name label below node
      ctx.fillStyle = isSel ? '#C7FF4A' : '#A1A1AA';
      ctx.font = '10px monospace';
      ctx.fillText(n.name.split(' ')[0], n.x, n.y + n.radius + 12);
    });

    ctx.restore();
  }, [nodes, selectedNode, zoom]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.clientX - rect.left - canvas.width / 2) / zoom + 420;
    const cy = (e.clientY - rect.top - canvas.height / 2) / zoom + 260;

    const hit = nodes.find((n) => Math.hypot(n.x - cx, n.y - cy) <= n.radius + 8);
    if (hit) setSelectedNode(hit);
  };

  const handleConnect = (targetId: string) => {
    if (!user) {
      toast.info('Please sign in to connect with Atria peers.');
      return;
    }
    demoStore.sendConnectionRequest(user.id, targetId);
    toast.celebrate('Connection request sent across the Atria Galaxy!');
  };

  return (
    <AuroraBackground className="min-h-screen text-[#F5F5F5] pb-24 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-xs font-mono text-violet-300 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>CONNECTION GALAXY • INTERACTIVE GRAPH</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white">
              Atria <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Connection Galaxy</span>
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1">
              Visualize live relationships linking Atria students, industry mentors, and alumni leaders. Click any node to inspect or connect.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'mentor', 'student'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer transition-all ${
                  roleFilter === r
                    ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white'
                    : 'bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white'
                }`}
              >
                {r === 'all' ? 'All Roles' : `${r}s`}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Graph Canvas */}
          <div className="lg:col-span-8 glass-panel rounded-2xl p-4 glow-border-cyan relative">
            <div className="flex items-center justify-between mb-3 px-2">
              <div className="flex items-center gap-4 text-[11px] font-mono">
                <span className="flex items-center gap-1.5 text-cyan-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Alumni Mentors
                </span>
                <span className="flex items-center gap-1.5 text-violet-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-500" /> Students
                </span>
                <span className="flex items-center gap-1.5 text-[#C7FF4A]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C7FF4A]" /> Selected / Admin
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setZoom((z) => Math.min(1.6, z + 0.15))}
                  className="p-1.5 rounded-lg bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoom((z) => Math.max(0.7, z - 0.15))}
                  className="p-1.5 rounded-lg bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoom(1)}
                  className="p-1.5 rounded-lg bg-[#141414] border border-[#262626] text-[#A1A1AA] hover:text-white cursor-pointer"
                  title="Reset Zoom"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="w-full h-[460px] rounded-xl bg-[#050505]/90 border border-[#1C1C1C] cursor-pointer"
            />
          </div>

          {/* Right Inspector Card */}
          <div className="lg:col-span-4 space-y-4">
            {selectedNode ? (
              <Tilt3DCard glowColor="violet" className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={selectedNode.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={selectedNode.name}
                    className="w-14 h-14 rounded-2xl object-cover border border-violet-500/40"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-base font-bold text-white">{selectedNode.name}</h3>
                      <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                    </div>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30">
                      {selectedNode.role}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#A1A1AA] leading-relaxed">{selectedNode.headline}</p>

                {selectedNode.company && (
                  <div className="flex items-center gap-2 text-xs text-cyan-300 font-mono">
                    <Building2 className="w-4 h-4" />
                    <span>{selectedNode.company}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-[#262626] grid grid-cols-2 gap-2">
                  <Link
                    to={`/in/${selectedNode.id}`}
                    className="py-2 px-3 rounded-xl bg-[#141414] border border-[#262626] hover:border-cyan-400 text-xs font-semibold text-white text-center"
                  >
                    View Profile
                  </Link>
                  <button
                    onClick={() => handleConnect(selectedNode.id)}
                    className="py-2 px-3 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Connect</span>
                  </button>
                </div>
              </Tilt3DCard>
            ) : (
              <div className="glass-panel rounded-2xl p-6 text-center text-xs text-[#71717A]">
                <Users className="w-8 h-8 mx-auto mb-2" />
                Click any node on the galaxy canvas to inspect details.
              </div>
            )}
          </div>
        </div>
      </div>
    </AuroraBackground>
  );
};
