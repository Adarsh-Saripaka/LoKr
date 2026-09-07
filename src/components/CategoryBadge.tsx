import React from 'react';
import { Globe, CreditCard, Users, Code, Film, Folder } from 'lucide-react';

interface CategoryBadgeProps {
  name: string;
  icon?: string;
  className?: string;
}

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  Globe,
  CreditCard,
  Users,
  Code,
  Film,
  Folder,
};

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  name,
  icon,
  className = '',
}) => {
  const IconComponent = (icon && iconMap[icon]) || Folder;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-400/25 text-blue-300 select-none backdrop-blur-sm ${className}`}
    >
      <IconComponent className="w-3.5 h-3.5 text-blue-400 shrink-0" />
      <span>{name}</span>
    </span>
  );
};
