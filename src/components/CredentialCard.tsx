import React, { useState } from 'react';
import { Star, ArrowRight, ExternalLink, Copy, Check } from 'lucide-react';
import type { Credential, CategorySchema } from '../types';
import { LetterAvatar } from './LetterAvatar';
import { CategoryBadge } from './CategoryBadge';
import { formatDate } from '../utils';
import { useClipboard } from '../hooks/useClipboard';

interface CredentialCardProps {
  credential: Credential;
  category?: CategorySchema;
  onClick: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
  className?: string;
}

export const CredentialCard: React.FC<CredentialCardProps> = ({
  credential,
  category,
  onClick,
  onToggleFavorite,
  className = '',
}) => {
  const { copy, isCopied } = useClipboard();
  const username = credential.fields.username || credential.fields.email || 'No username';
  const url = credential.fields.url;
  const password = credential.fields.password || '';

  const handleQuickCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    copy(password, credential.name);
  };

  return (
    <div
      onClick={onClick}
      className={`group relative bg-[#121627]/90 hover:bg-[#181e35] border border-white/10 hover:border-blue-500/50 rounded-2xl p-6 transition-all duration-200 cursor-pointer shadow-lg hover:shadow-2xl hover:shadow-blue-500/10 hover:-translate-y-1 flex flex-col justify-between gap-5 select-none backdrop-blur-md ${className}`}
    >
      {/* Top row: Avatar, Info, Favorite star */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <LetterAvatar name={credential.name} size="md" />
          <div className="min-w-0 space-y-0.5">
            <h2 className="text-base sm:text-lg font-bold text-white truncate group-hover:text-blue-300 transition-colors">
              {credential.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 truncate font-mono font-medium">
              {username}
            </p>
          </div>
        </div>

        {/* Favorite Star Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(e);
          }}
          title={credential.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          aria-label={credential.isFavorite ? 'Favorited' : 'Not favorited'}
          className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-400 hover:text-amber-400 bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer shrink-0"
        >
          <Star
            className={`w-5 h-5 transition-all ${
              credential.isFavorite
                ? 'fill-amber-400 text-amber-400 scale-110 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]'
                : 'text-slate-400 hover:text-amber-400'
            }`}
          />
        </button>
      </div>

      {/* Middle row: Category badge & URL link */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/5">
        <CategoryBadge
          name={category?.name || 'Logins'}
          icon={category?.icon}
        />
        {url && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              window.open(url.startsWith('http') ? url : `https://${url}`, '_blank', 'noreferrer');
            }}
            title={url}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-blue-300 truncate max-w-[170px] transition-colors p-1"
          >
            <span className="truncate">{url.replace(/^https?:\/\//, '')}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </span>
        )}
      </div>

      {/* Bottom row: Fast Copy Button & Updated Date */}
      <div className="flex items-center justify-between pt-1 text-xs text-slate-400">
        <span>Updated {formatDate(credential.updatedAt)}</span>
        
        {/* Customer-friendly 1-click Quick Copy Button */}
        <button
          type="button"
          onClick={handleQuickCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600/90 hover:bg-blue-500 shadow-sm transition-all cursor-pointer"
        >
          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{isCopied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </div>
  );
};
