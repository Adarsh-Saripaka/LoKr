import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check } from 'lucide-react';
import { useClipboard } from '../hooks/useClipboard';

interface PasswordFieldProps {
  value: string;
  label?: string;
  readOnly?: boolean;
}

export const PasswordField: React.FC<PasswordFieldProps> = ({
  value,
  label = 'Password',
  readOnly = true,
}) => {
  const [show, setShow] = useState(false);
  const { copied, copyToClipboard } = useClipboard();

  return (
    <div className="space-y-1">
      {label && <label className="text-xs text-[#849495] font-mono">{label}</label>}
      <div className="flex items-center gap-2 bg-[#11141D] border border-[#222938] p-2 rounded-[4px]">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          readOnly={readOnly}
          className="bg-transparent text-xs font-mono text-[#F8FAFC] flex-1 outline-none"
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="text-[#849495] hover:text-[#00F0FF]"
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={() => copyToClipboard(value, label)}
          className="text-[#849495] hover:text-[#00F0FF]"
        >
          {copied ? <Check className="w-4 h-4 text-[#00F0FF]" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

export default PasswordField;
