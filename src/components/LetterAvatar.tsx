import React from 'react';

interface LetterAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

// Rich vibrant modern gradient mappings for letter avatars
const avatarGradients: Record<string, string> = {
  a: 'from-rose-500 to-red-600',
  b: 'from-orange-500 to-amber-600',
  c: 'from-amber-500 to-yellow-600',
  d: 'from-lime-500 to-emerald-600',
  e: 'from-emerald-500 to-teal-600',
  f: 'from-teal-500 to-cyan-600',
  g: 'from-cyan-500 to-blue-600',
  h: 'from-blue-500 to-indigo-600',
  i: 'from-indigo-500 to-violet-600',
  j: 'from-violet-500 to-purple-600',
  k: 'from-purple-500 to-fuchsia-600',
  l: 'from-fuchsia-500 to-pink-600',
  m: 'from-pink-500 to-rose-600',
  n: 'from-rose-500 to-red-600',
  o: 'from-orange-500 to-amber-600',
  p: 'from-yellow-500 to-amber-600',
  q: 'from-lime-500 to-green-600',
  r: 'from-emerald-500 to-teal-600',
  s: 'from-cyan-500 to-sky-600',
  t: 'from-blue-500 to-indigo-600',
  u: 'from-indigo-500 to-purple-600',
  v: 'from-purple-500 to-fuchsia-600',
  w: 'from-fuchsia-500 to-pink-600',
  x: 'from-pink-500 to-rose-600',
  y: 'from-amber-500 to-orange-600',
  z: 'from-sky-500 to-blue-600',
};

export const LetterAvatar: React.FC<LetterAvatarProps> = ({
  name,
  size = 'md',
  className = '',
}) => {
  const firstLetter = (name.trim().charAt(0) || '?').toLowerCase();
  const gradient = avatarGradients[firstLetter] || 'from-blue-500 to-indigo-600';

  const sizeClasses = {
    sm: 'w-9 h-9 text-xs font-bold rounded-xl ring-1 ring-white/10',
    md: 'w-11 h-11 text-sm font-bold rounded-xl ring-1 ring-white/15 shadow-md',
    lg: 'w-14 h-14 text-lg font-extrabold rounded-2xl ring-2 ring-white/20 shadow-lg',
    xl: 'w-18 h-18 text-2xl font-extrabold rounded-2xl ring-2 ring-white/25 shadow-xl',
  };

  return (
    <div
      className={`flex items-center justify-center text-white shrink-0 bg-gradient-to-br ${gradient} select-none font-sans shadow-inner ${sizeClasses[size]} ${className}`}
      aria-label={`Avatar for ${name}`}
    >
      {firstLetter.toUpperCase()}
    </div>
  );
};
