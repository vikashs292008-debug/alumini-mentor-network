import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Sparkles,
  Flame,
  CheckCircle2,
  Clock,
  Award,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { demoStore } from '../../services/demoStore';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';

type SessionType = 'pomodoro' | 'short_break' | 'long_break';

const DURATIONS: Record<SessionType, number> = {
  pomodoro: 25 * 60,
  short_break: 5 * 60,
  long_break: 15 * 60,
};

export const FocusModePage: React.FC = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [sessionType, setSessionType] = useState<SessionType>('pomodoro');
  const [timeLeft, setTimeLeft] = useState<number>(DURATIONS.pomodoro);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [taskTitle, setTaskTitle] = useState<string>('Solving LeetCode Algorithms & System Design');
  const [ambientSound, setAmbientSound] = useState<'off' | 'rain' | 'binaural' | 'whitenoise'>('off');

  // Accurate timer reference using timestamps
  const endTimeRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioNodeRef = useRef<AudioNode | null>(null);

  const state = demoStore.getState();
  const currentUserId = user?.id || '20000000-0000-0000-0000-000000000001';
  const pastSessions = demoStore.getFocusSessions(currentUserId);
  const todayMinutes = pastSessions
    .filter((s) => s.completed_at.startsWith(new Date().toISOString().split('T')[0]))
    .reduce((acc, s) => acc + s.duration_minutes, 0);

  // Accurate drift-proof countdown timer
  useEffect(() => {
    let interval: any = null;

    if (isRunning) {
      if (!endTimeRef.current) {
        endTimeRef.current = Date.now() + timeLeft * 1000;
      }

      interval = setInterval(() => {
        const remaining = Math.max(0, Math.round((endTimeRef.current! - Date.now()) / 1000));
        setTimeLeft(remaining);

        if (remaining <= 0) {
          clearInterval(interval);
          setIsRunning(false);
          endTimeRef.current = null;
          handleSessionComplete();
        }
      }, 250);
    } else {
      endTimeRef.current = null;
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, timeLeft]);

  // Session completion handler
  const handleSessionComplete = () => {
    if (sessionType === 'pomodoro') {
      const minutes = Math.round(DURATIONS.pomodoro / 60);
      demoStore.logFocusSession({
        user_id: currentUserId,
        duration_minutes: minutes,
        session_type: 'pomodoro',
        task_title: taskTitle,
      });
      toast.celebrate(`Focus session completed! Logged ${minutes} minutes of deep work 🔥`);
      setSessionType('short_break');
      setTimeLeft(DURATIONS.short_break);
    } else {
      toast.info('Break finished! Ready to focus again?');
      setSessionType('pomodoro');
      setTimeLeft(DURATIONS.pomodoro);
    }
  };

  const handleSwitchType = (type: SessionType) => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSessionType(type);
    setTimeLeft(DURATIONS[type]);
  };

  const handleReset = () => {
    setIsRunning(false);
    endTimeRef.current = null;
    setTimeLeft(DURATIONS[sessionType]);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        void document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  // Ambient sound synthesizer using HTML5 Web Audio API
  const handleAmbientChange = (type: 'off' | 'rain' | 'binaural' | 'whitenoise') => {
    setAmbientSound(type);

    if (audioNodeRef.current) {
      try {
        (audioNodeRef.current as any).stop?.();
        audioNodeRef.current.disconnect();
      } catch {}
      audioNodeRef.current = null;
    }

    if (type === 'off') return;

    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioContextRef.current;
      if (ctx.state === 'suspended') void ctx.resume();

      if (type === 'binaural') {
        // Binaural beats (alpha waves: 200Hz + 210Hz)
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.04, ctx.currentTime);

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(200, ctx.currentTime);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(210, ctx.currentTime);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();
        audioNodeRef.current = gain;
      } else {
        // White / Pink Noise generator
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
        filter.frequency.setValueAtTime(type === 'rain' ? 800 : 1200, ctx.currentTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.03, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        whiteNoise.start();
        audioNodeRef.current = gain;
      }
    } catch (e: any) {
      console.warn('Web Audio error:', e.message);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const totalDuration = DURATIONS[sessionType];
  const progressPercent = Math.round(((totalDuration - timeLeft) / totalDuration) * 100);

  return (
    <div className={`min-h-screen py-8 selection:bg-[#C7FF4A] selection:text-[#050505] transition-colors duration-300 ${
      isFullscreen
        ? 'fixed inset-0 z-50 bg-[#050505] text-white flex flex-col justify-center'
        : 'bg-[#050505] text-[#F5F5F5]'
    }`}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full space-y-8">

        {/* Header Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#141414] text-[#C7FF4A] border border-[#262626]">
              ⚡ Deep Focus Workspace
            </span>
            <span className="text-xs text-[#A1A1AA] font-mono">
              Today: <strong className="text-[#C7FF4A]">{todayMinutes} mins</strong> focused
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-[#141414] border border-[#262626] hover:border-[#C7FF4A]/50 text-[#F5F5F5] shadow-xs transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Focus Mode'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Main Focus Timer Card */}
        <div className="bg-[#0C0C0C] rounded-3xl border border-[#262626] p-8 sm:p-12 shadow-2xl text-center space-y-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#C7FF4A]/30 to-transparent" />

          {/* Mode Selector Tabs */}
          <div className="inline-flex items-center bg-[#141414] p-1.5 rounded-full border border-[#262626] mx-auto font-mono">
            <button
              type="button"
              onClick={() => handleSwitchType('pomodoro')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                sessionType === 'pomodoro'
                  ? 'bg-[#C7FF4A] text-[#050505] shadow-sm'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Focus (25m)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchType('short_break')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                sessionType === 'short_break'
                  ? 'bg-[#C7FF4A] text-[#050505] shadow-sm'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Short Break (5m)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchType('long_break')}
              className={`px-5 py-2 rounded-full text-xs font-bold transition-all ${
                sessionType === 'long_break'
                  ? 'bg-[#C7FF4A] text-[#050505] shadow-sm'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Long Break (15m)
            </button>
          </div>

          {/* Circular Countdown Display */}
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 mx-auto flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="44"
                className="stroke-[#141414]"
                strokeWidth="6"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="44"
                className="transition-all duration-300 stroke-[#C7FF4A]"
                strokeWidth="6"
                strokeDasharray="276.46"
                strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl sm:text-6xl font-black tracking-tight font-mono text-white">
                {formattedTime}
              </span>
              <span className="text-xs font-mono font-semibold text-[#C7FF4A] mt-2 uppercase tracking-widest">
                {sessionType === 'pomodoro' ? 'Deep Work' : 'Break Time'}
              </span>
            </div>
          </div>

          {/* Current Focus Task Input */}
          <div className="max-w-md mx-auto">
            <label className="block text-xs font-mono font-semibold text-[#A1A1AA] mb-1.5 uppercase">
              Focus Objective
            </label>
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="What are you working on right now?"
              className="w-full px-4 py-2 text-center text-xs font-semibold bg-[#141414] border border-[#262626] rounded-xl focus:outline-none focus:border-[#C7FF4A] text-white"
            />
          </div>

          {/* Action Controls */}
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handleReset}
              className="p-3 rounded-full bg-[#141414] border border-[#262626] hover:border-[#383838] transition-colors"
              title="Reset Timer"
            >
              <RotateCcw className="w-5 h-5 text-[#A1A1AA]" />
            </button>

            <button
              type="button"
              onClick={() => setIsRunning(!isRunning)}
              className="w-18 h-18 rounded-full flex items-center justify-center bg-[#C7FF4A] text-[#050505] shadow-lg shadow-[#C7FF4A]/20 hover:scale-105 active:scale-95 transition-all"
            >
              {isRunning ? <Pause className="w-8 h-8 fill-[#050505]" /> : <Play className="w-8 h-8 fill-[#050505] ml-1" />}
            </button>
          </div>

          {/* Ambient Sound Synthesizer */}
          <div className="pt-6 border-t border-[#262626] flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs font-semibold text-[#A1A1AA] flex items-center gap-1.5 mr-2 font-mono">
              <Volume2 className="w-4 h-4 text-[#C7FF4A]" />
              <span>Ambient Sound:</span>
            </span>
            {[
              { id: 'off', label: 'Mute' },
              { id: 'rain', label: '🌧️ Calm Rain' },
              { id: 'binaural', label: '🧠 Alpha Waves' },
              { id: 'whitenoise', label: '📻 White Noise' },
            ].map((snd) => (
              <button
                key={snd.id}
                type="button"
                onClick={() => handleAmbientChange(snd.id as any)}
                className={`px-3 py-1 rounded-full text-xs font-semibold font-mono transition-colors ${
                  ambientSound === snd.id
                    ? 'bg-[#C7FF4A] text-[#050505]'
                    : 'bg-[#141414] text-[#A1A1AA] border border-[#262626] hover:text-white'
                }`}
              >
                {snd.label}
              </button>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
};
