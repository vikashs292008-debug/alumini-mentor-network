import React from 'react';
import { LinkedInReactionType } from '../../types/database';

export interface ReactionMeta {
  type: LinkedInReactionType;
  label: string;
  emoji: string;
  bgColor: string;
  textColor: string;
}

export const REACTION_CONFIG: Record<LinkedInReactionType, ReactionMeta> = {
  like: {
    type: 'like',
    label: 'Like',
    emoji: '👍',
    bgColor: 'bg-blue-50 dark:bg-blue-950/40',
    textColor: 'text-blue-600 dark:text-blue-400',
  },
  celebrate: {
    type: 'celebrate',
    label: 'Celebrate',
    emoji: '👏',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
    textColor: 'text-emerald-600 dark:text-emerald-400',
  },
  support: {
    type: 'support',
    label: 'Support',
    emoji: '🤝',
    bgColor: 'bg-indigo-50 dark:bg-indigo-950/40',
    textColor: 'text-indigo-600 dark:text-indigo-400',
  },
  love: {
    type: 'love',
    label: 'Love',
    emoji: '❤️',
    bgColor: 'bg-rose-50 dark:bg-rose-950/40',
    textColor: 'text-rose-600 dark:text-rose-400',
  },
  insightful: {
    type: 'insightful',
    label: 'Insightful',
    emoji: '💡',
    bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    textColor: 'text-amber-600 dark:text-amber-400',
  },
  funny: {
    type: 'funny',
    label: 'Funny',
    emoji: '😂',
    bgColor: 'bg-sky-50 dark:bg-sky-950/40',
    textColor: 'text-sky-600 dark:text-sky-400',
  },
};

interface LinkedInReactionPickerProps {
  currentReaction?: LinkedInReactionType;
  onSelectReaction: (reaction: LinkedInReactionType) => void;
  onClose?: () => void;
}

export const LinkedInReactionPicker: React.FC<LinkedInReactionPickerProps> = ({
  currentReaction,
  onSelectReaction,
  onClose,
}) => {
  const reactions: ReactionMeta[] = Object.values(REACTION_CONFIG);

  return (
    <div
      className="absolute bottom-full left-0 mb-2 z-50 flex items-center gap-1.5 p-1.5 bg-[#0C0C0C] border border-[#262626] rounded-full shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
      onMouseLeave={onClose}
    >
      {reactions.map((r) => {
        const isSelected = currentReaction === r.type;
        return (
          <button
            key={r.type}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectReaction(r.type);
            }}
            className={`group relative p-2 rounded-full transition-transform duration-150 hover:scale-135 hover:-translate-y-1.5 ${
              isSelected ? 'bg-[#C7FF4A]/20 ring-2 ring-[#C7FF4A]' : 'hover:bg-[#141414]'
            }`}
            title={r.label}
          >
            <span className="text-xl select-none leading-none block transform group-hover:scale-110 transition-transform">
              {r.emoji}
            </span>
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-slate-900/90 text-white text-[10px] font-semibold rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-sm">
              {r.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
