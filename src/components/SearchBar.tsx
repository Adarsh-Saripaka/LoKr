import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search by site name, username, or email...',
  className = '',
  autoFocus = false,
}) => {
  return (
    <div className={`relative flex items-center flex-1 max-w-lg ${className}`}>
      <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.08] border border-white/10 hover:border-white/20 focus:border-blue-500 rounded-xl pl-12 pr-11 py-3 text-sm font-medium text-white placeholder:text-slate-400 transition-all shadow-inner backdrop-blur-md"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          title="Clear search"
          className="w-8 h-8 min-w-[32px] min-h-[32px] absolute right-2.5 flex items-center justify-center text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
